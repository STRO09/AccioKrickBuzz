"use client";

import { useState } from "react";
import { TeamCrest } from "@/components/cricket/TeamCrest";
import { cn } from "@/lib/utils";

const FORMATS = ["T20I", "ODI", "TEST"];
const CATEGORIES = [
  { id: "teams", label: "Teams" },
  { id: "batters", label: "Batters" },
  { id: "bowlers", label: "Bowlers" },
];

export function RankingsClient({ initialRankings = {}, source = "fixture" }) {
  const [format, setFormat] = useState("T20I");
  const [category, setCategory] = useState("teams");

  const rows = initialRankings?.[format]?.[category] || [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            International Cricket Rankings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Official format standings across Teams, Batters, and Bowlers.
          </p>
        </div>

        {source === "fixture" && (
          <span className="w-fit rounded-md border border-border bg-surface/60 px-2.5 py-1 text-xs text-foreground">
            Isolated placeholder fixtures (Rankings API pending)
          </span>
        )}
      </div>

      {/* Format & Category Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Cricket format"
          className="inline-flex w-fit rounded-md border border-border bg-surface/40 p-1"
        >
          {FORMATS.map((f) => {
            const active = format === f;
            return (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFormat(f)}
                className={cn(
                  "rounded-sm px-4 py-1.5 font-mono text-xs font-semibold transition-colors sm:text-sm",
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {f}
              </button>
            );
          })}
        </div>

        <div
          role="tablist"
          aria-label="Ranking category"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto"
        >
          {CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(c.id)}
                className={cn(
                  "h-9 shrink-0 rounded-md border px-3.5 text-xs font-medium transition-colors sm:text-sm",
                  active
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-background text-foreground hover:bg-surface/60",
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rankings Table */}
      <section className="overflow-hidden rounded-xl border border-border bg-background shadow-sm">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-base font-semibold text-foreground">
            {format} {CATEGORIES.find((c) => c.id === category)?.label} Standings
          </h2>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface/40 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="w-16 px-4 py-3 font-medium">Pos</th>
                <th className="px-4 py-3 font-medium">
                  {category === "teams" ? "Team" : "Player"}
                </th>
                {category === "teams" ? (
                  <>
                    <th className="px-4 py-3 text-right font-medium">Matches</th>
                    <th className="px-4 py-3 text-right font-medium">Points</th>
                  </>
                ) : (
                  <th className="px-4 py-3 font-medium">Team</th>
                )}
                <th className="px-4 py-3 text-right font-medium">Rating</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={`${row.rank}-${row.team}-${row.player || ""}`}
                  className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-surface/35"
                >
                  <td className="px-4 py-3 font-mono font-bold tabular-nums text-foreground">
                    {row.rank}
                  </td>
                  <td className="px-4 py-3">
                    {category === "teams" ? (
                      <div className="flex items-center gap-2.5">
                        <TeamCrest shortName={row.shortName} size="sm" />
                        <span className="font-semibold text-foreground">
                          {row.team}
                        </span>
                      </div>
                    ) : (
                      <span className="font-semibold text-foreground">
                        {row.player}
                      </span>
                    )}
                  </td>
                  {category === "teams" ? (
                    <>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-muted-foreground">
                        {row.matches}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-muted-foreground">
                        {row.points}
                      </td>
                    </>
                  ) : (
                    <td className="px-4 py-3">
                      <TeamCrest shortName={row.team} size="sm" />
                    </td>
                  )}
                  <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-primary">
                    {row.rating}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
