"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Lock,
  MessageSquare,
  Send,
} from "lucide-react";
import { Button } from "@/components/common/button";
import { cricketClientApi } from "@/api/client/cricketClientApi";
import { formatChatTimestamp } from "@/lib/cricket/formatters";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

export function FanChatPanel({
  match,
  initialMessages = [],
  isAvailable = true,
  collapsible = true,
  hideHeader = false,
  className,
}) {
  const { user, isAuthenticated, requireAuth } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(initialMessages.length === 0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    let active = true;
    cricketClientApi
      .getChatMessages(match._id)
      .then((res) => {
        if (active && res.messages) {
          setMessages(res.messages);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [match._id]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages.length, collapsed]);

  const sendMessage = async (textToSend, activeUser) => {
    const trimmed = textToSend.trim();
    if (!trimmed || !isAvailable) return;
    setError("");
    setSending(true);
    try {
      const res = await cricketClientApi.sendChatMessage(
        match._id,
        trimmed,
        activeUser || user,
      );
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.message) {
        setMessages((prev) => [...prev, res.message]);
        setDraft("");
      }
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !isAvailable) return;

    const matchTitle = `${match?.teamA?.shortName || "Team A"} vs ${match?.teamB?.shortName || "Team B"}`;
    requireAuth({
      reason: "Sign in to join the live Fan Chat and post your reaction.",
      matchContext: matchTitle,
      onAuthenticated: (loggedInUser) => {
        void sendMessage(trimmed, loggedInUser);
      },
    });
  };

  return (
    <section
      aria-label="Fan chat"
      className={cn(
        "flex flex-col rounded-xl border border-border bg-background shadow-sm",
        className,
      )}
    >
      {!hideHeader && (
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <MessageSquare
              className="h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-foreground">
                Fan Chat
              </h2>
              <p className="text-xs text-muted-foreground">
                {isAvailable
                  ? `${messages.length} ${messages.length === 1 ? "message" : "messages"}`
                  : "Currently unavailable"}
              </p>
            </div>
          </div>

          {collapsible && (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Expand fan chat" : "Minimize fan chat"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              {collapsed ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      )}

      {!collapsed && (
        <div className="flex flex-1 flex-col p-4">
          {!isAvailable ? (
            // Chat failed to initialize.
            <div className="flex h-72 flex-col items-center justify-center rounded-lg border border-dashed border-border p-4 text-center">
              <MessageSquare className="mb-2 h-6 w-6 text-muted-foreground" />

              <p className="text-sm font-medium text-foreground">
                Chat unavailable
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Fan Chat couldn't be loaded. Please try again later.
              </p>
            </div>
          ) : (
            <>
              {/* Message Feed */}
              <div
                ref={listRef}
                className="mb-3 h-72 space-y-2.5 overflow-y-auto pr-1"
              >
                {messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-border p-4 text-center">
                    <p className="text-sm font-medium text-foreground">
                      No messages yet
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Start the match discussion — share your call on the chase.
                    </p>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <div
                      key={msg.id || msg._id || idx}
                      className="rounded-lg border border-border/80 bg-surface/30 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          {msg.name}
                        </span>

                        <span
                          className="font-mono text-[10px] text-muted-foreground"
                          suppressHydrationWarning
                        >
                          {formatChatTimestamp(msg.createdAt)}
                        </span>
                      </div>

                      <p className="mt-1 break-words text-sm leading-snug text-foreground">
                        {msg.text}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {error && (
                <p role="alert" className="mb-2 text-xs text-destructive">
                  {error}
                </p>
              )}

              {/* Composer */}
              <form onSubmit={handleSubmit} className="space-y-2">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`fan-chat-input-${match._id}`}
                    className="sr-only"
                  >
                    Message fan chat
                  </label>

                  <input
                    id={`fan-chat-input-${match._id}`}
                    type="text"
                    maxLength={280}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={
                      isAuthenticated
                        ? "Say something about this over..."
                        : "Type a message (sign in to send)..."
                    }
                    className="h-10 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
                  />

                  <Button
                    type="submit"
                    size="md"
                    disabled={sending || !draft.trim()}
                    aria-label="Send chat message"
                    className="h-10 shrink-0 px-3"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>

                {!isAuthenticated && (
                  <button
                    type="button"
                    onClick={() =>
                      requireAuth({
                        reason: "Sign in to chat with other fans in real time.",
                        matchContext: `${match?.teamA?.shortName} vs ${match?.teamB?.shortName}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    <span>Sign in to join Fan Chat</span>
                  </button>
                )}
              </form>
            </>
          )}
        </div>
      )}
    </section>
  );
}
