"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { saveRankingsAction } from "@/app/actions";
import type { DbRanking } from "@/lib/types";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type Team = { id: string; name: string; flag: string };
type Group = { letter: string; teams: Team[] };

export function RankForm({
  groups,
  initialRankings,
  locked = false,
}: {
  groups: Group[];
  initialRankings: DbRanking[];
  locked?: boolean;
}) {
  const router = useRouter();
  const teamInfo = useMemo(() => {
    const m = new Map<string, Team>();
    for (const g of groups) for (const t of g.teams) m.set(t.id, t);
    return m;
  }, [groups]);

  const [order, setOrder] = useState<Record<string, string[]>>(() => {
    const o: Record<string, string[]> = {};
    for (const g of groups) {
      o[g.letter] = initialRankings
        .filter((r) => r.scope === g.letter)
        .sort((a, b) => a.pos - b.pos)
        .map((r) => r.team_id);
    }
    return o;
  });

  const [thirdsOrder, setThirdsOrder] = useState<string[]>(() =>
    initialRankings
      .filter((r) => r.scope === "THIRDS")
      .sort((a, b) => a.pos - b.pos)
      .map((r) => r.team_id)
  );

  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );

  // The 3rd-place team of each fully/partly ranked group.
  const thirdsSet = useMemo(() => {
    const arr: string[] = [];
    for (const g of groups) {
      const ord = order[g.letter] ?? [];
      if (ord.length >= 3) arr.push(ord[2]);
    }
    return arr;
  }, [order, groups]);

  // 3rd-place teams in the user's chosen order, with any new ones appended.
  const thirds = useMemo(() => {
    const set = new Set(thirdsSet);
    const kept = thirdsOrder.filter((id) => set.has(id));
    const added = thirdsSet.filter((id) => !kept.includes(id));
    return [...kept, ...added];
  }, [thirdsSet, thirdsOrder]);

  function toggle(group: string, id: string) {
    setOrder((o) => {
      const cur = o[group] ?? [];
      const next = cur.includes(id)
        ? cur.filter((x) => x !== id)
        : [...cur, id];
      return { ...o, [group]: next };
    });
    setStatus("idle");
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function onThirdsDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = thirds.indexOf(String(active.id));
    const newIndex = thirds.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    setThirdsOrder(arrayMove(thirds, oldIndex, newIndex));
    setStatus("idle");
  }

  const rankedGroups = groups.filter(
    (g) => (order[g.letter] ?? []).length === 4
  ).length;

  async function save() {
    setStatus("saving");
    const rows: { scope: string; team_id: string; pos: number }[] = [];
    for (const g of groups) {
      (order[g.letter] ?? []).forEach((id, i) =>
        rows.push({ scope: g.letter, team_id: id, pos: i + 1 })
      );
    }
    thirds.forEach((id, i) =>
      rows.push({ scope: "THIRDS", team_id: id, pos: i + 1 })
    );
    try {
      await saveRankingsAction(rows);
      setStatus("saved");
      // Finished all the groups → take them straight to their bracket.
      if (rankedGroups === 12) router.push("/bracket");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className={`space-y-6 ${locked ? "" : "pb-24"}`}>
      {locked && (
        <div className="rounded-lg border border-neutral-300 bg-neutral-100 p-3 text-sm text-neutral-700">
          🔒 Predictions are locked — kickoff has passed. You can view your
          picks but no longer change them.
        </div>
      )}
      {/* Groups */}
      <div className="grid sm:grid-cols-2 gap-4">
        {groups.map((g) => {
          const ord = order[g.letter] ?? [];
          return (
            <div
              key={g.letter}
              className="rounded-xl bg-white border border-neutral-200 overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-neutral-100">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Group {g.letter}
                </span>
                {ord.length > 0 && !locked && (
                  <button
                    onClick={() => {
                      setOrder((o) => ({ ...o, [g.letter]: [] }));
                      setStatus("idle");
                    }}
                    className="text-xs text-neutral-400 hover:text-neutral-700"
                  >
                    reset
                  </button>
                )}
              </div>
              <ul className="p-2 space-y-1">
                {g.teams.map((t) => {
                  const pos = ord.indexOf(t.id);
                  const ranked = pos >= 0;
                  const advancing = ranked && pos < 2;
                  return (
                    <li key={t.id}>
                      <button
                        onClick={() => toggle(g.letter, t.id)}
                        disabled={locked}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg border text-sm text-left transition-colors disabled:cursor-default ${
                          ranked
                            ? "border-neutral-300 bg-neutral-50"
                            : "border-transparent hover:bg-neutral-50"
                        }`}
                      >
                        <span
                          className={`flex-none w-6 h-6 rounded-full grid place-items-center text-xs font-semibold ${
                            advancing
                              ? "bg-neutral-900 text-white"
                              : ranked
                                ? "bg-neutral-300 text-neutral-700"
                                : "bg-neutral-100 text-neutral-300"
                          }`}
                        >
                          {ranked ? pos + 1 : ""}
                        </span>
                        <span className="flex-1">
                          {t.flag} {t.name}
                        </span>
                        {advancing && (
                          <span className="text-[11px] text-emerald-600 font-medium">
                            advances
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      {/* 3rd-place teams */}
      <div className="rounded-xl bg-white border border-neutral-200 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-neutral-100">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            3rd-place teams — top 8 reach the Round of 32
          </span>
        </div>
        <div className="p-3">
          {thirds.length === 0 ? (
            <p className="text-sm text-neutral-400 px-1 py-2">
              Rank all four teams in a group to set its 3rd-place team, then
              order them here.
            </p>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={onThirdsDragEnd}
            >
              <SortableContext items={thirds} strategy={verticalListSortingStrategy}>
                <ul className="space-y-1">
                  {thirds.map((id, i) => (
                    <SortableThird
                      key={id}
                      id={id}
                      index={i}
                      team={teamInfo.get(id)}
                      locked={locked}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}
          {thirds.length > 0 && !locked && (
            <p className="text-xs text-neutral-400 px-1 pt-2">
              Drag to reorder best → worst. The top 8 advance.
            </p>
          )}
        </div>
      </div>

      {/* Sticky save bar */}
      {!locked && (
        <div className="fixed bottom-0 inset-x-0 bg-white/90 backdrop-blur border-t border-neutral-200">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
            <span className="text-sm text-neutral-500">
              {rankedGroups}/12 groups ranked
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
              {status === "saving"
                ? "Saving…"
                : rankedGroups === 12
                  ? "Save & build bracket →"
                  : "Save rankings"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SortableThird({
  id,
  index,
  team,
  locked,
}: {
  id: string;
  index: number;
  team?: { name: string; flag: string };
  locked: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id, disabled: locked });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  const advancing = index < 8;
  return (
    <li
      ref={setNodeRef}
      style={style}
      className={isDragging ? "relative z-10 opacity-70" : ""}
    >
      <div
        {...attributes}
        {...listeners}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg border bg-neutral-50 text-sm touch-none select-none ${
          locked
            ? "border-neutral-200"
            : "border-neutral-200 cursor-grab active:cursor-grabbing hover:border-neutral-300"
        }`}
      >
        <span
          className={`flex-none w-6 h-6 rounded-full grid place-items-center text-xs font-semibold ${
            advancing ? "bg-neutral-900 text-white" : "bg-neutral-200 text-neutral-500"
          }`}
        >
          {index + 1}
        </span>
        <span className="flex-1">
          {team?.flag} {team?.name ?? id}
        </span>
        {advancing ? (
          <span className="text-[11px] text-emerald-600 font-medium">→ R32</span>
        ) : (
          <span className="text-[11px] text-neutral-400">out</span>
        )}
        {!locked && (
          <span className="text-neutral-300 leading-none" aria-hidden>
            ⠿
          </span>
        )}
      </div>
    </li>
  );
}
