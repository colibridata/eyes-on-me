# Disciple the Streets — Phase 1 clickable demo

A mobile-friendly web app (React + Vite) for Eyes On Me, Inc. It's a clickable demo: every name and number is sample data, and nothing is saved yet.

## Screens

- **Member app** (`/#/`): home, log a gospel share, Paul/Timothy discipleship, entry-level training, events with QR check-in, English/Spanish toggle, and an announcements inbox with an unread bell, a Home-tab dot and an important-announcement banner.
- **Chat** (`/#/chat`): group and direct chats, polls, event RSVPs, automatic group membership, mute and report.
- **Leadership dashboard** (`/#/admin`): reports (date range and region filters, trend line, outcome breakdown, regional ranking, ZIP heat map, member leaderboard, Action Required queue), plus Members, Outreach, Discipleship, Training & initiation, Events, Announcements and Settings pages.

On a phone the member app and chat fill the screen and can be added to the home screen. On a desktop they show inside a phone frame.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Vercel builds every push to `main`. Framework preset: Vite. Build command: `npm run build`. Output folder: `dist`.

## Real build

See [BUILD-PLAN.md](BUILD-PLAN.md) for what each demo feature needs in the real build.

## Next steps

1. Create the Supabase project. Add the tables, row-level security, a trigger that creates a profile for each new user, and environment variables.
2. Put sign-in in front of the member app and the dashboard.
3. Replace the sample data in each screen with Supabase queries, starting with gospel shares and the dashboard reports.
