"use client";

import { useMemo, useState } from "react";
import { saveBracketAction } from "@/app/actions";
import {
  KO_MATCHES,
  ROUND_LABEL,
  ROUND_ORDER,
  FINAL_MATCH_ID,
  resolveBracket,
  type KoRound,
} from "@/lib/bracket";

type Team = { name: string; flag: string };

export function BracketForm({
  roleMap,
  teamInfo,
  initialPicks,
  locked = false,
}: {
  roleMap: Record<string, string>;
  teamInfo: Record<string, Team>;
  initialPicks: Record<number, string>;
  locked?: boolean;
}) {
  const [picks, setPicks] = useState<Record<number, string>>(initialPicks);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );

  const resolved = useMemo(
    () => resolveBracket(roleMap, picks),
    [roleMap, picks]
  );

  const tm = (id: string | null) =>
    id ? teamInfo[id] ?? { name: id, flag: "" } : null;

  function choose(matchId: number, teamId: string | null) {
    if (!teamId || locked) return;
    setPicks((p) => {
      const next = { ...p };
      if (next[matchId] === teamId) delete next[matchId];
      else next[matchId] = teamId;
      return next;
    });
    setStatus("idle");
  }

  async function save() {
    setStatus("saving");
    const rows: { match_id: number; team_id: string }[] = [];
    for (const m of KO_MATCHES) {
      const w = resolved.get(m.id)?.winner;
      if (w) rows.push({ match_id: m.id, team_id: w });
    }
    try {
      await saveBracketAction(rows);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  const champion = tm(resolved.get(FINAL_MATCH_ID)?.winner ?? null);
  const picksMade = KO_MATCHES.filter((m) => resolved.get(m.id)?.winner).length;
  const seeded = Object.keys(roleMap).length >= 32;

  return (
    <div className={`space-y-6 ${locked ? "" : "pb-24"}`}>
      {locked && (
        <div className="rounded-lg border border-neutral-300 bg-neutral-100 p-3 text-sm text-neutral-700">
          🔒 Predictions are locked — kickoff has passed. You can view your
          bracket but no longer change it.
        </div>
      )}
      {!seeded && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Some bracket slots are still <strong>TBD</strong>. Finish ranking all
          12 groups (and the 3rd-place teams) on the{" "}
          <a href="/predict" className="underline">
            predictions page
          </a>{" "}
          to fill them in.
        </div>
      )}

      {/* Champion */}
      <div className="rounded-xl bg-white border border-neutral-200 p-5 text-center">
        <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1">
          🏆 Your champion
        </div>
        <div className="text-xl font-semibold">
          {champion ? (
            <>
              {champion.flag} {champion.name}
            </>
          ) : (
            <span className="text-neutral-300">pick through to the Final</span>
          )}
        </div>
      </div>

      {ROUND_ORDER.map((round: KoRound) => {
        const ms = KO_MATCHES.filter((m) => m.round === round);
        return (
          <div
            key={round}
            className="rounded-xl bg-white border border-neutral-200 overflow-hidden"
          >
            <div className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-neutral-400 border-b border-neutral-100">
              {ROUND_LABEL[round]}
            </div>
            <ul className="divide-y divide-neutral-100">
              {ms.map((m) => {
                const r = resolved.get(m.id)!;
                return (
                  <li key={m.id} className="px-3 sm:px-4 py-2.5">
                    <div className="grid grid-cols-2 gap-1.5">
                      <TeamButton
                        team={tm(r.a)}
                        selected={r.winner === r.a && !!r.a}
                        disabled={locked}
                        onClick={() => choose(m.id, r.a)}
                      />
                      <TeamButton
                        team={tm(r.b)}
                        selected={r.winner === r.b && !!r.b}
                        disabled={locked}
                        onClick={() => choose(m.id, r.b)}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      {/* Sticky save bar */}
      {!locked && (
        <div className="fixed bottom-0 inset-x-0 bg-white/90 backdrop-blur border-t border-neutral-200">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
            <span className="text-sm text-neutral-500">
              {picksMade}/{KO_MATCHES.length} winners picked
            </span>
            <span className="text-sm ml-auto">
              {status === "saved" && (
                <span className="text-emerald-600">✓ Saved</span>
              )}
              {status === "error" && (
                <span className="text-red-600">Save failed — try again</span>
              )}
            </span>
            <button
              onClick={save}
              disabled={status === "saving"}
              className="px-5 py-2 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-700 disabled:opacity-50 transition-colors"
            >
              {status === "saving" ? "Saving…" : "Save bracket"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TeamButton({
  team,
  selected,
  disabled,
  onClick,
}: {
  team: { name: string; flag: string } | null;
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  if (!team) {
    return (
      <div className="px-3 py-2 rounded-lg border border-dashed border-neutral-200 text-sm text-neutral-300 text-center">
        TBD
      </div>
    );
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-3 py-2 rounded-lg border text-sm text-left truncate transition-colors disabled:cursor-default ${
        selected
          ? "bg-neutral-900 text-white border-neutral-900"
          : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400 hover:text-neutral-900"
      }`}
    >
      {team.flag} {team.name}
    </button>
  );
}
