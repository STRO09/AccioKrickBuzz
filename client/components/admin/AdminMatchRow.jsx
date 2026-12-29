// src/components/admin/AdminMatchRow.jsx
import Link from "next/link";

import { Button } from "@/components/common/button";

/** Actions that make sense for the match's current state. */
function actionsFor({ status, paused }) {
  if (status === "completed") return ["reset"];
  if (status === "upcoming") return ["start", "reset"];
  return paused ? ["start", "step", "reset"] : ["pause", "reset"];
}

const LABELS = {
  start: "Start",
  pause: "Pause",
  step: "Bowl one ball",
  reset: "Reset",
};

export function AdminMatchRow({ match, busy, onAction }) {
  const { _id, teamA, teamB, status, paused, state, result } = match;

  const score = state
    ? `Innings ${state.innings}: ${state.runs}/${state.wickets} (${Math.floor(state.legalBalls / 6)}.${state.legalBalls % 6})`
    : "Not started";

  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <Link
          href={`/matches/${_id}`}
          className="font-semibold hover:underline"
        >
          {teamA?.shortName} vs {teamB?.shortName}
        </Link>
        <p className="text-xs text-muted-foreground">
          {_id} · {status === "live" && paused ? "paused" : status}
        </p>
        <p className="mt-1 text-sm tabular-nums">
          {status === "completed" ? result : score}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {actionsFor(match).map((action) => (
          <Button
            key={action}
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => onAction(_id, action)}
          >
            {LABELS[action]}
          </Button>
        ))}
      </div>
    </li>
  );
}
