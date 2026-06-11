# World Cup 2026 Prediction Pool ⚽

A free, self-hosted website where you and your friends predict every 2026 World
Cup match, pick a champion, and compete on a live leaderboard. No passwords —
everyone just picks a username.

Built with **Next.js 16**, **Supabase** (free Postgres), and deployed on
**Vercel** (free). Total cost: $0.

## How it works

- **Join** with a username (remembered on your device via a cookie).
- **Predict** a score for each of the 72 group-stage matches and pick your
  champion.
- **Everyone** page compares all players' picks side by side.
- **Leaderboard** scores predictions automatically as results come in.
- **Admin** (`/results`, protected by a code) enters the real scores.

### Scoring

| Outcome | Points |
| --- | --- |
| Exact score | 5 |
| Right winner + right goal margin | 3 |
| Right winner / draw only | 2 |
| Correct champion (bonus) | 10 |

Edit the values in [`src/lib/scoring.ts`](src/lib/scoring.ts) to change them.

## Local setup

1. **Install dependencies** (Node 18+):
   ```bash
   npm install
   ```
2. **Create a Supabase project** at https://supabase.com (free).
3. **Create the tables**: in the Supabase dashboard → SQL Editor → New query,
   paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and Run.
4. **Add credentials**: copy `.env.local.example` to `.env.local` and fill in
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API) and a
   secret `ADMIN_CODE`.
5. **Run it**:
   ```bash
   npm run dev
   ```
6. Open http://localhost:3000, go to `/results`, enter your `ADMIN_CODE`, and
   click **Load teams & fixtures** to seed the 48 teams and 72 matches.

## Deploy to Vercel (free)

1. Push this repo to GitHub.
2. Import it at https://vercel.com → New Project.
3. Add the same three environment variables (`SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_CODE`) in the Vercel project settings.
4. Deploy. Share the `your-app.vercel.app` URL with friends.

## Updating fixture data

Teams and the group-stage schedule live in
[`src/data/fixtures.ts`](src/data/fixtures.ts). Edit there if anything needs
correcting, then re-seed from `/results`. (Re-seeding never overwrites results
you've already entered.)
