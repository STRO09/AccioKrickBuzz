"use client";

import { useCallback, useState } from "react";
import { MotionConfig } from "motion/react";
import Link from "next/link";
import { ArrowLeft, Menu, MessageSquare, Trophy } from "lucide-react";
import { useLiveMatch } from "@/hooks/use-live-match";
import { useMatchChat } from "@/hooks/use-match-chat";
import { MatchScoreboard } from "./MatchScoreboard";
import { CurrentPlayStrip } from "./CurrentPlayStrip";
import { AiCommentaryBanner } from "./AiCommentaryBanner";
import { ScorecardPanel } from "./ScorecardPanel";
import { PredictionsPanel } from "./PredictionsPanel";
import { FanChatPanel } from "./FanChatPanel";
import { MobileEdgeDrawer } from "./MobileEdgeDrawer";
import { AskMatchWidget } from "./AskMatchWidget";
import { WinnerBanner } from "./WinnerBanner";

export function MatchContent({
  initialMatch,
  initialBalls,
  cursor,
  initialLeaderboard,
  initialChatMessages,
  isChatAvailable = false,
}) {
  const {
    match,
    balls,
    latestBall,
    connectionStatus,
    syncError,
    lastSeq,
    isReplaying,
  } = useLiveMatch({ initialMatch, initialBalls, cursor });

  const chat = useMatchChat(initialMatch._id, initialChatMessages);

  const [mobileLeftOpen, setMobileLeftOpen] = useState(false);
  const [mobileRightOpen, setMobileRightOpen] = useState(false);
  const [predictionsByOver, setPredictionsByOver] = useState({});

  const handlePredictionSaved = useCallback((overKey, entry) => {
    setPredictionsByOver((previous) => ({
      ...previous,
      [overKey]: entry,
    }));
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-4 pb-20 sm:px-6 lg:px-8 lg:py-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Matches</span>
        </Link>

        {syncError && (
          <span role="status" className="text-xs text-warning">
            {syncError}
          </span>
        )}
      </div>

      <WinnerBanner match={match} />
      {/* A. Scoreboard Hero */}
      <div className="relative">
        <MatchScoreboard
          match={match}
          latestBall={latestBall}
          connectionStatus={connectionStatus}
          lastSeq={lastSeq}
          isReplaying={isReplaying}
        />
      </div>

      {/* B. Current Players & Current Over */}
      <CurrentPlayStrip match={match} balls={balls} />

      {/* C. AI Ball Commentary */}
      <AiCommentaryBanner
        latestBall={latestBall}
        isLive={match.status === "live"}
      />

      {/* Desktop 3-Column: Predictions | Stats | Fan Chat */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-3">
          <PredictionsPanel
            match={match}
            initialLeaderboard={initialLeaderboard}
            predictionsByOver={predictionsByOver}
            onPredictionSaved={handlePredictionSaved}
            collapsible
          />
        </div>

        <div className="lg:col-span-6">
          <ScorecardPanel match={match} balls={balls} collapsible />
        </div>

        <div className="lg:col-span-3">
          <FanChatPanel
            match={match}
            messages={chat.messages}
            onSend={chat.send}
            isAvailable={isChatAvailable}
            collapsible
          />
        </div>
      </div>

      {/* Mobile Inline Detailed Scorecard */}
      <div className="lg:hidden">
        <ScorecardPanel match={match} balls={balls} collapsible />
      </div>

      {/* Mobile Floating Edge Controls */}
      <button
        type="button"
        onClick={() => setMobileLeftOpen(true)}
        aria-label="Open Predictions drawer"
        className="fixed bottom-4 left-0 z-30 mb-[env(safe-area-inset-bottom)] flex min-h-[48px] items-center gap-1.5 rounded-r-xl border border-l-0 border-border bg-background/95 px-3 py-2 text-xs font-semibold text-foreground shadow-lg backdrop-blur-sm transition-colors hover:bg-surface lg:hidden"
      >
        <Menu className="h-4 w-4 text-primary" aria-hidden="true" />
        <Trophy className="h-4 w-4 text-warning" aria-hidden="true" />
        <span>Predict</span>
      </button>

      <button
        type="button"
        onClick={() => setMobileRightOpen(true)}
        aria-label="Open Fan Chat drawer"
        className="fixed bottom-20 right-0 z-30 mb-[env(safe-area-inset-bottom)] flex min-h-[48px] items-center gap-1.5 rounded-l-xl border border-r-0 border-border bg-background/95 px-3 py-2 text-xs font-semibold text-foreground shadow-lg backdrop-blur-sm transition-colors hover:bg-surface lg:hidden"
      >
        <MessageSquare className="h-4 w-4 text-primary" aria-hidden="true" />
        <Menu className="h-4 w-4 text-foreground" aria-hidden="true" />
      </button>

      <MobileEdgeDrawer
        open={mobileLeftOpen}
        side="left"
        title="Over Predictions"
        onClose={() => setMobileLeftOpen(false)}
      >
        <PredictionsPanel
          match={match}
          initialLeaderboard={initialLeaderboard}
          predictionsByOver={predictionsByOver}
          onPredictionSaved={handlePredictionSaved}
          collapsible={false}
          hideHeader
          className="border-0 shadow-none"
        />
      </MobileEdgeDrawer>

      <MobileEdgeDrawer
        open={mobileRightOpen}
        side="right"
        title="Fan Chat"
        onClose={() => setMobileRightOpen(false)}
      >
        <FanChatPanel
          match={match}
          messages={chat.messages}
          onSend={chat.send}
          isAvailable={isChatAvailable}
          collapsible={false}
          hideHeader
          className="border-0 shadow-none"
        />
      </MobileEdgeDrawer>

      {/* Ask the Match AI Assistant */}
      <AskMatchWidget match={match} balls={balls} />
    </div>
    </MotionConfig>
  );
}
