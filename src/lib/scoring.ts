// Scoring. Group stage: points for correctly placing teams in each group.
// Knockouts: "round-reach" — points for each team you correctly send to a
// round (regardless of the exact bracket path).
import { KO_MATCHES } from "./bracket";
import type {
  DbRanking,
  DbBracketPick,
  DbActualStanding,
  DbActualResult,
} from "./types";

export const GROUP_POINTS = [3, 2, 1, 1]; // for predicting pos 1, 2, 3, 4 correctly

export const REACH_ROUNDS = ["R16", "QF", "SF", "F", "CH"] as const;
export type ReachRound = (typeof REACH_ROUNDS)[number];

export const REACH_POINTS: Record<ReachRound, number> = {
  R16: 1,
  QF: 2,
  SF: 3,
  F: 5,
  CH: 8,
};

export const REACH_LABEL: Record<ReachRound, string> = {
  R16: "Round of 16",
  QF: "Quarterfinal",
  SF: "Semifinal",
  F: "Final",
  CH: "Champion",
};

// Winning a match in round X means the team is predicted to reach the next one.
const NEXT_ROUND: Record<string, ReachRound> = {
  R32: "R16",
  R16: "QF",
  QF: "SF",
  SF: "F",
  F: "CH",
};

const ROUND_OF = new Map(KO_MATCHES.map((m) => [m.id, m.round]));

export type Score = { group: number; knockout: number; total: number };

export function scoreUser(
  rankings: DbRanking[],
  bracketPicks: DbBracketPick[],
  actualStandings: DbActualStanding[],
  actualResults: DbActualResult[]
): Score {
  // --- group placement ---
  const actualPos = new Map<string, string>(); // `${grp}:${pos}` → team_id
  for (const a of actualStandings) actualPos.set(`${a.grp}:${a.pos}`, a.team_id);

  let group = 0;
  for (const r of rankings) {
    if (r.scope === "THIRDS") continue;
    if (r.pos < 1 || r.pos > 4) continue;
    if (actualPos.get(`${r.scope}:${r.pos}`) === r.team_id) {
      group += GROUP_POINTS[r.pos - 1];
    }
  }

  // --- knockout round-reach ---
  const predicted: Record<ReachRound, Set<string>> = {
    R16: new Set(),
    QF: new Set(),
    SF: new Set(),
    F: new Set(),
    CH: new Set(),
  };
  for (const bp of bracketPicks) {
    const matchRound = ROUND_OF.get(bp.match_id);
    if (!matchRound) continue;
    const reached = NEXT_ROUND[matchRound];
    if (reached) predicted[reached].add(bp.team_id);
  }

  const actual: Record<ReachRound, Set<string>> = {
    R16: new Set(),
    QF: new Set(),
    SF: new Set(),
    F: new Set(),
    CH: new Set(),
  };
  for (const a of actualResults) {
    if ((REACH_ROUNDS as readonly string[]).includes(a.round)) {
      actual[a.round as ReachRound].add(a.team_id);
    }
  }

  let knockout = 0;
  for (const round of REACH_ROUNDS) {
    for (const team of predicted[round]) {
      if (actual[round].has(team)) knockout += REACH_POINTS[round];
    }
  }

  return { group, knockout, total: group + knockout };
}

export const RULES_TEXT = [
  "Rank each group's finishing order (1st → 4th).",
  "Order the 3rd-place teams — the top 8 reach the Round of 32.",
  "Build your bracket: pick winners all the way to your champion.",
];
