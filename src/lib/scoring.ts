// Scoring rules for the prediction pool. Tweak the point values here and the
// whole app (leaderboard, per-match breakdown, the rules shown on the site)
// updates automatically.

export const POINTS = {
  exact: 5, // exact final score
  goalDiff: 3, // right winner AND right goal margin (e.g. predicted 2-0, actual 3-1)
  outcome: 2, // right winner / draw only
  champion: 10, // correctly picked the tournament winner
};

export type Outcome = "H" | "D" | "A";

export function outcome(home: number, away: number): Outcome {
  if (home > away) return "H";
  if (home < away) return "A";
  return "D";
}

// Points a single prediction earns against the actual result.
export function scorePrediction(
  pred: { home_score: number; away_score: number },
  actual: { home_score: number; away_score: number }
): number {
  const exact =
    pred.home_score === actual.home_score &&
    pred.away_score === actual.away_score;
  if (exact) return POINTS.exact;

  const po = outcome(pred.home_score, pred.away_score);
  const ao = outcome(actual.home_score, actual.away_score);
  if (po !== ao) return 0; // wrong winner/draw → nothing

  // Right outcome but not exact. Bonus if the goal margin also matches
  // (only meaningful for non-draws, since a drawn margin is always 0).
  const predDiff = pred.home_score - pred.away_score;
  const actualDiff = actual.home_score - actual.away_score;
  if (po !== "D" && predDiff === actualDiff) return POINTS.goalDiff;

  return POINTS.outcome;
}

export const RULES_TEXT = [
  `Exact score — ${POINTS.exact} pts`,
  `Right winner + right goal margin — ${POINTS.goalDiff} pts`,
  `Right winner / draw only — ${POINTS.outcome} pts`,
  `Correct champion — ${POINTS.champion} pts bonus`,
];
