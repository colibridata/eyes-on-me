# Build plan — what the demo shows vs. what the real build needs

The live demo runs on sample data in the browser. This file lists what each feature needs in the real build (React + Supabase) if Eyes On Me moves forward. Add to it as features are agreed.

## Alert system (in-app only)

Alerts live inside the web app. **No phone push notifications and no text messages** for alerts. People see them when they open the app.

### Member app (in the demo now)
- Bell icon in the header with a red count of announcements that still need the member's attention.
- Announcements inbox, opened from the bell. Unread items are bold and outlined, and important ones are listed first. Important ones need **Acknowledge**; everything else needs **Mark as read**.
- Red dot on the **Home** tab while any important announcement hasn't been acknowledged.
- Amber banner at the top of every member screen ("1 important announcement needs your response") until it's acknowledged.
- A reminder from a leader brings the banner and badge back, with a red "Reminder" tag.

### Leadership dashboard (in the demo now)
- Bell icon at the top of the sidebar with a red unread count. It opens an Alerts panel, and each alert links to the page where the leader can act on it.
- Alert types:
  - **Applicant**: a new training application is waiting for approval.
  - **Follow-up**: people who opted in after a gospel share have waited more than 48 hours.
  - **Care**: members inactive 30+ days.
  - **Training**: a session has no backup trainer.
  - **Discipleship**: Paul/Timothy pairs that haven't met this week.
  - **Announcement**: an important announcement still has people who haven't acknowledged it. The count updates live.
  - **Activity**: live events from members, e.g. "Marcus R. acknowledged …".
- "Mark all as read", and opening an alert marks it as read. When an alert's numbers change, it comes back as unread.
- **Remind the N who haven't** on the Announcements page re-alerts those members in-app.

### Real build
**Data (Supabase)**
- `announcements`: id, title_en, title_es, body_en, body_es, audience_type (everyone / role / region / group / cohort), audience_id, important, created_by, created_at.
- `announcement_receipts`: announcement_id, member_id, delivered_at, read_at, acknowledged_at, reminder_count, last_reminded_at. One row per recipient, created when the announcement is sent.
- `alerts`: id, recipient_id (a leader), type, entity_type, entity_id, title, region_id, created_at, read_at. Rows are written by database triggers or a scheduled job:
  - a new applicant → alert to that region's leader and the executives
  - a follow-up older than 48 hours with no contact → alert to the regional leader
  - 30 days with no activity → Care alert
  - a session with no backup trainer 7 days out → Training alert
  - a pair with no meeting logged by Friday → Discipleship alert
  - a member acknowledges an announcement → Activity alert to the sender
- Row-level security: members see only their own receipts. Leaders see only alerts addressed to them, and regional leaders only for their region. Executives see everything.
- One RPC or view per bell for the unread counts, so the bell, Home dot and banner always agree.

**Live updates**
- Supabase Realtime subscriptions on `announcement_receipts` (member app) and `alerts` (dashboard), so counts update without a refresh.

**Reminders**
- "Remind the rest" resets `read_at` for members who haven't acknowledged, bumps `reminder_count`, and is limited to one reminder per 24 hours per announcement.

**Reporting**
- Read and acknowledge rates per announcement, by region and by role. Export the list of who hasn't acknowledged.

**Testing checklist**
- Badge counts match the inbox and Alerts panel after read, acknowledge, reminder and mark-all events.
- A member in two audiences gets one receipt, not two.
- Spanish-language members see the Spanish title and body.
- A regional leader never sees another region's alerts.
- A member who moves regions stops getting the old region's announcements, and their alerts move to the new region's leader.

**Out of scope for now:** phone push notifications and SMS for alerts. They can be added later on top of the same `alerts` and `announcement_receipts` tables if the client asks. (SMS follow-up for people reached through gospel shares is a separate feature and stays.)

## Roles

The demo has a "View as" switch in the top bar. In the real build the role comes from the signed-in user's profile, and Supabase row-level security enforces the same limits on the server, not only in the screens.

| Role | Member app | Leadership dashboard |
|---|---|---|
| Member | Yes. Discipleship shows their Paul only. | No |
| Paul | Yes, plus their Timothys and check-ins. Being a Paul is a relationship, not a separate role: any member who finished their 15 weeks can be paired. | No |
| Trainer | Yes | Training & initiation, Events, Announcements |
| Regional leader | Yes | Everything except Settings, limited to their own region |
| Executive / Admin | Yes | Everything, all regions |

**Adding people and changing roles (in the demo now):**
- Members → **Add member**: pick the role. Regional leader asks which region they lead; Trainer can be added to the trainer rotation. The person gets a text invite and sets up their own sign-in.
- Open anyone on Members → **Role & access → Change role**. Each change is logged on their profile ("Role changed from DTS to Trainer by …").
- Executives can set any role. Regional leaders can add and promote people in their own region up to Trainer, but can't create leaders or executives.
- Settings → **Team & roles** lists everyone with leadership access.

**Real build:** roles live on `profiles` (role, leads_region_id, in_trainer_rotation) with a `role_changes` audit table. Only an RPC can change a role, and it checks the caller's own role and region. Invites use Supabase Auth phone/email sign-in.

Confirm the final role list and permissions in discovery (Recon, Ambassadors and Presidents' Club roles are not in the demo).

## Leadership on mobile

Trainers, regional leaders and executives get a **Lead** tab in the member app (phone). It shows only what a leader acts on between outreach and meetings:
- This month's key numbers for their scope (trainers see cohort numbers instead).
- **Needs you**: one-tap decisions limited to their role and region: approve applicants, take a follow-up, remind people who haven't acknowledged, text an inactive member, nudge a Paul/Timothy pair, cover a training session.
- A region or top-ZIP snapshot, a quick "Send announcement" sheet, and a link to the full dashboard.

The full dashboard stays the place for tables, exports and settings. Real build: the "Needs you" list is the same `alerts` feed as the dashboard bell, so handling an item on the phone clears it everywhere.

## Other items for the real build
- Sign-in (Supabase Auth, phone or email) and a `profiles` row created by trigger for each new user.
- Replace every sample-data array in `src/admin/data.js` and `src/store.jsx` with Supabase queries.
- Make the placeholder buttons work: Add member (save to the database), Export CSV/PDF, Download QR poster, Schedule monthly report.
- A member profile and settings screen in the member app (language, SMS follow-up consent, shirt size).
