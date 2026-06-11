import { createClient } from "@supabase/supabase-js";

// Server-only Supabase client using the service-role key.
// NEVER import this into a client component — the service-role key must stay
// on the server. All reads/writes in this app go through server actions /
// route handlers that call this.
const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function getSupabaseAdmin() {
  if (!url || !serviceKey) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Copy .env.local.example to .env.local and fill them in (Supabase → Project Settings → API)."
    );
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false },
  });
}
