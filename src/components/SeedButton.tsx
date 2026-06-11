"use client";

import { useState } from "react";
import { seedAction } from "@/app/actions";

export function SeedButton() {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [msg, setMsg] = useState("");

  async function run() {
    setStatus("loading");
    try {
      const res = await seedAction();
      setMsg(`Loaded ${res.teams} teams and ${res.matches} matches.`);
      setStatus("done");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed.");
      setStatus("error");
    }
  }

  return (
    <div className="space-y-2">
      <button
        onClick={run}
        disabled={status === "loading"}
        className="px-5 py-2 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800 disabled:opacity-60"
      >
        {status === "loading" ? "Loading…" : "Load teams & fixtures"}
      </button>
      {msg && (
        <p
          className={`text-sm ${
            status === "error" ? "text-red-600" : "text-emerald-700"
          }`}
        >
          {msg}
        </p>
      )}
      {status === "done" && (
        <p className="text-sm text-slate-500">Reload this page to enter results.</p>
      )}
    </div>
  );
}
