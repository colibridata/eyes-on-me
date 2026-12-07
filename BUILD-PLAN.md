# Build plan — what the demo shows vs. what the real build needs

The live demo runs on sample data in the browser. This file lists what each feature needs in the real build (React + Supabase) if Eyes On Me moves forward. Add to it as features are agreed.

## Announcement alerts

### In the demo now
- Bell icon in the member app header, with a red count of announcements that still need the member's attention.
- Announcements inbox, opened from the bell. Unread items are bold and outlined, and important ones are listed first. Important ones need **Acknowledge**; everything else needs **Mark as read**.
- Red dot on the **Home** tab while any important announcement hasn't been acknowledged.
- Amber banner at the top of every member screen ("1 important announcement needs your response") until it's acknowledged.
- Leadership dashboard → Announcements → **Remind the N who haven't** works. The member gets a red "Reminder" tag, and the banner and badge come back.
- Sending a new announcement from the dashboard makes it show up in the member app's inbox if the member is in that audience.

### Real build
**Data (Supabase)**
- `announcements`: id, title_en, title_es, body_en, body_es, audience_type (everyone / role / region / group / cohort), audience_id, important (bool), send_sms (bool), created_by, created_at.
- `announcement_receipts`: announcement_id, member_id, delivered_at, read_at, acknowledged_at, reminder_count, last_reminded_at. One row per recipient, created when the announcement is sent.
- Row-level security: members see only their own receipts and the announcements addressed to them. Regional leaders see receipt stats for their region only. Executives see everything.
- A database view or RPC for the unread count, so the bell, Home dot and banner all read the same number.

**Live updates**
- Supabase Realtime subscription on the member's `announcement_receipts`, so the bell and banner update without a refresh.

**Notifications**
- Web push (service worker + VAPID keys). Works on Android Chrome, desktop browsers, and iPhone/iPad (iOS 16.4+) **only after the member adds the app to their Home Screen**. Tell the client this up front, and build a "How to add to Home Screen" prompt into onboarding.
- SMS fallback for important announcements, only to members who opted in (Twilio or similar, with STOP/HELP handling and stored consent).
- Optional email digest for leaders.

**Reminders**
- "Remind the rest" sends push + SMS (if opted in) to recipients with no `acknowledged_at`, bumps `reminder_count`, and is rate-limited (e.g. one reminder per 24 hours per announcement).
- Optional automatic reminder 48 hours after sending if an important announcement is still unacknowledged.

**Reporting**
- Read and acknowledge rates per announcement, by region and by role. Export the list of who hasn't acknowledged.

**Testing checklist**
- Badge count matches the inbox after read, acknowledge and reminder events.
- A member in two audiences gets one receipt, not two.
- Spanish-language members see the Spanish title and body.
- A member who moves regions stops getting the old region's announcements.
- Push permission denied → in-app bell and banner still work. SMS only goes out with consent.

## Other items for the real build
- Sign-in (Supabase Auth, phone or email) and a `profiles` row created by trigger for each new user.
- Replace every sample-data array in `src/admin/data.js` and `src/store.jsx` with Supabase queries.
- Make the placeholder buttons work: Add member, Import from GroupMe, Export CSV/PDF, Download QR poster, Schedule monthly report.
- A member profile and settings screen in the member app (language, notification preferences, SMS consent, shirt size).
