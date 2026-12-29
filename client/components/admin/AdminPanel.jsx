"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, Trophy, UserCheck, Users } from "lucide-react";
import { adminClientApi } from "@/api/client/adminClientApi";
import { Button } from "@/components/common/button";
import { useAuth } from "@/providers/auth-provider";
import { MatchesAdminTab } from "./MatchesAdminTab";
import { TeamsAdminTab } from "./TeamsAdminTab";
import { PlayersAdminTab } from "./PlayersAdminTab";
import { cn } from "@/lib/utils";

const POLL_MS = 5000;

export function AdminPanel() {
  const { user, hydrated, openAuthModal } = useAuth();
  const isAdmin = user?.role === "admin";

  const [activeTab, setActiveTab] = useState("matches");
  const [playerTeamFilter, setPlayerTeamFilter] = useState("all");

  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAll = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [matchesRes, teamsRes, playersRes] = await Promise.all([
        adminClientApi.listMatches(),
        adminClientApi.listTeams(),
        adminClientApi.listPlayers(),
      ]);

      const firstError = matchesRes.error || teamsRes.error || playersRes.error;
      if (firstError) {
        setError(firstError);
      } else {
        setError("");
      }

      if (Array.isArray(matchesRes.data?.data?.matches)) {
        setMatches(matchesRes.data.data.matches);
      }
      if (Array.isArray(teamsRes.data?.data?.teams)) {
        setTeams(teamsRes.data.data.teams);
      }
      if (Array.isArray(playersRes.data?.data?.players)) {
        setPlayers(playersRes.data.data.players);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    Promise.all([
      adminClientApi.listMatches(),
      adminClientApi.listTeams(),
      adminClientApi.listPlayers(),
    ])
      .then(([matchesRes, teamsRes, playersRes]) => {
        if (!active) return;
        const firstError =
          matchesRes.error || teamsRes.error || playersRes.error;
        setError(firstError || "");
        if (Array.isArray(matchesRes.data?.data?.matches)) {
          setMatches(matchesRes.data.data.matches);
        }
        if (Array.isArray(teamsRes.data?.data?.teams)) {
          setTeams(teamsRes.data.data.teams);
        }
        if (Array.isArray(playersRes.data?.data?.players)) {
          setPlayers(playersRes.data.data.players);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  // Keep live simulator scores refreshed while viewing Matches tab.
  useEffect(() => {
    if (!isAdmin || activeTab !== "matches") return;
    let timer;
    let stopped = false;

    async function poll() {
      const res = await adminClientApi.listMatches();
      if (!stopped && Array.isArray(res.data?.data?.matches)) {
        setMatches(res.data.data.matches);
      }
      if (!stopped) timer = setTimeout(poll, POLL_MS);
    }

    timer = setTimeout(poll, POLL_MS);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [isAdmin, activeTab]);

  if (!hydrated) return null;

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface text-primary">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-foreground">
          Admin access required
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {user
            ? "Your signed-in account does not have admin privileges."
            : "Sign in with an administrator account to manage matches, teams, and players."}
        </p>
        {!user && (
          <Button
            type="button"
            className="mt-5"
            onClick={() => openAuthModal({ mode: "login" })}
          >
            Sign in as Admin
          </Button>
        )}
      </div>
    );
  }

  const tabs = [
    { id: "matches", label: "Matches", count: matches.length, icon: Trophy },
    { id: "teams", label: "Teams", count: teams.length, icon: Users },
    { id: "players", label: "Players", count: players.length, icon: UserCheck },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage matches, teams, squads, and live simulator controls.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadAll()}
        >
          Refresh Data
        </Button>
      </div>

      {/* Sub-tabs: Matches | Teams | Players */}
      <div
        role="tablist"
        aria-label="Admin management sections"
        className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-border pb-3"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 rounded-md border px-3.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-white shadow-sm"
                  : "border-border bg-background text-foreground hover:bg-surface/60",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-sm px-1.5 py-0.5 font-mono text-xs tabular-nums",
                  active
                    ? "bg-white/20 text-white"
                    : "bg-surface text-muted-foreground",
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      {activeTab === "matches" && (
        <MatchesAdminTab
          matches={matches}
          teams={teams}
          loading={loading}
          onChanged={() => loadAll({ silent: true })}
        />
      )}

      {activeTab === "teams" && (
        <TeamsAdminTab
          teams={teams}
          loading={loading}
          onChanged={() => loadAll({ silent: true })}
          onManagePlayers={(teamId) => {
            setPlayerTeamFilter(teamId);
            setActiveTab("players");
          }}
        />
      )}

      {activeTab === "players" && (
        <PlayersAdminTab
          players={players}
          teams={teams}
          teamFilter={playerTeamFilter}
          onTeamFilterChange={setPlayerTeamFilter}
          loading={loading}
          onChanged={() => loadAll({ silent: true })}
        />
      )}
    </div>
  );
}
