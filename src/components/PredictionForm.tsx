"use client";

import { useMemo, useState } from "react";
import { savePredictionsAction } from "@/app/actions";
import type { Outcome } from "@/lib/types";

export type FormMatch = {
  id: number;
  group: string;
  home: { id: string; name: string; flag: string };
  away: { id: string; name: string; flag: string };
  locked: boolean;
};

type TeamOpt = { id: string; name: string; flag: string; group: string };

type Picks = Record<number, Outcome | "">;

export function PredictionForm({
  matches,
  teams,
  initialPicks,
  initialChampion,
}: {
  matches: FormMatch[];
  teams: TeamOpt[];
  initialPicks: Record<number, Outcome>;
  initialChampion: string;
}) {
  const [picks, setPicks] = useState<Picks>(() => {
    const p: Picks = {};
    for (const m of matches) p[m.id] = initialPicks[m.id] ?? "";
    return p;
  });
  const [champion, setChampion] = useState(initialChampion);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );

  const groups = useMemo(() => {
    const map = new Map<string, FormMatch[]>();
    for (const m of matches) {
      const arr = map.get(m.group) ?? [];
      arr.push(m);
      map.set(m.group, arr);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [matches]);

  function choose(id: number, pick: Outcome) {
    setPicks((p) => ({ ...p, [id]: p[id] === pick ? "" : pick }));
    setStatus("idle");
  }

  async function save() {
    setStatus("saving");
    const entries = matches
      .filter((m) => !m.locked && picks[m.id])
      .map((m) => ({ matchId: m.id, pick: picks[m.id] as Outcome }));
    try {
      await savePredictionsAction(entries, champion || null);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  const filled = matches.filter((m) => picks[m.id]).length;

  return (
    <div className="pb-24 space-y-6">
      {/* Champion pick */}
      <div className="rounded-xl bg-white border border-neutral-200 p-4">
        <label className="block text-sm font-medium mb-2">
          🏆 Your champion pick
        </label>
        <select
          value={champion}
          onChange={(e) => {
            setChampion(e.target.value);
            setStatus("idle");
          }}
          className="w-full sm:w-80 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:border-neutral-400"
        >
          <option value="">— pick a team —</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.flag} {t.name} (Group {t.group})
            </option>
          ))}
        </select>
      </div>

      {groups.map(([letter, ms]) => (
        <div
          key={letter}
          className="rounded-xl bg-white border border-neutral-200 overflow-hidden"
        >
          <div className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-neutral-400 border-b border-neutral-100">
            Group {letter}
          </div>
          <ul className="divide-y divide-neutral-100">
            {ms.map((m) => (
              <li key={m.id} className="px-3 sm:px-4 py-3">
                <div className="grid grid-cols-[1fr_auto_1fr] gap-1.5">
                  <PickButton
                    side="home"
                    selected={picks[m.id] === "H"}
                    disabled={m.locked}
                    onClick={() => choose(m.id, "H")}
                  >
                    <span className="truncate">
                      {m.home.flag} {m.home.name}
                    </span>
                  </PickButton>
                  <PickButton
                    side="draw"
                    selected={picks[m.id] === "D"}
                    disabled={m.locked}
                    onClick={() => choose(m.id, "D")}
                  >
                    Draw
                  </PickButton>
                  <PickButton
                    side="away"
                    selected={picks[m.id] === "A"}
                    disabled={m.locked}
                    onClick={() => choose(m.id, "A")}
                  >
                    <span className="truncate">
                      {m.away.name} {m.away.flag}
                    </span>
                  </PickButton>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {/* Sticky save bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white/90 backdrop-blur border-t border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <span className="text-sm text-neutral-500">
            {filled}/{matches.length} picked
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
            {status === "saving" ? "Saving…" : "Save picks"}
          </button>
        </div>
      </div>
    </div>
  );
}

function PickButton({
  side,
  selected,
  disabled,
  onClick,
  children,
}: {
  side: "home" | "draw" | "away";
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const align =
    side === "home"
      ? "justify-end text-right"
      : side === "away"
        ? "justify-start text-left"
        : "justify-center";
  const width = side === "draw" ? "px-4" : "px-3";
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center ${align} ${width} py-2 rounded-lg border text-sm transition-colors disabled:opacity-50 ${
        selected
          ? "bg-neutral-900 text-white border-neutral-900"
          : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400 hover:text-neutral-900"
      }`}
    >
      {children}
    </button>
  );
}
