"use client";

import { useState } from "react";
import { Lock, UserCheck } from "lucide-react";
import { Modal } from "@/components/common/modal";
import { Button } from "@/components/common/button";
import { FormField, FormLabel, FormMessage } from "@/components/common/form";
import { useAuth } from "@/providers/auth-provider";

export function AuthModal({
  open,
  initialMode = "login",
  reason,
  matchContext,
  onClose,
}) {
  const { login, register, loginDemoFan } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [backendOffline, setBackendOffline] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBackendOffline(false);
    setSubmitting(true);

    try {
      const result =
        mode === "login"
          ? await login({ email, password })
          : await register({ name, email, password });

      if (result.error) {
        setError(result.error);
        if (result.status === 0 || result.status === 404) {
          setBackendOffline(true);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      showCrossButton
      showCloseButton={false}
      size="sm"
      title={mode === "login" ? "Sign in to continue" : "Create your fan account"}
      description={
        reason ||
        "Browsing live scores and commentary is open to everyone. Sign in to participate in predictions, fan chat, and Ask the Match."
      }
    >
      <div className="space-y-4">
        {matchContext && (
          <div className="flex items-center gap-2 rounded-md border border-border bg-surface/50 px-3 py-2 text-xs text-foreground">
            <Lock className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              Returning directly to <strong>{matchContext}</strong> after sign in.
            </span>
          </div>
        )}

        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 rounded-md border border-border bg-surface/40 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`rounded-sm py-1.5 text-sm font-medium transition-colors ${
              mode === "login"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`rounded-sm py-1.5 text-sm font-medium transition-colors ${
              mode === "register"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Sign up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "register" && (
            <FormField>
              <FormLabel htmlFor="auth-modal-name">Display name</FormLabel>
              <input
                id="auth-modal-name"
                type="text"
                required
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. ViratFan18"
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>
          )}

          <FormField>
            <FormLabel htmlFor="auth-modal-email">Email</FormLabel>
            <input
              id="auth-modal-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            />
          </FormField>

          <FormField>
            <FormLabel htmlFor="auth-modal-password">Password</FormLabel>
            <input
              id="auth-modal-password"
              type="password"
              required
              minLength={mode === "register" ? 8 : 1}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            />
          </FormField>

          <FormMessage>{error}</FormMessage>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting
              ? "Authenticating..."
              : mode === "login"
                ? "Sign in & continue"
                : "Create account & continue"}
          </Button>
        </form>

        {(backendOffline || !process.env.NEXT_PUBLIC_API_URL) && (
          <div className="border-t border-border pt-3">
            <p className="mb-2 text-xs text-muted-foreground">
              Auth API unavailable in this environment. Preview gated fan features locally:
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => loginDemoFan(name || email.split("@")[0] || "Demo Fan")}
            >
              <UserCheck className="h-4 w-4" />
              Continue as Local Preview Fan
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
