-- Disciple the Streets — initial schema (DRAFT for discovery)
-- Derived from the clickable demo. Every table has row-level security on.
-- Open questions are marked "OPEN:" and listed in docs/DATA-MODEL.md.

-- gen_random_uuid() is built into Postgres 13+, so no extension is needed.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type app_role as enum ('member', 'trainer', 'regional_leader', 'executive');
create type member_status as enum ('applicant', 'in_training', 'active', 'inactive');
create type member_type as enum ('DTS', 'LDTS');
create type share_outcome as enum ('declined', 'interested', 'profession', 'already_christian', 'undisclosed');
create type follow_up_status as enum ('waiting', 'assigned', 'connected', 'closed');
create type audience_kind as enum ('everyone', 'initiated', 'region', 'trainers', 'regional_leaders', 'cohort', 'spanish');

-- ---------------------------------------------------------------------------
-- Regions and people
-- ---------------------------------------------------------------------------
create table regions (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

-- Home region comes from the ZIP code.
create table zip_regions (
  zip text primary key check (zip ~ '^\d{5}$'),
  region_id uuid not null references regions(id)
);

-- One row per person with a login. id = auth.users.id (created by trigger on sign-up).
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  email text,
  home_zip text check (home_zip is null or home_zip ~ '^\d{5}$'),
  region_id uuid references regions(id),
  lang text not null default 'en' check (lang in ('en', 'es')),
  status member_status not null default 'applicant',
  member_type member_type not null default 'DTS',
  is_recon boolean not null default false,            -- Recon is a subset of members, not a separate count
  role app_role not null default 'member',
  leads_region_id uuid references regions(id),       -- only for regional leaders
  in_trainer_rotation boolean not null default false,
  shirt_size text,
  initiated_on date,
  created_at timestamptz not null default now(),
  constraint leader_has_region check (role <> 'regional_leader' or leads_region_id is not null)
);
create index on profiles (region_id);

-- Every role change is recorded. Only change_role() writes here.
create table role_changes (
  id bigint generated always as identity primary key,
  profile_id uuid not null references profiles(id) on delete cascade,
  old_role app_role,
  new_role app_role not null,
  leads_region_id uuid references regions(id),
  changed_by uuid references profiles(id),
  changed_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helper functions used by the security rules
-- ---------------------------------------------------------------------------
create or replace function my_role() returns app_role
language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() $$;

create or replace function my_leads_region() returns uuid
language sql stable security definer set search_path = public as
$$ select leads_region_id from profiles where id = auth.uid() and role = 'regional_leader' $$;

create or replace function is_executive() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select role = 'executive' from profiles where id = auth.uid()), false) $$;

-- Can the caller manage people and records in this region?
create or replace function can_manage_region(r uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select is_executive() or coalesce(r = my_leads_region(), false) $$;  -- never returns null

create or replace function is_trainer() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select role in ('trainer', 'executive') from profiles where id = auth.uid()), false) $$;

-- New sign-up -> profile row.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, phone, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), new.phone, new.email)
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Members can't change their own role, status or region; only RPCs below can.
create or replace function protect_profile_fields() returns trigger
language plpgsql as $$
begin
  if current_setting('app.bypass_profile_guard', true) = 'on' then return new; end if;
  if new.role is distinct from old.role
     or new.leads_region_id is distinct from old.leads_region_id
     or new.status is distinct from old.status
     or new.initiated_on is distinct from old.initiated_on then
    raise exception 'Use change_role / approve_applicant / approve_initiation to change role or status';
  end if;
  if new.region_id is distinct from old.region_id and not can_manage_region(old.region_id) then
    raise exception 'Only a leader of this region or an executive can move someone to another region';
  end if;
  return new;
end $$;
create trigger profiles_guard before update on profiles
  for each row execute function protect_profile_fields();

-- ---------------------------------------------------------------------------
-- Outreach
-- ---------------------------------------------------------------------------
-- People reached. Anonymous shares have no contact row.
create table contacts (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  phone text not null,
  residential_zip text not null check (residential_zip ~ '^\d{5}$'),
  sms_opt_in boolean not null default false,
  sms_opt_in_at timestamptz,
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now()
);

create table gospel_shares (
  id uuid primary key default gen_random_uuid(),
  occurred_at timestamptz not null default now(),
  encounter_zip text check (encounter_zip is null or encounter_zip ~ '^\d{5}$'),
  region_id uuid references regions(id),      -- region of the encounter (from ZIP, else logger's region)
  outcome share_outcome not null,
  contact_id uuid references contacts(id),     -- null = anonymous
  follow_up_opt_in boolean not null default false,
  duration_minutes int check (duration_minutes is null or duration_minutes between 0 and 600),
  logged_by uuid not null references profiles(id),
  created_at timestamptz not null default now()
);
create index on gospel_shares (occurred_at);
create index on gospel_shares (region_id, occurred_at);

-- Who took part. A shared encounter is ONE share row with several participants:
-- it counts once for the ministry and credits each participant.
create table gospel_share_participants (
  share_id uuid not null references gospel_shares(id) on delete cascade,
  member_id uuid not null references profiles(id),
  primary key (share_id, member_id)
);

create table follow_ups (
  id uuid primary key default gen_random_uuid(),
  share_id uuid not null unique references gospel_shares(id) on delete cascade,
  region_id uuid references regions(id),
  assigned_to uuid references profiles(id),
  status follow_up_status not null default 'waiting',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Discipleship (Paul / Timothy). Being a Paul is a pairing, not a role.
-- ---------------------------------------------------------------------------
create table discipleship_pairs (
  id uuid primary key default gen_random_uuid(),
  paul_id uuid not null references profiles(id),
  timothy_id uuid not null references profiles(id),
  started_on date not null default current_date,
  ended_on date,
  created_by uuid references profiles(id),
  constraint not_self check (paul_id <> timothy_id)
);
-- One active Paul per Timothy.
create unique index one_active_paul on discipleship_pairs (timothy_id) where ended_on is null;

-- No cycles: a Timothy can't be (directly or up the chain) the Paul's own Paul.
create or replace function prevent_discipleship_cycle() returns trigger
language plpgsql as $$
begin
  if exists (
    with recursive up(person) as (
      select new.paul_id
      union
      select p.paul_id from discipleship_pairs p join up on p.timothy_id = up.person where p.ended_on is null
    ) select 1 from up where person = new.timothy_id
  ) then
    raise exception 'This pairing would create a cycle in the discipleship tree';
  end if;
  return new;
end $$;
create trigger pairs_no_cycle before insert or update on discipleship_pairs
  for each row execute function prevent_discipleship_cycle();

create table discipleship_meetings (
  id uuid primary key default gen_random_uuid(),
  pair_id uuid not null references discipleship_pairs(id) on delete cascade,
  met_on date not null default current_date,
  logged_by uuid not null references profiles(id),
  notes text,
  created_at timestamptz not null default now()
);
create index on discipleship_meetings (pair_id, met_on);

-- Two meetings in one week = two meetings but one completed week.
create view pair_progress with (security_invoker = true) as
select p.id as pair_id, p.paul_id, p.timothy_id,
       count(m.id) as meetings,
       count(distinct date_trunc('week', m.met_on)) as weeks_completed,
       least(count(distinct date_trunc('week', m.met_on)), 15) >= 15 as journey_complete,
       bool_or(date_trunc('week', m.met_on) = date_trunc('week', current_date)) as met_this_week
from discipleship_pairs p
left join discipleship_meetings m on m.pair_id = p.id
group by p.id;

-- ---------------------------------------------------------------------------
-- Training and initiation
-- ---------------------------------------------------------------------------
create table cohorts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  starts_on date not null,
  primary_trainer_id uuid references profiles(id),
  backup_trainer_id uuid references profiles(id),
  region_id uuid references regions(id)        -- OPEN: are cohorts per region or ministry-wide?
);

-- Each of the 10 sessions is offered twice (offering 1 and 2).
create table training_sessions (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references cohorts(id) on delete cascade,
  session_number int not null check (session_number between 1 and 10),
  offering int not null default 1 check (offering in (1, 2)),
  scheduled_at timestamptz not null,
  trainer_id uuid references profiles(id),
  backup_trainer_id uuid references profiles(id),
  unique (cohort_id, session_number, offering)
);

create table cohort_enrollments (
  cohort_id uuid not null references cohorts(id) on delete cascade,
  member_id uuid not null references profiles(id),
  enrolled_at timestamptz not null default now(),
  primary key (cohort_id, member_id)
);

create table session_attendance (
  session_id uuid not null references training_sessions(id) on delete cascade,
  member_id uuid not null references profiles(id),
  checked_in_at timestamptz not null default now(),
  primary key (session_id, member_id)
);

-- Attending either offering (or both) = one credit for that session number.
create view training_credit with (security_invoker = true) as
select e.cohort_id, e.member_id,
       count(distinct s.session_number) as sessions_completed,
       count(distinct s.session_number) = 10 as graduated
from cohort_enrollments e
left join session_attendance a on a.member_id = e.member_id
left join training_sessions s on s.id = a.session_id and s.cohort_id = e.cohort_id
group by e.cohort_id, e.member_id;

create table covenant_versions (
  version int primary key,
  title text not null,
  body_en text not null,
  body_es text,
  published_at timestamptz not null default now()
);

create table covenant_signatures (
  member_id uuid not null references profiles(id),
  version int not null references covenant_versions(version),
  signed_at timestamptz not null default now(),
  primary key (member_id, version)
);

create table initiations (
  id uuid primary key default gen_random_uuid(),
  held_on date not null,
  place text
);

-- Graduation does NOT make someone a member; leadership approval at initiation does.
create table initiation_candidates (
  initiation_id uuid not null references initiations(id) on delete cascade,
  member_id uuid not null references profiles(id),
  shirt_size_confirmed boolean not null default false,
  approved_by uuid references profiles(id),
  approved_at timestamptz,
  primary key (initiation_id, member_id)
);

-- ---------------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------------
create table events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null,                           -- gospel blitz, prayer walk, outreach, training, initiation
  starts_at timestamptz not null,
  place text,
  region_id uuid references regions(id),        -- null = all regions
  service_hours numeric(4,1) not null default 0,
  checkin_token text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_by uuid references profiles(id)
);

create table event_rsvps (
  event_id uuid not null references events(id) on delete cascade,
  member_id uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  primary key (event_id, member_id)
);

-- Scanning twice never double-counts attendance or hours (primary key).
create table event_checkins (
  event_id uuid not null references events(id) on delete cascade,
  member_id uuid not null references profiles(id),
  checked_in_at timestamptz not null default now(),
  primary key (event_id, member_id)
);

-- ---------------------------------------------------------------------------
-- Announcements and alerts (in-app only)
-- ---------------------------------------------------------------------------
create table announcements (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_es text,
  body_en text not null default '',
  body_es text,
  audience audience_kind not null,
  audience_region_id uuid references regions(id),
  audience_cohort_id uuid references cohorts(id),
  important boolean not null default false,
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now()
);

-- One row per recipient, created when the announcement is sent (send_announcement).
create table announcement_receipts (
  announcement_id uuid not null references announcements(id) on delete cascade,
  member_id uuid not null references profiles(id),
  delivered_at timestamptz not null default now(),
  read_at timestamptz,
  acknowledged_at timestamptz,
  reminder_count int not null default 0,
  last_reminded_at timestamptz,
  primary key (announcement_id, member_id)
);

create table alerts (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references profiles(id),
  kind text not null,                           -- applicant, follow_up, care, training, discipleship, announcement, activity
  title text not null,
  entity_table text,
  entity_id uuid,
  region_id uuid references regions(id),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index on alerts (recipient_id, read_at);

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table regions enable row level security;
alter table zip_regions enable row level security;
alter table profiles enable row level security;
alter table role_changes enable row level security;
alter table contacts enable row level security;
alter table gospel_shares enable row level security;
alter table gospel_share_participants enable row level security;
alter table follow_ups enable row level security;
alter table discipleship_pairs enable row level security;
alter table discipleship_meetings enable row level security;
alter table cohorts enable row level security;
alter table training_sessions enable row level security;
alter table cohort_enrollments enable row level security;
alter table session_attendance enable row level security;
alter table covenant_versions enable row level security;
alter table covenant_signatures enable row level security;
alter table initiations enable row level security;
alter table initiation_candidates enable row level security;
alter table events enable row level security;
alter table event_rsvps enable row level security;
alter table event_checkins enable row level security;
alter table announcements enable row level security;
alter table announcement_receipts enable row level security;
alter table alerts enable row level security;

-- Reference data: any signed-in user can read; executives edit.
create policy "read regions" on regions for select to authenticated using (true);
create policy "exec edits regions" on regions for all to authenticated using (is_executive()) with check (is_executive());
create policy "read zip map" on zip_regions for select to authenticated using (true);
create policy "exec edits zip map" on zip_regions for all to authenticated using (is_executive()) with check (is_executive());

-- Profiles: yourself, your region if you lead it, everyone if executive.
-- OPEN: should members see a member directory (names only) of their region?
create policy "read profiles" on profiles for select to authenticated
  using (id = auth.uid() or can_manage_region(region_id) or is_trainer());
create policy "edit own profile" on profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy "leaders edit their region" on profiles for update to authenticated
  using (can_manage_region(region_id)) with check (can_manage_region(region_id));

create policy "read role history" on role_changes for select to authenticated
  using (profile_id = auth.uid() or is_executive() or exists (select 1 from profiles p where p.id = profile_id and can_manage_region(p.region_id)));

-- Outreach: you see shares you took part in; leaders see their region; executives all.
-- Helper functions keep these policies from referencing each other in a loop.
create or replace function can_see_share(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from gospel_shares g where g.id = s and (g.logged_by = auth.uid() or can_manage_region(g.region_id)))
      or exists (select 1 from gospel_share_participants gp where gp.share_id = s and gp.member_id = auth.uid())
$$;
create or replace function can_see_contact(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from contacts where id = c and created_by = auth.uid())
      or exists (select 1 from gospel_shares g where g.contact_id = c and can_manage_region(g.region_id))
$$;
create policy "read shares" on gospel_shares for select to authenticated using (can_see_share(id));
create policy "read participants" on gospel_share_participants for select to authenticated using (can_see_share(share_id));
-- Contact details (name, phone) only to who logged it and leaders of that region — not to share partners.
create policy "read contacts" on contacts for select to authenticated using (can_see_contact(id));
create policy "read follow-ups" on follow_ups for select to authenticated using (assigned_to = auth.uid() or can_manage_region(region_id));
create policy "update follow-ups" on follow_ups for update to authenticated
  using (assigned_to = auth.uid() or can_manage_region(region_id)) with check (assigned_to = auth.uid() or can_manage_region(region_id));
-- Inserts into shares/contacts/participants go through log_gospel_share() only.

-- Discipleship: both people in the pair, leaders of the Timothy's region, executives.
create policy "read pairs" on discipleship_pairs for select to authenticated using (
  paul_id = auth.uid() or timothy_id = auth.uid()
  or exists (select 1 from profiles t where t.id = timothy_id and can_manage_region(t.region_id)));
create policy "leaders create pairs" on discipleship_pairs for insert to authenticated with check (
  exists (select 1 from profiles t where t.id = timothy_id and can_manage_region(t.region_id)));
create policy "leaders end pairs" on discipleship_pairs for update to authenticated using (
  exists (select 1 from profiles t where t.id = timothy_id and can_manage_region(t.region_id)));
create policy "read meetings" on discipleship_meetings for select to authenticated using (
  exists (select 1 from discipleship_pairs p where p.id = pair_id));   -- inherits pair visibility
create policy "pair logs meetings" on discipleship_meetings for insert to authenticated with check (
  logged_by = auth.uid() and exists (select 1 from discipleship_pairs p where p.id = pair_id and auth.uid() in (p.paul_id, p.timothy_id)));

-- Training: trainers and executives manage; trainees see their own cohort and attendance.
create policy "read cohorts" on cohorts for select to authenticated using (
  is_trainer() or can_manage_region(region_id) or exists (select 1 from cohort_enrollments e where e.cohort_id = id and e.member_id = auth.uid()));
create policy "trainers manage cohorts" on cohorts for all to authenticated using (is_trainer()) with check (is_trainer());
create policy "read sessions" on training_sessions for select to authenticated using (
  exists (select 1 from cohorts c where c.id = cohort_id));
create policy "trainers manage sessions" on training_sessions for all to authenticated using (is_trainer()) with check (is_trainer());
create policy "read enrollments" on cohort_enrollments for select to authenticated using (member_id = auth.uid() or is_trainer() or
  exists (select 1 from profiles p where p.id = member_id and can_manage_region(p.region_id)));
create policy "trainers manage enrollments" on cohort_enrollments for all to authenticated using (is_trainer()) with check (is_trainer());
create policy "read attendance" on session_attendance for select to authenticated using (member_id = auth.uid() or is_trainer() or
  exists (select 1 from profiles p where p.id = member_id and can_manage_region(p.region_id)));
create policy "trainers take attendance" on session_attendance for insert to authenticated with check (is_trainer());

create policy "read covenant" on covenant_versions for select to authenticated using (true);
create policy "exec publishes covenant" on covenant_versions for all to authenticated using (is_executive()) with check (is_executive());
create policy "read own signatures" on covenant_signatures for select to authenticated using (member_id = auth.uid() or is_executive() or
  exists (select 1 from profiles p where p.id = member_id and can_manage_region(p.region_id)));
create policy "sign covenant" on covenant_signatures for insert to authenticated with check (member_id = auth.uid());

create policy "read initiations" on initiations for select to authenticated using (true);
create policy "exec manages initiations" on initiations for all to authenticated using (is_executive()) with check (is_executive());
create policy "read candidates" on initiation_candidates for select to authenticated using (member_id = auth.uid() or is_trainer() or
  exists (select 1 from profiles p where p.id = member_id and can_manage_region(p.region_id)));
create policy "trainers manage candidates" on initiation_candidates for all to authenticated using (is_trainer()) with check (is_trainer());

-- Events: everyone sees their region's and all-region events.
create policy "read events" on events for select to authenticated using (
  region_id is null or is_executive() or region_id = (select region_id from profiles where id = auth.uid()) or can_manage_region(region_id));
create policy "leaders manage events" on events for all to authenticated
  using (is_executive() or (region_id is not null and can_manage_region(region_id)) or is_trainer())
  with check (is_executive() or (region_id is not null and can_manage_region(region_id)) or is_trainer());
create policy "own rsvps" on event_rsvps for all to authenticated using (member_id = auth.uid()) with check (member_id = auth.uid());
create policy "leaders read rsvps" on event_rsvps for select to authenticated using (
  exists (select 1 from events e where e.id = event_id and (is_executive() or can_manage_region(e.region_id))));
create policy "read checkins" on event_checkins for select to authenticated using (member_id = auth.uid() or
  exists (select 1 from events e where e.id = event_id and (is_executive() or can_manage_region(e.region_id))));
-- Check-ins go through check_in_event(token) only.

-- Announcements: you see the ones you received; senders and executives see theirs.
create or replace function sent_announcement(a uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_executive() or exists (select 1 from announcements where id = a and created_by = auth.uid())
$$;
create or replace function received_announcement(a uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from announcement_receipts where announcement_id = a and member_id = auth.uid())
$$;
create policy "read announcements" on announcements for select to authenticated using (sent_announcement(id) or received_announcement(id));
create policy "read own receipts" on announcement_receipts for select to authenticated using (member_id = auth.uid() or sent_announcement(announcement_id));
create policy "mark own receipts" on announcement_receipts for update to authenticated
  using (member_id = auth.uid()) with check (member_id = auth.uid());
-- Sending goes through send_announcement() only.

create policy "own alerts" on alerts for select to authenticated using (recipient_id = auth.uid());
create policy "mark own alerts read" on alerts for update to authenticated using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Functions the app calls (each checks permissions itself)
-- ---------------------------------------------------------------------------

-- Log a gospel share with its participants, in one step.
create or replace function log_gospel_share(
  p_outcome share_outcome,
  p_encounter_zip text default null,
  p_partner_ids uuid[] default '{}',
  p_contact jsonb default null,          -- {first_name,last_name,phone,residential_zip,sms_opt_in}
  p_duration_minutes int default null
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  me profiles%rowtype;
  v_contact uuid;
  v_share uuid;
  v_region uuid;
  v_opt boolean := coalesce((p_contact->>'sms_opt_in')::boolean, false);
begin
  select * into me from profiles where id = auth.uid();
  if me.id is null then raise exception 'Not signed in'; end if;
  if me.status not in ('in_training', 'active') then raise exception 'Only trainees and members can log shares'; end if;

  select region_id into v_region from zip_regions where zip = p_encounter_zip;
  v_region := coalesce(v_region, me.region_id);

  if p_contact is not null then
    insert into contacts (first_name, last_name, phone, residential_zip, sms_opt_in, sms_opt_in_at, created_by)
    values (p_contact->>'first_name', p_contact->>'last_name', p_contact->>'phone', p_contact->>'residential_zip',
            v_opt, case when v_opt then now() end, me.id)
    returning id into v_contact;
  end if;

  insert into gospel_shares (outcome, encounter_zip, region_id, contact_id, follow_up_opt_in, duration_minutes, logged_by)
  values (p_outcome, p_encounter_zip, v_region, v_contact, v_opt, p_duration_minutes, me.id)
  returning id into v_share;

  insert into gospel_share_participants (share_id, member_id)
  select v_share, x from unnest(array_append(coalesce(p_partner_ids, '{}'), me.id)) as x
  on conflict do nothing;

  if v_opt then
    insert into follow_ups (share_id, region_id) values (v_share, v_region);
  end if;
  return v_share;
end $$;

-- Approve an applicant for training (leaders of their region, executives).
create or replace function approve_applicant(p_member uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r uuid;
begin
  select region_id into r from profiles where id = p_member and status = 'applicant';
  if not found then raise exception 'Not an applicant'; end if;
  if not can_manage_region(r) then raise exception 'Not allowed'; end if;
  perform set_config('app.bypass_profile_guard', 'on', true);
  update profiles set status = 'in_training' where id = p_member;
end $$;

-- Change a role. Executives: any role. Regional leaders: member/trainer, own region only.
create or replace function change_role(p_member uuid, p_role app_role, p_leads_region uuid default null) returns void
language plpgsql security definer set search_path = public as $$
declare target profiles%rowtype;
begin
  select * into target from profiles where id = p_member;
  if target.id is null then raise exception 'No such member'; end if;
  if not is_executive() then
    if not can_manage_region(target.region_id) then raise exception 'Not allowed'; end if;
    if p_role in ('regional_leader', 'executive') or target.role in ('regional_leader', 'executive') then
      raise exception 'Only an executive can create or change leaders and executives';
    end if;
  end if;
  if p_role = 'regional_leader' and p_leads_region is null then raise exception 'Pick the region they lead'; end if;
  perform set_config('app.bypass_profile_guard', 'on', true);
  update profiles set role = p_role,
                      leads_region_id = case when p_role = 'regional_leader' then p_leads_region end,
                      in_trainer_rotation = case when p_role = 'trainer' then in_trainer_rotation else false end
   where id = p_member;
  insert into role_changes (profile_id, old_role, new_role, leads_region_id, changed_by)
  values (p_member, target.role, p_role, p_leads_region, auth.uid());
end $$;

-- Leadership approval at initiation activates membership.
create or replace function approve_initiation(p_initiation uuid, p_member uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r uuid; grads boolean; signed boolean;
begin
  select region_id into r from profiles where id = p_member;
  if not (is_executive() or can_manage_region(r)) then raise exception 'Not allowed'; end if;
  select bool_or(graduated) into grads from training_credit where member_id = p_member;
  if not coalesce(grads, false) then raise exception 'Has not completed all 10 sessions'; end if;
  select exists (select 1 from covenant_signatures where member_id = p_member and version = (select max(version) from covenant_versions)) into signed;
  if not signed then raise exception 'Covenant not signed'; end if;
  update initiation_candidates set approved_by = auth.uid(), approved_at = now()
   where initiation_id = p_initiation and member_id = p_member;
  if not found then raise exception 'Not a candidate for this initiation'; end if;
  perform set_config('app.bypass_profile_guard', 'on', true);
  update profiles set status = 'active', initiated_on = (select held_on from initiations where id = p_initiation) where id = p_member;
end $$;

-- QR check-in. Scanning twice is harmless.
create or replace function check_in_event(p_token text) returns uuid
language plpgsql security definer set search_path = public as $$
declare e uuid;
begin
  select id into e from events where checkin_token = p_token;
  if e is null then raise exception 'Unknown check-in code'; end if;
  insert into event_checkins (event_id, member_id) values (e, auth.uid()) on conflict do nothing;
  return e;
end $$;

-- Send an announcement: creates one receipt per recipient (a member in two audiences gets one).
create or replace function send_announcement(
  p_title_en text, p_body_en text, p_audience audience_kind,
  p_region uuid default null, p_cohort uuid default null, p_important boolean default false,
  p_title_es text default null, p_body_es text default null
) returns uuid
language plpgsql security definer set search_path = public as $$
declare a uuid;
begin
  if not (is_executive() or is_trainer() or my_leads_region() is not null) then raise exception 'Not allowed'; end if;
  if not is_executive() and my_leads_region() is not null and not (p_audience = 'region' and p_region = my_leads_region()) and not is_trainer() then
    raise exception 'Regional leaders can only send to their own region';
  end if;
  insert into announcements (title_en, body_en, title_es, body_es, audience, audience_region_id, audience_cohort_id, important, created_by)
  values (p_title_en, coalesce(p_body_en, ''), p_title_es, p_body_es, p_audience, p_region, p_cohort, p_important, auth.uid())
  returning id into a;

  insert into announcement_receipts (announcement_id, member_id)
  select distinct a, p.id from profiles p
  where p.status in ('in_training', 'active')
    and case p_audience
      when 'everyone' then true
      when 'initiated' then p.status = 'active'
      when 'region' then p.region_id = p_region
      when 'trainers' then p.role = 'trainer' or p.in_trainer_rotation
      when 'regional_leaders' then p.role = 'regional_leader'
      when 'spanish' then p.lang = 'es'
      when 'cohort' then exists (select 1 from cohort_enrollments e where e.cohort_id = p_cohort and e.member_id = p.id)
    end
  on conflict do nothing;
  return a;
end $$;

-- Remind people who haven't acknowledged (at most once a day).
create or replace function remind_unacknowledged(p_announcement uuid) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not exists (select 1 from announcements where id = p_announcement and (created_by = auth.uid() or is_executive())) then
    raise exception 'Not allowed';
  end if;
  update announcement_receipts
     set reminder_count = reminder_count + 1, last_reminded_at = now(), read_at = null
   where announcement_id = p_announcement and acknowledged_at is null
     and (last_reminded_at is null or last_reminded_at < now() - interval '24 hours');
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------------------------------------------------------------------------
-- Reporting: one function, scoped by the caller's role.
-- ---------------------------------------------------------------------------
create or replace function report_shares(p_from timestamptz, p_to timestamptz, p_region uuid default null)
returns table (region_id uuid, shares bigint, professions bigint, member_credits bigint)
language sql stable security definer set search_path = public as $$
  select s.region_id,
         count(distinct s.id) as shares,                                     -- shared encounters counted once
         count(distinct s.id) filter (where s.outcome = 'profession') as professions,
         count(gp.member_id) as member_credits                               -- each participant credited
  from gospel_shares s
  left join gospel_share_participants gp on gp.share_id = s.id
  where s.occurred_at >= p_from and s.occurred_at < p_to
    and (p_region is null or s.region_id = p_region)
    and (is_executive() or can_manage_region(s.region_id))
  group by s.region_id
$$;

-- Lock down: only signed-in users can call the app functions.
revoke all on function log_gospel_share, approve_applicant, change_role, approve_initiation,
  check_in_event, send_announcement, remind_unacknowledged, report_shares from public;
grant execute on function log_gospel_share, approve_applicant, change_role, approve_initiation,
  check_in_event, send_announcement, remind_unacknowledged, report_shares to authenticated;
