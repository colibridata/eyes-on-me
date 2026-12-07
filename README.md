# Disciple the Streets — Phase 1 clickable demo

A mobile-friendly web app (React + Vite) for Eyes On Me, Inc. It's a clickable demo: every name and number is sample data, and nothing is saved yet.

## Screens

- **Member app** (`/#/`): home, log a gospel share, Paul/Timothy discipleship, entry-level training, events with QR check-in, English/Spanish toggle.
- **Chat** (`/#/chat`): group and direct chats, polls, event RSVPs, automatic group membership, mute and report.
- **Leadership dashboard** (`/#/admin`): reports filtered by date range and region, with a trend line, outcome breakdown, regional ranking, ZIP heat map, member leaderboard and an Action Required queue.

On a phone the member app and chat fill the screen and can be added to the home screen. On a desktop they show inside a phone frame.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Vercel builds every push to `main`. Framework preset: Vite. Build command: `npm run build`. Output folder: `dist`.

## Next steps

1. Create the Supabase project. Add the tables, row-level security, a trigger that creates a profile for each new user, and environment variables.
2. Put sign-in in front of the member app and the dashboard.
3. Replace the sample data in each screen with Supabase queries, starting with gospel shares and the dashboard reports.
