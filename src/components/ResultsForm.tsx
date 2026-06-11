"use client";

import { useMemo, useState } from "react";
import { saveResultAction } from "@/app/actions";
import type { Outcome } from "@/lib/types";

export type ResultMatch = {
  id: number;
  group: string;
  home: { name: string; flag: string };
  away: { name: string; flag: string };
  result: Outcome | null;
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
    <div className="space-y-6">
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
              <ResultRow key={m.id} match={m} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function ResultRow({ match }: { match: ResultMatch }) {
  const [result, setResult] = useState<Outcome | null>(match.result);
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  async function choose(outcome: Outcome) {
    const next = result === outcome ? null : outcome;
    setResult(next);
    setStatus("saving");
    try {
      await saveResultAction(match.id, next);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <li className="px-3 sm:px-4 py-3">
      <div className="grid grid-cols-[1fr_auto_1fr] gap-1.5">
        <Btn side="home" selected={result === "H"} onClick={() => choose("H")}>
          <span className="truncate">
            {match.home.flag} {match.home.name}
          </span>
        </Btn>
        <Btn side="draw" selected={result === "D"} onClick={() => choose("D")}>
          Draw
        </Btn>
        <Btn side="away" selected={result === "A"} onClick={() => choose("A")}>
          <span className="truncate">
            {match.away.name} {match.away.flag}
          </span>
        </Btn>
      </div>
      {status === "error" && (
        <p className="text-xs text-red-600 mt-1">Save failed — try again</p>
      )}
    </li>
  );
}

function Btn({
  side,
  selected,
  onClick,
  children,
}: {
  side: "home" | "draw" | "away";
  selected: boolean;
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
      className={`flex items-center ${align} ${width} py-2 rounded-lg border text-sm transition-colors ${
        selected
          ? "bg-neutral-900 text-white border-neutral-900"
          : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400 hover:text-neutral-900"
      }`}
    >
      {children}
    </button>
  );
}
