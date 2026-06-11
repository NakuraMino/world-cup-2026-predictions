"use client";

import { useMemo, useState } from "react";
import { saveResultAction } from "@/app/actions";

export type ResultMatch = {
  id: number;
  group: string;
  home: string;
  away: string;
  homeScore: number | null;
  awayScore: number | null;
};

export function ResultsForm({ matches }: { matches: ResultMatch[] }) {
  const groups = useMemo(() => {
    const map = new Map<string, ResultMatch[]>();
    for (const m of matches) {
      const arr = map.get(m.group) ?? [];
      arr.push(m);
      map.set(m.group, arr);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [matches]);

  return (
    <div className="space-y-5">
      {groups.map(([letter, ms]) => (
        <div key={letter} className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="bg-slate-100 px-4 py-2 font-semibold text-sm">
            Group {letter}
          </div>
          <ul className="divide-y divide-slate-100">
            {ms.map((m) => (
              <ResultRow key={m.id} match={m} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function ResultRow({ match }: { match: ResultMatch }) {
  const [home, setHome] = useState(
    match.homeScore !== null ? String(match.homeScore) : ""
  );
  const [away, setAway] = useState(
    match.awayScore !== null ? String(match.awayScore) : ""
  );
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );

  function clean(v: string) {
    return v.replace(/[^0-9]/g, "").slice(0, 2);
  }

  async function save(clearIt = false) {
    setStatus("saving");
    try {
      if (clearIt) {
        await saveResultAction(match.id, null, null);
        setHome("");
        setAway("");
      } else {
        await saveResultAction(match.id, Number(home), Number(away));
      }
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  const canSave = home !== "" && away !== "" && status !== "saving";

  return (
    <li className="flex items-center gap-2 px-3 sm:px-4 py-2.5 text-sm">
      <span className="flex-1 text-right truncate">{match.home}</span>
      <input
        inputMode="numeric"
        value={home}
        onChange={(e) => {
          setHome(clean(e.target.value));
          setStatus("idle");
        }}
        className="w-10 text-center rounded-lg border border-slate-300 py-1.5"
      />
      <span className="text-slate-400">–</span>
      <input
        inputMode="numeric"
        value={away}
        onChange={(e) => {
          setAway(clean(e.target.value));
          setStatus("idle");
        }}
        className="w-10 text-center rounded-lg border border-slate-300 py-1.5"
      />
      <span className="flex-1 truncate">{match.away}</span>
      <button
        onClick={() => save(false)}
        disabled={!canSave}
        className="px-3 py-1 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 disabled:opacity-40"
      >
        {status === "saving" ? "…" : status === "saved" ? "✓" : "Save"}
      </button>
      <button
        onClick={() => save(true)}
        title="Clear result"
        className="px-2 py-1 rounded-lg text-slate-400 text-xs hover:text-red-600"
      >
        ✕
      </button>
    </li>
  );
}
