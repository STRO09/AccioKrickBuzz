"use client";

import { useState } from "react";
import { Bot, Lock, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/common/button";
import { cricketClientApi } from "@/api/client/cricketClientApi";
import {
  formatRunRate,
  legalBallsToOvers,
} from "@/lib/cricket/formatters";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

const QUICK_QUESTIONS = [
  "Who is the current top scorer?",
  "How many runs does the striker have?",
  "What is the current run rate?",
  "How many runs are needed to win?",
  "What happened in the previous over?",
];

/**
 * Computes a strictly factual answer from live match/ball state when the
 * backend /ask endpoint is not yet connected. Never invents stats.
 */
function buildFactualStateAnswer(question, match, balls) {
  const q = question.toLowerCase();
  const state = match?.state;
  const firstInnings = match?.firstInnings;
  const teamsMap = {
    [String(match?.teamA?._id)]: match?.teamA,
    [String(match?.teamB?._id)]: match?.teamB,
  };
  const findName = (id) => {
    for (const t of [match?.teamA, match?.teamB]) {
      const p = t?.players?.find((pl) => String(pl._id) === String(id));
      if (p) return p.name;
    }
    return "Unknown player";
  };

  if (!state && !firstInnings) {
    return "This match has not started yet, so live player and scoring figures are unavailable.";
  }

  const active = state || firstInnings;

  if (q.includes("top scorer")) {
    const allBatters = [
      ...(firstInnings?.batters || []),
      ...(state?.batters || []),
    ];
    if (!allBatters.length) return "No batting figures recorded yet.";
    const top = [...allBatters].sort((a, b) => (b.runs ?? 0) - (a.runs ?? 0))[0];
    return `Current top scorer: ${findName(top.id)} with ${top.runs} runs off ${top.balls} balls.`;
  }

  if (q.includes("striker")) {
    if (!active.striker) return "No striker is currently set.";
    const line = active.batters?.find(
      (b) => String(b.id) === String(active.striker),
    );
    return `${findName(active.striker)} is on strike with ${line?.runs ?? 0} runs off ${line?.balls ?? 0} balls.`;
  }

  if (q.includes("run rate")) {
    const crr = formatRunRate(active.runs, active.legalBalls);
    return `Current run rate is ${crr} (${active.runs}/${active.wickets} in ${legalBallsToOvers(active.legalBalls)} overs).`;
  }

  if (q.includes("needed") || q.includes("win") || q.includes("target")) {
    if (active.target == null) {
      return `First innings is in progress (${active.runs}/${active.wickets}); target has not been set yet.`;
    }
    const needed = Math.max(0, active.target - active.runs);
    const ballsLeft = Math.max(0, 120 - (active.legalBalls || 0));
    const battingName = teamsMap[String(active.battingTeam)]?.name || "Batting team";
    return `${battingName} need ${needed} runs from ${ballsLeft} balls to reach ${active.target}.`;
  }

  if (q.includes("previous over") || q.includes("last over")) {
    const currentOver = Math.floor((active.legalBalls || 0) / 6) + 1;
    const prevOver = Math.max(1, currentOver - 1);
    const overBalls = balls.filter(
      (b) => b.innings === active.innings && b.over === prevOver,
    );
    if (!overBalls.length) {
      return `Ball-by-ball records for Over ${prevOver} are not in the current buffer yet.`;
    }
    const totalRuns = overBalls.reduce(
      (sum, b) => sum + (b.runsBat ?? 0) + (b.extraRuns ?? 0),
      0,
    );
    const wickets = overBalls.filter((b) => Boolean(b.wicket)).length;
    return `In Over ${prevOver}, ${totalRuns} run(s) were scored with ${wickets} wicket(s) across ${overBalls.length} recorded deliveries.`;
  }

  const battingTeam = teamsMap[String(active.battingTeam)]?.shortName || "BAT";
  return `${battingTeam} are ${active.runs}/${active.wickets} after ${legalBallsToOvers(active.legalBalls)} overs (CRR ${formatRunRate(active.runs, active.legalBalls)}).`;
}

export function AskMatchWidget({ match, balls = [] }) {
  const { isAuthenticated, requireAuth } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const matchTitle = `${match?.teamA?.shortName || "Team A"} vs ${match?.teamB?.shortName || "Team B"}`;

  const handleToggleOpen = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const allowed = requireAuth({
      reason: "Sign in to use Ask the Match AI assistant for instant match intelligence.",
      matchContext: matchTitle,
      onAuthenticated: () => setOpen(true),
    });
    if (allowed) setOpen(true);
  };

  const askQuestion = (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    requireAuth({
      reason: "Sign in to ask questions in Ask the Match.",
      matchContext: matchTitle,
      onAuthenticated: () => {
        void runAsk(trimmed);
      },
    });
  };

  const runAsk = async (trimmed) => {
    setError("");
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: trimmed },
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await cricketClientApi.askMatch(match._id, trimmed);
      if (res.error && res.source !== "unavailable") {
        setError(res.error);
        return;
      }

      const answer =
        res.answer ?? buildFactualStateAnswer(trimmed, match, balls);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: answer,
          note:
            res.source === "unavailable"
              ? "Computed from live match state (AI endpoint offline)"
              : null,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 pb-[env(safe-area-inset-bottom)] pr-[env(safe-area-inset-right)]">
      {open && (
        <section
          aria-label="Ask the Match AI chat"
          className="mb-3 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-xl border border-primary/40 bg-background shadow-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-primary px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold">Ask the Match</h2>
                <p className="text-[11px] text-white/85">{matchTitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Ask the Match"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/90 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="max-h-72 min-h-[180px] space-y-2.5 overflow-y-auto p-3">
            {messages.length === 0 ? (
              <div className="space-y-2.5">
                <p className="text-xs text-muted-foreground">
                  Ask about live batters, run rates, target math, or recent overs:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => askQuestion(q)}
                      className="rounded-md border border-border bg-surface/50 px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:border-primary/50 hover:bg-surface"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "rounded-lg px-3 py-2 text-xs leading-relaxed",
                    m.role === "user"
                      ? "ml-8 bg-primary text-white"
                      : "mr-4 border border-primary/25 bg-surface/50 text-foreground",
                  )}
                >
                  {m.role === "assistant" && (
                    <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-primary">
                      <Bot className="h-3 w-3" aria-hidden="true" />
                      <span>Match Assistant</span>
                    </div>
                  )}
                  <p className="text-sm">{m.text}</p>
                  {m.note && (
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {m.note}
                    </p>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="mr-8 rounded-lg border border-border bg-surface/40 px-3 py-2 text-xs text-muted-foreground">
                Analyzing live match state...
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askQuestion(input);
            }}
            className="flex items-center gap-2 border-t border-border p-2.5"
          >
            <label htmlFor="ask-match-input" className="sr-only">
              Ask a question about the match
            </label>
            <input
              id="ask-match-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about score, striker, RRR..."
              className="h-9 min-w-0 flex-1 rounded-md border border-border bg-background px-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            />
            <Button
              type="submit"
              size="sm"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className="h-9 shrink-0 px-3"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </form>
        </section>
      )}

      {/* Floating Launcher Bubble */}
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-expanded={open}
        aria-label="Ask the Match AI chat"
        className="ml-auto flex h-12 items-center gap-2 rounded-full border border-primary bg-primary px-4 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.02] hover:bg-primary/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>Ask AI</span>
        {!isAuthenticated && (
          <Lock className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
