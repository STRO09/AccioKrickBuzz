"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Radio, ShieldCheck, User } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Button } from "@/components/common/button";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Matches", match: (p) => p === "/" || (p.startsWith("/matches") && p !== "/matches/demo") },
  { href: "/series", label: "Series", match: (p) => p.startsWith("/series") },
  { href: "/news", label: "News", match: (p) => p.startsWith("/news") },
  { href: "/rankings", label: "Rankings", match: (p) => p.startsWith("/rankings") },
  { href: "/matches/demo", label: "Live Demo", isDemo: true, match: (p) => p === "/matches/demo" },
];

export function AppShell({ children, footerNote }) {
  const pathname = usePathname();
  const { user, hydrated, openAuthModal, logout } = useAuth();
  const isAdmin = hydrated && user?.role === "admin";
  const isAdminActive = pathname.startsWith("/admin");

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M8.5 4.8c2.2 4.3 2.2 10.1 0 14.4" />
                  <path d="M15.5 4.8c-2.2 4.3-2.2 10.1 0 14.4" />
                </svg>
              </span>
              <span className="text-base font-bold tracking-tight sm:text-lg">
                Krikbuzz <span className="text-primary">Live</span>
              </span>
            </Link>

            <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
              {NAV_ITEMS.map((item) => {
                const active = item.match(pathname);
                if (item.isDemo) {
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "ml-2 inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors",
                        active
                          ? "border-destructive bg-destructive text-white"
                          : "border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/15",
                      )}
                    >
                      <span className="relative flex h-2 w-2" aria-hidden="true">
                        <span
                          className={cn(
                            "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
                            active ? "bg-white" : "bg-destructive",
                          )}
                        />
                        <span
                          className={cn(
                            "relative inline-flex h-2 w-2 rounded-full",
                            active ? "bg-white" : "bg-destructive",
                          )}
                        />
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex h-9 items-center rounded-md px-3 text-sm font-medium transition-colors",
                      active
                        ? "bg-surface text-foreground"
                        : "text-muted-foreground hover:bg-surface/60 hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {isAdmin && (
                <Link
                  href="/admin"
                  aria-current={isAdminActive ? "page" : undefined}
                  className={cn(
                    "ml-1 inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-colors",
                    isAdminActive
                      ? "border-primary bg-primary text-white"
                      : "border-primary/30 bg-primary/10 text-primary hover:bg-primary/15",
                  )}
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Admin</span>
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {hydrated && user ? (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface/60 px-2.5 text-xs font-medium text-foreground sm:text-sm">
                  <User className="h-3.5 w-3.5 text-primary" />
                  <span className="max-w-[96px] truncate sm:max-w-[140px]">
                    {user.name || user.email}
                  </span>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  aria-label="Sign out"
                  className="h-9 px-2.5 text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign out</span>
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={() => openAuthModal({ mode: "login" })}
                className="h-9"
              >
                Sign in
              </Button>
            )}
          </div>
        </div>

        {/* Mobile horizontally scrollable primary tab bar */}
        <nav
          aria-label="Mobile navigation"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-border/70 px-3 py-1.5 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            if (item.isDemo) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors",
                    active
                      ? "border-destructive bg-destructive text-white"
                      : "border-destructive/40 bg-destructive/10 text-destructive",
                  )}
                >
                  <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-[38px] shrink-0 items-center rounded-md px-3 text-xs font-medium transition-colors",
                  active
                    ? "bg-primary text-white"
                    : "bg-surface/40 text-foreground hover:bg-surface",
                )}
              >
                {item.label}
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              aria-current={isAdminActive ? "page" : undefined}
              className={cn(
                "inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors",
                isAdminActive
                  ? "border-primary bg-primary text-white"
                  : "border-primary/35 bg-primary/10 text-primary",
              )}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          )}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-12 border-t border-border bg-surface/25 py-6 text-xs text-muted-foreground">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>Krikbuzz Live — Public Cricket Match Centre</p>
          <p>{footerNote || "Live scores, commentary, and scorecards open to all fans."}</p>
        </div>
      </footer>
    </div>
  );
}
