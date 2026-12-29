"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SocketProvider } from "@/providers/socket-provider";
import { MatchContent } from "./MatchContent";

/** Owns the socket connection for one match. */
function MatchSession(props) {
  const { initialMatch, initialBalls = [] } = props;
  const matchId = initialMatch._id;

  // Last seq received. Read on every (re)connect, so nothing is missed.
  const cursor = useRef(
    Math.max(
      initialMatch.lastSeq ?? 0,
      ...initialBalls.map((ball) => ball.seq ?? 0),
    ),
  );
  const options = useMemo(
    () => ({ query: () => ({ matchId, since: cursor.current }) }),
    [matchId],
  );

  return (
    <SocketProvider options={options}>
      <MatchContent {...props} cursor={cursor} />
    </SocketProvider>
  );
}

export function MatchCentreClient(props) {
  if (!props.initialMatch) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <h1 className="text-xl font-bold text-foreground">Match not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The requested match ID could not be located.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Matches
        </Link>
      </div>
    );
  }

  // The key gives each match a fresh socket and cursor.
  return <MatchSession key={props.initialMatch._id} {...props} />;
}
