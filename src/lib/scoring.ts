// Dead-simple scoring: pick the winner of each match, get a point if you're
// right. That's it.
import type { Outcome } from "./types";

export const POINTS_PER_CORRECT = 1;

export function isCorrect(pick: Outcome, result: Outcome): boolean {
  return pick === result;
}

export const RULES_TEXT = [
  "Pick the winner (or a draw) for every match.",
  "1 point for each correct pick.",
  "Pick your champion, too — for bragging rights.",
];
