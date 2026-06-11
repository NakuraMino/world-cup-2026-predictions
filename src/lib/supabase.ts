// Tiny server-only wrapper over Supabase's PostgREST API using fetch.
// We deliberately avoid the @supabase/supabase-js client: it eagerly spins up
// a realtime WebSocket that Node < 22 doesn't provide, and we don't need any
// of it. The service-role key bypasses row-level security.
//
// Never import this from a client component — it carries the secret key.

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

function creds(): { url: string; key: string } {
  if (!url || !key) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Copy .env.local.example to .env.local and fill them in (Supabase → Project Settings → API)."
    );
  }
  return { url, key };
}

function headers(extra?: Record<string, string>): Record<string, string> {
  const { key } = creds();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

// GET rows. `query` is the PostgREST path + querystring, e.g.
// "teams?select=*&order=grp.asc".
export async function sbGet<T>(query: string): Promise<T[]> {
  const { url } = creds();
  const res = await fetch(`${url}/rest/v1/${query}`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase GET ${query}: ${res.status} ${await res.text()}`);
  }
  return (await res.json()) as T[];
}

type InsertOpts = {
  onConflict?: "ignore" | "merge"; // ON CONFLICT DO NOTHING / DO UPDATE
  conflict?: string; // conflict target columns, e.g. "user_id,match_id"
  returning?: boolean;
};

export async function sbInsert<T = unknown>(
  table: string,
  rows: unknown,
  opts: InsertOpts = {}
): Promise<T[]> {
  const { url } = creds();
  const prefer: string[] = [];
  if (opts.onConflict === "ignore") prefer.push("resolution=ignore-duplicates");
  if (opts.onConflict === "merge") prefer.push("resolution=merge-duplicates");
  prefer.push(opts.returning ? "return=representation" : "return=minimal");

  const path = opts.conflict
    ? `${table}?on_conflict=${opts.conflict}`
    : table;
  const res = await fetch(`${url}/rest/v1/${path}`, {
    method: "POST",
    headers: headers({ Prefer: prefer.join(",") }),
    body: JSON.stringify(rows),
  });
  if (!res.ok) {
    throw new Error(`Supabase POST ${table}: ${res.status} ${await res.text()}`);
  }
  return opts.returning ? ((await res.json()) as T[]) : [];
}

export async function sbPatch(
  table: string,
  filter: string,
  patch: unknown
): Promise<void> {
  const { url } = creds();
  const res = await fetch(`${url}/rest/v1/${table}?${filter}`, {
    method: "PATCH",
    headers: headers({ Prefer: "return=minimal" }),
    body: JSON.stringify(patch),
  });
  if (!res.ok) {
    throw new Error(`Supabase PATCH ${table}: ${res.status} ${await res.text()}`);
  }
}

export async function sbDelete(table: string, filter: string): Promise<void> {
  const { url } = creds();
  const res = await fetch(`${url}/rest/v1/${table}?${filter}`, {
    method: "DELETE",
    headers: headers({ Prefer: "return=minimal" }),
  });
  if (!res.ok) {
    throw new Error(`Supabase DELETE ${table}: ${res.status} ${await res.text()}`);
  }
}
