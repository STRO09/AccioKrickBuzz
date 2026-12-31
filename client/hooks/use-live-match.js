"use client";

import { useEffect, useState } from "react";
import { useSocket } from "@/hooks/use-socket";
import { MATCH_EVENTS } from "@/lib/socket/socket-events";
import { formatRunRate } from "@/lib/cricket/formatters";

const PLAYBACK_MS = 300;
const BOWLER_WICKETS = new Set(["bowled", "caught", "lbw", "stumped"]);

// Immutably update one player's line, creating it if missing.
function upsert(list, id, blank, change = () => ({})) {
  const index = list.findIndex((item) => String(item.id) === String(id));
  const current = index >= 0 ? list[index] : { id, ...blank };
  const next = [...list];
  next[index >= 0 ? index : next.length] = { ...current, ...change(current) };
  return next;
}

const BATTER = { runs: 0, balls: 0, fours: 0, sixes: 0, out: false };
const BOWLER = { legalBalls: 0, runs: 0, wickets: 0 };

/** Match snapshot + one delivery = next snapshot. */
export function applyBall(match, ball) {
  if (!match) return match;

  // An upcoming match has no state yet; the first ball creates it.
  let state = match.state ?? {};
  if (ball.innings !== state.innings || ball.gameNo !== match.gameNo) {
    // teamA always bats first.
    const [batting, bowling] =
      ball.innings === 1 ? [match.teamA, match.teamB] : [match.teamB, match.teamA];
    state = {
      ...state,
      innings: ball.innings,
      battingTeam: batting?._id ?? batting,
      bowlingTeam: bowling?._id ?? bowling,
      batters: [],
      bowlers: [],
      deliveriesInOver: 0,
    };
  }

  const { score, wicket, extraType } = ball;
  const runsBat = ball.runsBat ?? 0;
  const isLegal = !extraType;
  const overEnded = isLegal && score.legalBalls % 6 === 0;
  const inningsEnded =
    score.wickets >= 10 ||
    score.legalBalls >= 120 ||
    (score.target != null && score.runs >= score.target);

  let batters = upsert(state.batters ?? [], ball.striker.id, BATTER, (b) => ({
    runs: b.runs + runsBat,
    balls: b.balls + (extraType === "wide" ? 0 : 1),
    fours: (b.fours ?? 0) + (runsBat === 4 ? 1 : 0),
    sixes: (b.sixes ?? 0) + (runsBat === 6 ? 1 : 0),
  }));
  batters = upsert(batters, ball.nonStriker.id, BATTER);
  if (wicket) {
    batters = upsert(batters, wicket.playerOut.id, BATTER, () => ({ out: true, dismissal: wicket.type }));
  }

  const bowlers = upsert(state.bowlers ?? [], ball.bowler.id, BOWLER, (b) => ({
    legalBalls: b.legalBalls + (isLegal ? 1 : 0),
    runs: b.runs + runsBat + (ball.extraRuns ?? 0),
    wickets: b.wickets + (wicket && BOWLER_WICKETS.has(wicket.type) ? 1 : 0),
  }));

  // Strike for the next ball. A new batter is unknown until they appear.
  let ends = [ball.striker.id, ball.nonStriker.id];
  if (runsBat % 2 === 1) ends.reverse();
  if (wicket) ends = ends.map((id) => (String(id) === String(wicket.playerOut.id) ? null : id));
  if (overEnded) ends.reverse();

  return {
    ...match,
    gameNo: ball.gameNo,
    lastSeq: ball.seq,
    status: match.status === "upcoming" ? "live" : match.status,
    state: {
      ...state,
      runs: score.runs,
      wickets: score.wickets,
      legalBalls: score.legalBalls,
      target: score.target ?? null,
      striker: ends[0],
      nonStriker: ends[1],
      bowler: overEnded ? null : ball.bowler.id,
      batters,
      bowlers,
      // Includes wides and no-balls.
      deliveriesInOver: overEnded || inningsEnded ? 0 : (state.deliveriesInOver ?? 0) + 1,
    },
  };
}

/** Must be used inside a SocketProvider. `cursor` is a ref holding the last seq. */
export function useLiveMatch({ initialMatch, initialBalls = [], cursor }) {
  const { connected, onEvent } = useSocket();
  const [match, setMatch] = useState(initialMatch);
  const [balls, setBalls] = useState(() => [...initialBalls].sort((a, b) => a.seq - b.seq));
  const [hasConnected, setHasConnected] = useState(false);
  const [isReplaying, setIsReplaying] = useState(false);

  useEffect(() => {
    let connectedBefore = false;
    let catchingUp = false;
    let timer = null;
    const queue = [];

    function show(ball) {
      setBalls((previous) => [...previous, ball]);
      setMatch((previous) => applyBall(previous, ball));
    }

    // Missed balls are played back one by one.
    function play() {
      const ball = queue.shift();
      if (!ball) {
        setIsReplaying(false);
        return (timer = null);
      }
      show(ball);
      timer = setTimeout(play, queue.length ? PLAYBACK_MS : 0);
    }

    const offConnect = onEvent("connect", () => {
      catchingUp = connectedBefore;
      connectedBefore = true;
      setHasConnected(true);
    });

    const offBall = onEvent(MATCH_EVENTS.BALL, (ball) => {
      if (ball.seq <= cursor.current) return;
      cursor.current = ball.seq;
      if (!catchingUp) return show(ball);
      queue.push(ball);
      if (!timer) {
        setIsReplaying(true);
        play();
      }
    });

    const offUpdate = onEvent(MATCH_EVENTS.UPDATE, ({ status, paused, result }) => {
      // The server sends UPDATE after its reconnect replay, so the catch-up
      // window is unambiguously closed (even when no balls were missed).
      catchingUp = false;
      setMatch((previous) => previous && { ...previous, status, paused, result });
    });


    return () => {
      offConnect();
      offBall();
      offUpdate();
      clearTimeout(timer);
    };
  }, [onEvent, cursor]);

  const { state, status } = match ?? {};

  let connectionStatus = hasConnected ? "reconnecting" : "connecting";
  if (connected) connectionStatus = "live";
  if (status !== "live") connectionStatus = "idle";

  return {
    match,
    balls,
    latestBall: balls.at(-1) ?? null,
    currentRunRate: state ? formatRunRate(state.runs, state.legalBalls) : "0.00",
    connectionStatus,
    isReplaying,
    syncError: null, // kept so existing UI still works; the socket replays by itself
    lastSeq: balls.at(-1)?.seq ?? match?.lastSeq ?? 0,
  };
}