// Predictions freeze at kickoff so nobody edits after seeing results.
// Set PREDICTIONS_LOCK_AT (ISO 8601, e.g. 2026-06-11T20:00:00Z) to the first
// match's kickoff. Falls back to the opening day if unset.
const DEFAULT_LOCK = "2026-06-11T20:00:00Z";

export function lockAt(): Date {
  const v = process.env.PREDICTIONS_LOCK_AT;
  if (v) {
    const d = new Date(v);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date(DEFAULT_LOCK);
}

export function isLocked(now: number = Date.now()): boolean {
  return now >= lockAt().getTime();
}

export function lockLabel(): string {
  return (
    lockAt().toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }) + " UTC"
  );
}
