"use client";

import { useMemo, useState } from "react";
import { savePredictionsAction } from "@/app/actions";

export type FormMatch = {
  id: number;
  group: string;
  date: string;
  home: { id: string; name: string; flag: string };
  away: { id: string; name: string; flag: string };
  locked: boolean;
};

type TeamOpt = { id: string; name: string; flag: string; group: string };

type Scores = Record<number, { home: string; away: string }>;

export function PredictionForm({
  matches,
  teams,
  initialPredictions,
  initialChampion,
}: {
  matches: FormMatch[];
  teams: TeamOpt[];
  initialPredictions: Record<number, { home: number; away: number }>;
  initialChampion: string;
}) {
  const [scores, setScores] = useState<Scores>(() => {
    const s: Scores = {};
    for (const m of matches) {
      const p = initialPredictions[m.id];
      s[m.id] = {
        home: p ? String(p.home) : "",
        away: p ? String(p.away) : "",
      };
    }
    return s;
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

  function update(id: number, side: "home" | "away", value: string) {
    const clean = value.replace(/[^0-9]/g, "").slice(0, 2);
    setScores((s) => ({ ...s, [id]: { ...s[id], [side]: clean } }));
    setStatus("idle");
  }

  async function save() {
    setStatus("saving");
    const entries = matches
      .filter((m) => !m.locked)
      .map((m) => ({ m, s: scores[m.id] }))
      .filter(({ s }) => s.home !== "" && s.away !== "")
      .map(({ m, s }) => ({
        matchId: m.id,
        home: Number(s.home),
        away: Number(s.away),
      }));
    try {
      await savePredictionsAction(entries, champion || null);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  const filledCount = matches.filter(
    (m) => scores[m.id]?.home !== "" && scores[m.id]?.away !== ""
  ).length;

  return (
    <div className="pb-24">
      {/* Champion pick */}
      <div className="rounded-xl bg-white border border-slate-200 p-4 mb-5">
        <label className="block font-semibold mb-2">
          🏆 Your champion pick
        </label>
        <select
          value={champion}
          onChange={(e) => {
            setChampion(e.target.value);
            setStatus("idle");
          }}
          className="w-full sm:w-80 rounded-lg border border-slate-300 px-3 py-2"
        >
          <option value="">— pick a team —</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.flag} {t.name} (Group {t.group})
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-6">
        {groups.map(([letter, ms]) => (
          <div
            key={letter}
            className="rounded-xl bg-white border border-slate-200 overflow-hidden"
          >
            <div className="bg-slate-100 px-4 py-2 font-semibold text-sm">
              Group {letter}
            </div>
            <ul className="divide-y divide-slate-100">
              {ms.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2.5"
                >
                  <span className="hidden sm:block w-16 text-xs text-slate-400">
                    {m.date.slice(5)}
                  </span>
                  <span className="flex-1 text-right truncate">
                    {m.home.flag} {m.home.name}
                  </span>
                  <ScoreBox
                    value={scores[m.id]?.home ?? ""}
                    onChange={(v) => update(m.id, "home", v)}
                    disabled={m.locked}
                  />
                  <span className="text-slate-400">–</span>
                  <ScoreBox
                    value={scores[m.id]?.away ?? ""}
                    onChange={(v) => update(m.id, "away", v)}
                    disabled={m.locked}
                  />
                  <span className="flex-1 truncate">
                    {m.away.name} {m.away.flag}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Sticky save bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 shadow-lg">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <span className="text-sm text-slate-500">
            {filledCount}/{matches.length} matches predicted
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
            className="px-5 py-2 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800 disabled:opacity-60"
          >
            {status === "saving" ? "Saving…" : "Save predictions"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ScoreBox({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <input
      inputMode="numeric"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="w-10 text-center rounded-lg border border-slate-300 py-1.5 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      placeholder="–"
    />
  );
}
