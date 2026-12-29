"use client";

import { useRef } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/common/button";
import {
  buildDateWindow,
  formatDateParts,
  shiftISODate,
} from "@/lib/cricket/formatters";
import { cn } from "@/lib/utils";

export function DateNavigator({
  selectedDate,
  todayDate,
  onSelectDate,
  loading = false,
}) {
  const scrollerRef = useRef(null);
  const dates = buildDateWindow(selectedDate, 4);
  const isTodaySelected = selectedDate === todayDate;

  return (
    <section
      aria-label="Match date selector"
      className="min-w-0 overflow-hidden rounded-xl border border-border bg-background p-3 shadow-sm sm:p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Match Schedule</span>
          {loading && (
            <span className="text-xs font-normal text-muted-foreground">
              Updating...
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={isTodaySelected ? "secondary" : "primary"}
            size="sm"
            onClick={() => onSelectDate(todayDate)}
            disabled={isTodaySelected}
            className="h-8 px-3 text-xs font-semibold"
          >
            Today
          </Button>

          <label className="sr-only" htmlFor="match-date-picker">
            Pick a date
          </label>
          <input
            id="match-date-picker"
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) onSelectDate(e.target.value);
            }}
            className="h-8 rounded-md border border-border bg-background px-2 font-mono text-xs text-foreground outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => onSelectDate(shiftISODate(selectedDate, -1))}
          aria-label="Previous day"
          className="inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div
          ref={scrollerRef}
          role="listbox"
          aria-label="Dates"
          className="no-scrollbar flex min-w-0 flex-1 snap-x snap-mandatory items-center gap-2 overflow-x-auto py-0.5"
        >
          {dates.map((iso) => {
            const { weekday, dayNum, month, isToday } = formatDateParts(
              iso,
              todayDate,
            );
            const active = iso === selectedDate;
            return (
              <button
                key={iso}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectDate(iso)}
                className={cn(
                  "flex min-w-[68px] flex-1 snap-center flex-col items-center justify-center rounded-md border px-3 py-2 text-center transition-colors",
                  active
                    ? "border-primary bg-primary text-white shadow-sm"
                    : isToday
                      ? "border-primary/40 bg-surface/50 text-foreground hover:bg-surface"
                      : "border-border bg-background text-foreground hover:bg-surface/60",
                )}
              >
                <span
                  className={cn(
                    "text-[11px] font-medium uppercase tracking-wide",
                    active ? "text-white/90" : "text-muted-foreground",
                  )}
                >
                  {weekday}
                </span>
                <span className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                  {dayNum} {month}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onSelectDate(shiftISODate(selectedDate, 1))}
          aria-label="Next day"
          className="inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
