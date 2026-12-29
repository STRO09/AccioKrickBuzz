"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { FormField, FormLabel, FormMessage } from "@/components/common/form";
import { Button } from "@/components/common/button";
import { useAuth } from "@/providers/auth-provider";

const passwordRules = [
  { label: "8+ characters", test: (value) => value.length >= 8 },
  { label: "Alphabets", test: (value) => /[A-Za-z]/.test(value) },
  { label: "Numbers", test: (value) => /\d/.test(value) },
  { label: "Special characters", test: (value) => /[^A-Za-z0-9]/.test(value) },
];

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const passwordValid = passwordRules.every((rule) => rule.test(password));
  const passwordsMatch =
    password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;
  const canSubmit = name.trim().length > 0 && email.trim().length > 0 && passwordValid && passwordsMatch;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await register({ name, email, password });
      if (res.error) {
        setError(res.error);
        return;
      }
      router.push("/");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-8">
      <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-sm">
        <div className="mb-6 text-center">
          <Link href="/" className="text-xs font-semibold uppercase tracking-wide text-primary hover:underline">
            ← Back to Krikbuzz Live
          </Link>
          <h1 className="mt-3 text-2xl font-semibold text-foreground">Create an account</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Join Krikbuzz Live to compete on over predictions and match chat.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <FormField>
            <FormLabel htmlFor="name">Display name</FormLabel>
            <input
              id="name"
              name="name"
              type="text"
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. CricketFan"
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            />
          </FormField>

          <FormField>
            <FormLabel htmlFor="email">Email</FormLabel>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            />
          </FormField>

          <FormField>
            <FormLabel htmlFor="password">Password</FormLabel>
            <input
              id="password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            />

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {passwordRules.map((rule) => {
                const valid = rule.test(password);
                return (
                  <div
                    key={rule.label}
                    className={`flex items-center gap-1 text-xs transition-colors ${
                      valid ? "text-success" : "text-muted-foreground"
                    }`}
                  >
                    {valid ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    <span>{rule.label}</span>
                  </div>
                );
              })}
            </div>
          </FormField>

          <FormField>
            <FormLabel htmlFor="confirmPassword">Confirm password</FormLabel>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            />

            {confirmPassword.length > 0 && (
              <p
                className={`text-xs transition-colors ${
                  passwordsMatch ? "text-success" : "text-destructive"
                }`}
              >
                {passwordsMatch ? "Passwords match" : "Passwords do not match"}
              </p>
            )}
          </FormField>

          <FormMessage>{error}</FormMessage>

          <Button type="submit" className="w-full" disabled={!canSubmit || submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
