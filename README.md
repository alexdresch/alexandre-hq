# Alexandre HQ

A personal operating system: job search, agenda, money and growth, run by AI agents and editable by hand.

## How it fits together

```
 Scheduled agents (Claude)                Website (Next.js on Vercel)
 ─ Inbox sync, hourly 09–18 ─┐           ┌─ Home, Agenda, Matches, Applications,
 ─ Scout, 07:22 and 13:10   ─┼─ Supabase ─┤  Network, Investments, Growth, Notes,
 ─ Morning brief, 07:10      ─┤  (items)  │  Portfolio, Settings, How I built this
 ─ Investment brief, 08:14   ─┘           └─ Signed out: demo with sample data
```

- **One table**, `items`: every card on the site is a row with `col` (which list), `data` (its fields), `pos` (order) and `source` (`me` or an agent's name).
- **Agents write through the Supabase connector** (SQL). They insert new rows and update only rows they own or the fields they are allowed to change.
- **Your edits win.** Any row you edit gets `source = 'me'`; agents never overwrite those fields.
- **Security:** row-level security means only your signed-in account can read or write rows. Sign-ups are locked to one email. The browser only ever holds the public (publishable) key.

## Rules every agent follows
1. Deduplicate before inserting (same `col` + company + role, or same title + date).
2. Never delete rows; mark them (e.g. `status = 'skipped'`, `stage = 'No reply'`).
3. Never change a row whose `source` is `me`, except the fields listed in its prompt (for example `stage` and `timeline` on applications when an email arrives).
4. At the end of every run, upsert its line in `runs` (agent, time, ok / warning / failed, one-line note). Settings shows these, so a broken agent is visible the same day.

## Where to look when something breaks

| Symptom | Where to look | Usual fix |
|---|---|---|
| Page shows "demo" when you expect your data | Sidebar bottom: Sign in | Sign in again with your email link |
| An agent shows **Failed** in Settings | The note on that line | Ask Claude: "check the <agent> run" |
| Nothing new from an agent for a day | Settings, last run time | Supabase project paused? Open the Supabase dashboard and restore it |
| A number looks wrong | Click it: every card opens an edit panel | Fix by hand; agents won't overwrite it |
| Something you want changed | Settings → Report a problem | Then tell Claude "check HQ feedback" |

## Setup (one time)
1. Supabase → SQL Editor → paste `supabase/schema.sql` → Run.
2. Supabase → Authentication → URL Configuration → Site URL = your Vercel URL.
3. Vercel → import this repository → add the two variables from `.env.example` → Deploy.

## Local development
`npm install` then `npm run dev` with a `.env.local` copied from `.env.example`.
