// Loads the 48 teams and 72 group-stage fixtures into Supabase.
// Run with:  npm run seed
// Talks to Supabase's REST API directly (no client library needed). Safe to
// run more than once — existing rows are ignored, so entered results survive.
import { TEAMS, GROUP_FIXTURES } from "../src/data/fixtures";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

async function insert(table: string, rows: unknown[]) {
  const res = await fetch(`${url}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: key!,
      Authorization: `Bearer ${key!}`,
      "Content-Type": "application/json",
      Prefer: "resolution=ignore-duplicates,return=minimal",
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) {
    throw new Error(`${table}: ${res.status} ${await res.text()}`);
  }
}

const teamRows = TEAMS.map((t) => ({
  id: t.id,
  name: t.name,
  grp: t.group,
  flag: t.flag,
}));

const matchRows = GROUP_FIXTURES.map((f) => ({
  id: f.id,
  stage: "group",
  grp: f.group,
  kickoff: `${f.date}T00:00:00Z`,
  home_team: f.home,
  away_team: f.away,
}));

async function main() {
  await insert("teams", teamRows); // teams first (matches reference them)
  await insert("matches", matchRows);
  console.log(`Seeded ${teamRows.length} teams and ${matchRows.length} matches.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
