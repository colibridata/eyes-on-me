import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'fs';
const db = new PGlite();
const sql = readFileSync(new URL('../migrations/20261208000000_initial_schema.sql', import.meta.url),'utf8');
await db.exec(`
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key, email text, phone text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
grant usage on schema auth to authenticated;
grant execute on function auth.uid() to authenticated;
`);
await db.exec(sql);
await db.exec(`grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;`);
let pass=0, fail=0;
const ok=(c,m)=>{ if(c){pass++;console.log('PASS',m)} else {fail++;console.log('FAIL',m)} };
const q=(s,p)=>db.query(s,p).then(r=>r.rows);
const U = n => '00000000-0000-0000-0000-'+String(n).padStart(12,'0');
// seed as superuser
await db.exec(`
insert into regions(id,name) values ('${U(901)}','East'),('${U(902)}','Southwest');
insert into zip_regions values ('77001','${U(901)}'),('77002','${U(902)}');
insert into auth.users(id,email) values ('${U(1)}','exec@x'),('${U(2)}','lead@x'),('${U(3)}','m1@x'),('${U(4)}','m2@x'),('${U(5)}','sw@x'),('${U(6)}','tr@x');
set app.bypass_profile_guard = 'on';
update profiles set full_name='Exec', role='executive', status='active', region_id='${U(901)}' where id='${U(1)}';
update profiles set full_name='Lead', role='regional_leader', leads_region_id='${U(901)}', status='active', region_id='${U(901)}' where id='${U(2)}';
update profiles set full_name='M1', status='active', region_id='${U(901)}' where id='${U(3)}';
update profiles set full_name='M2', status='active', region_id='${U(901)}' where id='${U(4)}';
update profiles set full_name='SW', status='active', region_id='${U(902)}' where id='${U(5)}';
update profiles set full_name='Trainer', role='trainer', status='active', region_id='${U(902)}' where id='${U(6)}';
reset app.bypass_profile_guard;
`);
async function as(n, fn){ await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${U(n)}',false);`); try { return await fn(); } finally { await db.exec(`reset role; select set_config('request.jwt.claim.sub','',false); select set_config('app.bypass_profile_guard','',false);`);} }
async function throws(n, s, p){ try { await as(n,()=>db.query(s,p)); return false } catch(e){ return e.message } }

ok((await q(`select count(*)::int c from profiles`))[0].c===6, 'trigger created 6 profiles');
// RLS profiles
ok((await as(3,()=>q(`select id from profiles`))).length===1, 'member sees only self');
ok((await as(2,()=>q(`select id from profiles`))).length===4, 'East leader sees East (4)');
ok((await as(1,()=>q(`select id from profiles`))).length===6, 'exec sees all');
// self-promotion blocked
ok(!!(await throws(3, `update profiles set role='executive' where id=$1`, [U(3)])), 'member cannot self-promote');
ok((await as(3,()=>q(`update profiles set shirt_size='L' where id=$1 returning id`,[U(3)]))).length===1, 'member edits own shirt size');
ok(!!(await throws(3, `update profiles set region_id='${U(902)}' where id=$1`, [U(3)])), 'member cannot move own region');
// shared encounter
const sid = (await as(3,()=>q(`select log_gospel_share('profession','77001',array[$1]::uuid[], '{"first_name":"Ana","last_name":"R","phone":"5550001","residential_zip":"77001","sms_opt_in":true}'::jsonb) id`,[U(4)]))) [0].id;
await as(5,()=>q(`select log_gospel_share('declined','77002')`));
const rep = await as(1,()=>q(`select * from report_shares(now()-interval '1 day', now()+interval '1 day') order by shares`));
const east = rep.find(r=>r.region_id===U(901));
ok(east && Number(east.shares)===1 && Number(east.member_credits)===2 && Number(east.professions)===1, 'shared encounter counts once, credits 2 members');
ok(rep.length===2, 'exec report has 2 regions');
const lrep = await as(2,()=>q(`select * from report_shares(now()-interval '1 day', now()+interval '1 day')`));
ok(lrep.length===1 && lrep[0].region_id===U(901), 'leader report only own region');
ok((await as(4,()=>q(`select id from gospel_shares`))).length===1, 'partner sees shared encounter');
ok((await as(4,()=>q(`select id from contacts`))).length===0, 'partner does not see contact phone');
ok((await as(2,()=>q(`select id from contacts`))).length===1, 'region leader sees contact');
ok((await as(5,()=>q(`select id from contacts`))).length===0, 'other-region member sees no contact');
ok((await as(2,()=>q(`select id from follow_ups`))).length===1, 'opt-in creates follow-up for leader');
// discipleship
const pair = (await as(2,()=>q(`insert into discipleship_pairs(paul_id,timothy_id) values ($1,$2) returning id`,[U(3),U(4)])))[0].id;
ok(!!(await throws(2, `insert into discipleship_pairs(paul_id,timothy_id) values ($1,$2)`, [U(4),U(3)])), 'cycle blocked');
ok(!!(await throws(1, `insert into discipleship_pairs(paul_id,timothy_id) values ($1,$2)`, [U(2),U(4)])), 'second active Paul blocked');
await as(3,()=>q(`insert into discipleship_meetings(pair_id,met_on,logged_by) values ($1,'2026-12-07',$2),($1,'2026-12-09',$2),($1,'2026-12-15',$2)`,[pair,U(3)]));
const pp = (await as(4,()=>q(`select meetings::int, weeks_completed::int from pair_progress`)))[0];
ok(pp.meetings===3 && pp.weeks_completed===2, 'two meetings same week = one week (3 mtgs, 2 weeks)');
ok((await as(5,()=>q(`select * from pair_progress`))).length===0, 'outsider sees no pair');
// training
const [c] = await q(`insert into cohorts(name,starts_on) values ('Jan','2027-01-05') returning id`);
for (let s=1;s<=10;s++) for (let o=1;o<=2;o++) await q(`insert into training_sessions(cohort_id,session_number,offering,scheduled_at) values ($1,$2,$3,now())`,[c.id,s,o]);
await q(`insert into cohort_enrollments values ($1,$2)`,[c.id,U(4)]);
// attend session 1 both offerings, sessions 2-9 offering 2
const ss = await q(`select id,session_number,offering from training_sessions where cohort_id=$1`,[c.id]);
for (const s of ss) if ((s.session_number===1) || (s.session_number<=9 && s.offering===2)) await as(6,()=>q(`insert into session_attendance(session_id,member_id) values ($1,$2)`,[s.id,U(4)]));
let tc = (await q(`select sessions_completed::int n, graduated from training_credit where member_id=$1`,[U(4)]))[0];
ok(tc.n===9 && !tc.graduated, 'both offerings of one session = 1 credit (9 of 10)');
ok(!!(await throws(3, `insert into session_attendance(session_id,member_id) values ($1,$2)`, [ss[0].id,U(3)])), 'member cannot mark attendance');
// initiation gate
await q(`insert into covenant_versions(version,title,body_en) values (1,'Covenant','...')`);
const [ini] = await q(`insert into initiations(held_on) values ('2027-03-01') returning id`);
await q(`insert into initiation_candidates(initiation_id,member_id) values ($1,$2)`,[ini.id,U(4)]);
ok(String(await throws(1, `select approve_initiation($1,$2)`, [ini.id,U(4)])).includes('10 sessions'), 'initiation blocked before graduating');
const s10 = ss.find(s=>s.session_number===10 && s.offering===1);
await as(6,()=>q(`insert into session_attendance(session_id,member_id) values ($1,$2)`,[s10.id,U(4)]));
ok(String(await throws(1, `select approve_initiation($1,$2)`, [ini.id,U(4)])).includes('Covenant'), 'initiation blocked without covenant');
await as(4,()=>q(`insert into covenant_signatures(member_id,version) values ($1,1)`,[U(4)]));
await as(1,()=>q(`select approve_initiation($1,$2)`,[ini.id,U(4)]));
ok((await q(`select initiated_on from profiles where id=$1`,[U(4)]))[0].initiated_on!=null, 'approval sets initiated_on');
// roles
ok(String(await throws(5, `select approve_applicant($1)`, [U(3)])).length>0, 'non-leader cannot approve');
ok(String(await throws(5, `select change_role($1,'trainer')`, [U(4)])).includes('Not allowed'), 'plain member cannot change roles');
ok(String(await throws(2, `select change_role($1,'executive')`, [U(3)])).includes('Only an executive'), 'leader cannot make executive');
ok(String(await throws(2, `select change_role($1,'trainer')`, [U(5)])).includes('Not allowed'), 'leader cannot change other region');
await as(2,()=>q(`select change_role($1,'trainer')`,[U(3)]));
ok((await q(`select count(*)::int c from role_changes where profile_id=$1`,[U(3)]))[0].c===1, 'role change audited');
// events
const [ev] = await q(`insert into events(name,kind,starts_at) values ('Blitz','gospel blitz',now()) returning id, checkin_token`);
await as(3,()=>q(`select check_in_event($1)`,[ev.checkin_token]));
await as(3,()=>q(`select check_in_event($1)`,[ev.checkin_token]));
ok((await q(`select count(*)::int c from event_checkins`))[0].c===1, 'double scan = one check-in');
// announcements
const aid = (await as(2,()=>q(`select send_announcement('Hi','body','region',$1) id`,[U(901)])))[0].id;
ok((await q(`select count(*)::int c from announcement_receipts where announcement_id=$1`,[aid]))[0].c===4, 'region announcement -> 4 East receipts');
ok(!!(await throws(2, `select send_announcement('Hi','b','everyone')`)), 'leader cannot send to everyone');
ok((await as(5,()=>q(`select id from announcements`))).length===0, 'SW member does not see East announcement');
await as(3,()=>q(`update announcement_receipts set read_at=now(), acknowledged_at=now() where announcement_id=$1 and member_id=$2`,[aid,U(3)]));
ok((await as(2,()=>q(`select remind_unacknowledged($1) n`,[aid])))[0].n===3, 'reminder goes to 3 unacknowledged');
ok((await as(2,()=>q(`select remind_unacknowledged($1) n`,[aid])))[0].n===0, 'no second reminder within 24h');
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
