# Disciple the Streets: database design and security rules (draft)

Status: draft for discovery, 8 Dec 2026. Built from the clickable demo and JC's requirements document.
The real schema is `supabase/migrations/20261208000000_initial_schema.sql`.
The rules are checked by `npm run test:db`, which runs 35 tests against a real Postgres engine in memory.

Items marked **OPEN** need an answer from Eyes On Me before the build starts. They are all listed at the end.

---

## 1. How it fits together

```
regions ─┬─ zip_regions            (ZIP → home region)
         └─ profiles ── role_changes (audit)
                │
   ┌────────────┼──────────────┬────────────────┬──────────────────┐
 outreach    discipleship    training          events          communication
 contacts    pairs           cohorts           events          announcements
 gospel_     meetings        training_sessions event_rsvps     announcement_receipts
  shares                     cohort_enrollments event_checkins alerts
 share_                      session_attendance
  participants               covenant_versions / signatures
 follow_ups                  initiations / initiation_candidates
```

There is one database (Supabase Postgres). Logins use Supabase Auth with phone or email invites.
Every person who logs in has one `profiles` row, created automatically when they sign up.

## 2. Roles: who can do what

| Role | Sees | Can do |
|---|---|---|
| Member (DTS / LDTS, Recon flag) | Their own profile, shares, pairings, training, receipts | Log shares, log meetings with their Paul/Timothy, RSVP, check in, sign the covenant, acknowledge announcements |
| Trainer | Everything a member sees, plus all cohorts and trainees | Run cohorts and sessions, take attendance, manage initiation candidates, send announcements |
| Regional leader (locked to one region) | Everything in their region | Approve applicants, pair Paul/Timothy, change roles between member and trainer, send to their region, view region reports |
| Executive / Admin | Everything | Everything, including creating leaders and executives, regions, the covenant, and initiations |

Rules that apply everywhere:

- **Paul is a pairing, not a role.** Anyone can be a Paul to someone.
- **Recon** is a flag on a member (`is_recon`), so Recon members are never counted twice.
- **No one can change their own role, status or region.** A database guard blocks it. Only these functions can make those changes: `change_role`, `approve_applicant` and `approve_initiation`. Each one checks permission and writes an audit row.
- **Regional leaders cannot create or edit leaders or executives.** Only an executive can.

## 3. Tables

### People

| Table | What it holds | Notes |
|---|---|---|
| `regions` | East, Southwest, East Lake, Baker… | Executives edit |
| `zip_regions` | ZIP → region | Sets the home region and the region of an encounter. **OPEN:** the full ZIP list |
| `profiles` | Name, phone, email, home ZIP, region, language (en/es), status, member type, Recon flag, role, region they lead, trainer rotation, shirt size, initiation date | `status`: applicant → in_training → active (initiated) → inactive |
| `role_changes` | Who changed whose role, from what, to what, and when | Written only by `change_role` |

### Outreach (module 08)

| Table | What it holds | Notes |
|---|---|---|
| `contacts` | The person reached: first and last name, phone, residential ZIP, text opt-in and when | Required only when the share is identifiable. Anonymous shares have no contact |
| `gospel_shares` | One row per encounter: time, encounter ZIP, region, outcome, optional contact, follow-up opt-in, length | Outcomes: declined, interested, profession, already Christian, undisclosed (the colors in the app) |
| `gospel_share_participants` | Which members took part | **A shared encounter counts once for the ministry and credits each member who took part** (tested) |
| `follow_ups` | Created automatically when the person opts in | Waiting → assigned → connected → closed |

### Discipleship (module 10)

| Table | What it holds | Notes |
|---|---|---|
| `discipleship_pairs` | Paul, Timothy, start and end dates | **One active Paul per Timothy. Cycles are blocked**, so a Timothy can never end up as their own Paul's Paul (tested) |
| `discipleship_meetings` | Date met, who logged it, notes | Either person can log a meeting |
| `pair_progress` (view) | Meetings, completed weeks, journey complete, met this week | **Two meetings in one week count as one completed week** (tested). **OPEN:** confirm 15 weeks is the journey length |

### Training and initiation (modules 12 and 14)

| Table | What it holds | Notes |
|---|---|---|
| `cohorts` | Name, start date, main and backup trainer | **OPEN:** are cohorts per region or ministry-wide? |
| `training_sessions` | Sessions 1–10, each with offering 1 or 2 | |
| `cohort_enrollments`, `session_attendance` | Who is in a cohort, and who attended which session | Trainers take attendance |
| `training_credit` (view) | Sessions completed, graduated | **Attending either offering, or both, gives one credit** (tested) |
| `covenant_versions`, `covenant_signatures` | Covenant text in English and Spanish, and who signed which version | A new version means people sign again |
| `initiations`, `initiation_candidates` | Ceremony date and place, candidates, shirt confirmed, approved by | **Graduating is not membership.** `approve_initiation` requires all 10 sessions and the current covenant signed. Only then does it make the person active (tested) |

### Events

| Table | What it holds | Notes |
|---|---|---|
| `events` | Name, type, time, place, region (blank = all regions), service hours, check-in code | |
| `event_rsvps`, `event_checkins` | Who said yes, who showed up | **Scanning the QR twice counts once** (tested) |

### Communication (modules 20 and 21). In-app only, no push or texts

| Table | What it holds | Notes |
|---|---|---|
| `announcements` | Title and body in English and Spanish, audience, important flag, sender | Audiences: everyone, initiated, a region, trainers, regional leaders, a cohort, Spanish speakers |
| `announcement_receipts` | One per recipient: delivered, read, acknowledged, reminders | Powers the unread badge and "who hasn't acknowledged" |
| `alerts` | The bell: recipient, kind, link to the record, read | Kinds: applicant, follow-up, care, training, discipleship, announcement, activity |

## 4. Functions the app calls

| Function | Who can call it | What it does |
|---|---|---|
| `log_gospel_share` | Trainees and members | Saves the share, the contact, all participants and the follow-up in one step |
| `approve_applicant` | That region's leader, executives | Applicant → in training |
| `change_role` | Executives (any role). Regional leaders (member ↔ trainer, own region only) | Changes the role and writes the audit row |
| `approve_initiation` | That region's leader, executives | Checks 10 sessions and the covenant, then makes the person an active member |
| `check_in_event` | Anyone signed in | QR check-in. Repeat scans are harmless |
| `send_announcement` | Executives, trainers, regional leaders (own region only) | Creates one receipt per recipient. Someone in two audiences gets one |
| `remind_unacknowledged` | The sender, executives | Re-flags unacknowledged receipts, at most once every 24 hours |
| `report_shares` | Leaders (own region), executives | Shares, professions and member credits by region for a date range |

## 5. What the tests prove

`npm run test:db` loads the schema into an in-memory Postgres and logs in as each kind of user. It checks:

- A member sees only themselves. The East leader sees only East. An executive sees everyone.
- A member can't promote themselves or move to another region. A plain member can't approve or change roles. A leader can't make an executive or touch another region.
- A share partner sees the encounter but **not** the contact's phone. The region leader sees the contact. Other regions see nothing.
- The counting rules for shared encounters, meeting weeks, session credits and check-ins.
- The initiation gate (10 sessions plus the covenant), the region-only announcements and the 24-hour reminder limit.

While writing the tests we found and fixed a bug. The "can this person manage the region" check could return blank instead of "no", which would have let the approve and change-role functions skip their permission check.

## 6. Open questions for discovery

1. **Regional engagement score.** What formula do they use? Shares, meetings, attendance, or a mix?
2. **Final role list.** Do Ambassadors, Presidents or other titles exist, and are they permission levels or just labels?
3. **Member directory.** Should members see the names of others in their region? Right now they see only themselves.
4. **Trainer visibility.** Trainers can currently see every profile, so they can run cohorts across regions. Should they see only their own trainees instead?
5. **Cohorts.** Are they per region or ministry-wide?
6. **Discipleship journey length.** Is it 15 weeks? Does a missed week reset anything?
7. **Data retention.** How long do they keep contact details for people reached who never followed up?
8. **Minors.** Do they ever log shares with people under 18? If so, we need different contact rules.
9. **Nexus (module 44).** What data goes in or out, and in which direction? It isn't modeled until discovery.
10. **Migration (module 43).** What do they have today (spreadsheets, GroupMe, paper), and how clean is it?
11. **ZIP-to-region map.** Is there a complete list, and who owns changes to it?
12. **Texting the people reached.** The opt-in is stored, but sending texts is out of scope for launch. Confirm.

## 7. Not in this draft (on purpose)

- Chat and discussion boards (Phase 2; tables will be added then).
- Push notifications and SMS.
- Nexus sync.
- Storage buckets for photos and files.
