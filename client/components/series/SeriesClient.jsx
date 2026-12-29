"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar, Globe2 } from "lucide-react";
import { TeamCrest } from "@/components/cricket/TeamCrest";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "all", label: "All Series" },
  { id: "ongoing", label: "Ongoing" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
];

export function SeriesClient({ initialSeries = [], source = "fixture" }) {
  const [status, setStatus] = useState("all");

  const filtered = useMemo(() => {
    if (status === "all") return initialSeries;
    return initialSeries.filter((s) => s.status === status);
  }, [initialSeries, status]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Cricket Series &amp; Tournaments
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ongoing, upcoming, and completed bilateral series and international tournaments.
          </p>
        </div>

        {source === "fixture" && (
          <span className="w-fit rounded-md border border-border bg-surface/60 px-2.5 py-1 text-xs text-foreground">
            Fixture preview (Series API pending)
          </span>
        )}
      </div>

      {/* Status Filter */}
      <div
        role="tablist"
        aria-label="Filter series by status"
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto"
      >
        {TABS.map((tab) => {
          const active = status === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatus(tab.id)}
              className={cn(
                "h-9 shrink-0 rounded-md border px-3.5 text-xs font-medium transition-colors sm:text-sm",
                active
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-background text-foreground hover:bg-surface/60",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Series List */}
      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-border bg-background p-5 shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-surface px-2 py-0.5 font-mono text-xs font-semibold text-foreground">
                    {item.format}
                  </span>
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 text-xs font-semibold uppercase tracking-wide",
                      item.status === "ongoing" &&
                        "bg-destructive/15 text-destructive",
                      item.status === "upcoming" && "bg-surface text-foreground",
                      item.status === "completed" &&
                        "bg-success/15 text-success",
                    )}
                  >
                    {item.status}
                  </span>
                </div>

                <span className="font-mono text-xs text-muted-foreground">
                  {item.totalMatches} matches
                </span>
              </div>

              <h2 className="mt-3 text-lg font-semibold text-foreground">
                {item.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {item.summary}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.dateRange}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Host: {item.host}</span>
                </span>
              </div>

              {/* Participating Teams */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {item.teams.map((code) => (
                  <TeamCrest key={code} shortName={code} size="sm" />
                ))}
              </div>
            </div>

            {/* Linked Fixtures */}
            {item.matches?.length > 0 && (
              <div className="mt-4 border-t border-border pt-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Key Fixtures
                </p>
                <ul className="space-y-1.5">
                  {item.matches.map((m) => (
                    <li key={m.id}>
                      <Link
                        href={`/matches/${m.id}`}
                        className="flex items-center justify-between rounded-md border border-border/80 bg-surface/30 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-surface/60"
                      >
                        <span className="truncate">{m.label}</span>
                        <span className="ml-2 inline-flex shrink-0 items-center gap-1 text-primary">
                          <span>{m.status.toUpperCase()}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
