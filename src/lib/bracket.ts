// Knockout bracket model — pure functions, safe to import on server or client.
//
// The 32 qualifiers come from the user's rankings:
//   - 1st & 2nd of each group (24 teams)
//   - the 8 best 3rd-place teams, by the user's 3rd-place order (of 12)
// The R32 seeding below is a clean fixed bracket, not FIFA's exact 3rd-place
// table (a deliberate simplification — there are no tiebreakers to model).
import type { DbRanking } from "./types";

export type KoRound = "R32" | "R16" | "QF" | "SF" | "F";

export const ROUND_LABEL: Record<KoRound, string> = {
  R32: "Round of 32",
  R16: "Round of 16",
  QF: "Quarterfinals",
  SF: "Semifinals",
  F: "Final",
};

export const ROUND_ORDER: KoRound[] = ["R32", "R16", "QF", "SF", "F"];

type Slot =
  | { kind: "role"; role: string } // 'W:A' winner A, 'R:A' runner-up A, 'T:1' best third #1
  | { kind: "winner"; matchId: number };

export type KoMatch = { id: number; round: KoRound; a: Slot; b: Slot };

const role = (r: string): Slot => ({ kind: "role", role: r });
const win = (m: number): Slot => ({ kind: "winner", matchId: m });

export const FINAL_MATCH_ID = 104;

export const KO_MATCHES: KoMatch[] = [
  // Round of 32 (73–88)
  { id: 73, round: "R32", a: role("W:A"), b: role("T:1") },
  { id: 74, round: "R32", a: role("W:B"), b: role("T:2") },
  { id: 75, round: "R32", a: role("W:C"), b: role("T:3") },
  { id: 76, round: "R32", a: role("W:D"), b: role("T:4") },
  { id: 77, round: "R32", a: role("W:E"), b: role("T:5") },
  { id: 78, round: "R32", a: role("W:F"), b: role("T:6") },
  { id: 79, round: "R32", a: role("W:G"), b: role("T:7") },
  { id: 80, round: "R32", a: role("W:H"), b: role("T:8") },
  { id: 81, round: "R32", a: role("W:I"), b: role("R:A") },
  { id: 82, round: "R32", a: role("W:J"), b: role("R:B") },
  { id: 83, round: "R32", a: role("W:K"), b: role("R:C") },
  { id: 84, round: "R32", a: role("W:L"), b: role("R:D") },
  { id: 85, round: "R32", a: role("R:E"), b: role("R:F") },
  { id: 86, round: "R32", a: role("R:G"), b: role("R:H") },
  { id: 87, round: "R32", a: role("R:I"), b: role("R:J") },
  { id: 88, round: "R32", a: role("R:K"), b: role("R:L") },
  // Round of 16 (89–96)
  { id: 89, round: "R16", a: win(73), b: win(74) },
  { id: 90, round: "R16", a: win(75), b: win(76) },
  { id: 91, round: "R16", a: win(77), b: win(78) },
  { id: 92, round: "R16", a: win(79), b: win(80) },
  { id: 93, round: "R16", a: win(81), b: win(82) },
  { id: 94, round: "R16", a: win(83), b: win(84) },
  { id: 95, round: "R16", a: win(85), b: win(86) },
  { id: 96, round: "R16", a: win(87), b: win(88) },
  // Quarterfinals (97–100)
  { id: 97, round: "QF", a: win(89), b: win(90) },
  { id: 98, round: "QF", a: win(91), b: win(92) },
  { id: 99, round: "QF", a: win(93), b: win(94) },
  { id: 100, round: "QF", a: win(95), b: win(96) },
  // Semifinals (101–102)
  { id: 101, round: "SF", a: win(97), b: win(98) },
  { id: 102, round: "SF", a: win(99), b: win(100) },
  // Final (104)
  { id: 104, round: "F", a: win(101), b: win(102) },
];

// Build the role → teamId seeding map from a user's rankings.
export function buildRoleMap(rankings: DbRanking[]): Record<string, string> {
  const roleMap: Record<string, string> = {};
  for (const r of rankings) {
    if (r.scope === "THIRDS") continue;
    if (r.pos === 1) roleMap[`W:${r.scope}`] = r.team_id;
    else if (r.pos === 2) roleMap[`R:${r.scope}`] = r.team_id;
  }
  rankings
    .filter((r) => r.scope === "THIRDS")
    .sort((a, b) => a.pos - b.pos)
    .slice(0, 8)
    .forEach((t, i) => (roleMap[`T:${i + 1}`] = t.team_id));
  return roleMap;
}

export type ResolvedMatch = {
  a: string | null;
  b: string | null;
  winner: string | null;
};

// Resolve every knockout match's two teams and (valid) winner, given the
// seeding map and the user's winner picks. Picks that no longer match either
// resolved team (because an upstream pick changed) are treated as empty.
export function resolveBracket(
  roleMap: Record<string, string>,
  picks: Record<number, string>
): Map<number, ResolvedMatch> {
  const winnerOf = new Map<number, string | null>();
  const out = new Map<number, ResolvedMatch>();

  const slotTeam = (s: Slot): string | null =>
    s.kind === "role" ? roleMap[s.role] ?? null : winnerOf.get(s.matchId) ?? null;

  for (const m of KO_MATCHES) {
    const a = slotTeam(m.a);
    const b = slotTeam(m.b);
    let w: string | null = picks[m.id] ?? null;
    if (w !== a && w !== b) w = null;
    winnerOf.set(m.id, w);
    out.set(m.id, { a, b, winner: w });
  }
  return out;
}
