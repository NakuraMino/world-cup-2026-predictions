"use client";

import { useMemo, useState } from "react";
import { saveActualStandingsAction, saveActualRoundAction } from "@/app/actions";
import { REACH_ROUNDS, REACH_LABEL, type ReachRound } from "@/lib/scoring";
import type { DbTeam, DbActualStanding, DbActualResult } from "@/lib/types";

const ROUND_TARGET: Record<ReachRound, number> = {
  R16: 16,
  QF: 8,
  SF: 4,
  F: 2,
  CH: 1,
};

export function AdminResults({
  teams,
  initialStandings,
  initialResults,
}: {
  teams: DbTeam[];
  initialStandings: DbActualStanding[];
  initialResults: DbActualResult[];
}) {
  const groups = useMemo(() => {
    const letters = [...new Set(teams.map((t) => t.grp))].sort();
    return letters.map((letter) => ({
      letter,
      teams: teams.filter((t) => t.grp === letter),
    }));
  }, [teams]);

  return (
    <div className="space-y-8">
      <Standings groups={groups} initial={initialStandings} />
      <Knockouts teams={teams} initial={initialResults} />
    </div>
  );
}

function Standings({
  groups,
  initial,
}: {
  groups: { letter: string; teams: DbTeam[] }[];
  initial: DbActualStanding[];
}) {
  const [order, setOrder] = useState<Record<string, string[]>>(() => {
    const o: Record<string, string[]> = {};
    for (const g of groups) {
      o[g.letter] = initial
        .filter((s) => s.grp === g.letter)
        .sort((a, b) => a.pos - b.pos)
        .map((s) => s.team_id);
    }
    return o;
  });
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  function toggle(group: string, id: string) {
    setOrder((o) => {
      const cur = o[group] ?? [];
      return {
        ...o,
        [group]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
      };
    });
    setStatus("idle");
  }

  async function save() {
    setStatus("saving");
    const rows: { grp: string; team_id: string; pos: number }[] = [];
    for (const g of groups)
      (order[g.letter] ?? []).forEach((id, i) =>
        rows.push({ grp: g.letter, team_id: id, pos: i + 1 })
      );
    try {
      await saveActualStandingsAction(rows);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Actual group standings</h2>
        <SaveButton status={status} onClick={save} label="Save standings" />
      </div>
      <p className="text-sm text-neutral-500">
        Tap each group&apos;s teams in their real finishing order (1st → 4th).
      </p>
      <div className="grid sm:grid-cols-2 gap-3">
        {groups.map((g) => (
          <div key={g.letter} className="rounded-xl bg-white border border-neutral-200 overflow-hidden">
            <div className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-neutral-400 border-b border-neutral-100">
              Group {g.letter}
            </div>
            <ul className="p-2 space-y-1">
              {g.teams.map((t) => {
                const pos = (order[g.letter] ?? []).indexOf(t.id);
                const ranked = pos >= 0;
                return (
                  <li key={t.id}>
                    <button
                      onClick={() => toggle(g.letter, t.id)}
                      className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-lg border text-sm text-left transition-colors ${
                        ranked ? "border-neutral-300 bg-neutral-50" : "border-transparent hover:bg-neutral-50"
                      }`}
                    >
                      <span className={`flex-none w-5 h-5 rounded-full grid place-items-center text-xs font-semibold ${ranked ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-300"}`}>
                        {ranked ? pos + 1 : ""}
                      </span>
                      <span>
                        {t.flag} {t.name}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Knockouts({
  teams,
  initial,
}: {
  teams: DbTeam[];
  initial: DbActualResult[];
}) {
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">Knockout results</h2>
      <p className="text-sm text-neutral-500">
        For each round, tap the teams that actually reached it.
      </p>
      {REACH_ROUNDS.map((round) => (
        <RoundPicker
          key={round}
          round={round}
          teams={teams}
          initial={initial.filter((r) => r.round === round).map((r) => r.team_id)}
        />
      ))}
    </section>
  );
}

function RoundPicker({
  round,
  teams,
  initial,
}: {
  round: ReachRound;
  teams: DbTeam[];
  initial: string[];
}) {
  const [picked, setPicked] = useState<string[]>(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  function toggle(id: string) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
    setStatus("idle");
  }

  async function save() {
    setStatus("saving");
    try {
      await saveActualRoundAction(round, picked);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="rounded-xl bg-white border border-neutral-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-100">
        <span className="text-sm font-medium">
          {REACH_LABEL[round]}{" "}
          <span className="text-neutral-400">
            ({picked.length}/{ROUND_TARGET[round]})
          </span>
        </span>
        <SaveButton status={status} onClick={save} label="Save" small />
      </div>
      <div className="p-3 flex flex-wrap gap-1.5">
        {teams.map((t) => {
          const on = picked.includes(t.id);
          return (
            <button
              key={t.id}
              onClick={() => toggle(t.id)}
              className={`px-2.5 py-1 rounded-full border text-xs transition-colors ${
                on
                  ? "bg-neutral-900 text-white border-neutral-900"
                  : "bg-white text-neutral-500 border-neutral-200 hover:border-neutral-400"
              }`}
            >
              {t.flag} {t.id}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SaveButton({
  status,
  onClick,
  label,
  small,
}: {
  status: "idle" | "saving" | "saved" | "error";
  onClick: () => void;
  label: string;
  small?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      {status === "saved" && <span className="text-xs text-emerald-600">✓ Saved</span>}
      {status === "error" && <span className="text-xs text-red-600">Failed</span>}
      <button
        onClick={onClick}
        disabled={status === "saving"}
        className={`rounded-lg bg-neutral-900 text-white font-medium hover:bg-neutral-700 disabled:opacity-50 transition-colors ${
          small ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm"
        }`}
      >
        {status === "saving" ? "Saving…" : label}
      </button>
    </div>
  );
}
