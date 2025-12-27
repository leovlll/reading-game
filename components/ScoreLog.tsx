"use client";

import * as React from "react";
import { useAppData } from "@/lib/appDataContext";
import { cn } from "@/lib/cn";

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  } catch {
    return iso;
  }
}

export function ScoreLog() {
  const { data } = useAppData();
  const log = [...data.game.scoreLog].reverse();
  const [isExpanded, setIsExpanded] = React.useState(false);

  return (
    <section className="rounded-2xl border border-zinc-200 bg-zinc-50/50 p-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between text-left"
      >
        <h3 className="text-sm font-semibold text-zinc-600">計分紀錄</h3>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span>{data.game.scoreLog.length} 筆</span>
          <span className="text-zinc-400">{isExpanded ? "▼" : "▶"}</span>
        </div>
      </button>

      {isExpanded && (
        <div className="mt-3 max-h-[300px] overflow-auto rounded-lg border border-zinc-200 bg-white">
          {log.length === 0 ? (
            <div className="p-4 text-center text-sm text-zinc-400">（暫時未有紀錄）</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-zinc-50">
                <tr className="border-b border-zinc-200">
                  <th className="px-2 py-1.5 font-semibold text-zinc-600">時間</th>
                  <th className="px-2 py-1.5 font-semibold text-zinc-600">隊伍</th>
                  <th className="px-2 py-1.5 font-semibold text-zinc-600">動作</th>
                  <th className="px-2 py-1.5 font-semibold text-zinc-600">分數</th>
                  <th className="px-2 py-1.5 font-semibold text-zinc-600">備註</th>
                </tr>
              </thead>
              <tbody>
                {log.map((e) => (
                  <tr key={e.id} className="border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50">
                    <td className="px-2 py-1.5 font-mono text-zinc-500">{formatTime(e.ts)}</td>
                    <td className="px-2 py-1.5 font-medium text-zinc-700">{e.teamNameSnapshot}</td>
                    <td className="px-2 py-1.5 text-zinc-600">{e.kind}</td>
                    <td
                      className={cn(
                        "px-2 py-1.5 font-bold tabular-nums",
                        e.delta > 0 ? "text-emerald-600" : "text-red-600",
                      )}
                    >
                      {e.delta > 0 ? `+${e.delta}` : `${e.delta}`}
                    </td>
                    <td className="px-2 py-1.5 text-zinc-500">{e.note ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}


