"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { ReactTable } from "@/components/ReactTables";
import { Button } from "@/components/common/button";
import { Modal } from "@/components/common/modal";
import { FormField, FormLabel, FormMessage } from "@/components/common/form";
import { TeamCrest } from "@/components/cricket/TeamCrest";
import { adminClientApi } from "@/api/client/adminClientApi";
import { legalBallsToOvers } from "@/utils/cricketFormat";
import { cn } from "@/lib/utils";

const SIMULATOR_LABELS = {
  start: "Start",
  pause: "Pause",
  step: "Step",
  reset: "Reset",
};

function simulatorActionsFor({ status, paused }) {
  if (status === "completed") return ["reset"];
  if (status === "upcoming") return ["start", "reset"];
  return paused ? ["start", "step", "reset"] : ["pause", "reset"];
}

function toDatetimeLocalValue(isoString) {
  if (!isoString) return "";
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

export function MatchesAdminTab({
  matches = [],
  teams = [],
  loading = false,
  onChanged,
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [resetTarget, setResetTarget] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    _id: "",
    teamA: "",
    teamB: "",
    status: "upcoming",
    venue: "",
    scheduledAt: "",
    tossWinner: "",
    tossDecision: "",
    result: "",
  });

  const filteredMatches = useMemo(() => {
    if (statusFilter === "all") return matches;
    return matches.filter((m) => m.status === statusFilter);
  }, [matches, statusFilter]);

  const openCreateModal = () => {
    const firstTeam = teams[0]?._id || "";
    const secondTeam = teams[1]?._id || "";
    setEditingMatch(null);
    setFormError("");
    setForm({
      _id: "",
      teamA: firstTeam,
      teamB: secondTeam,
      status: "upcoming",
      venue: "",
      scheduledAt: toDatetimeLocalValue(new Date()),
      tossWinner: "",
      tossDecision: "",
      result: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (match) => {
    setEditingMatch(match);
    setFormError("");
    setForm({
      _id: match._id,
      teamA: match.teamA?._id || match.teamA || "",
      teamB: match.teamB?._id || match.teamB || "",
      status: match.status || "upcoming",
      venue: match.venue || "",
      scheduledAt: toDatetimeLocalValue(match.scheduledAt),
      tossWinner: match.tossWinner?._id || match.tossWinner || "",
      tossDecision: match.tossDecision || "",
      result: match.result || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.teamA || !form.teamB) {
      setFormError("Please select both Team A and Team B.");
      return;
    }
    if (form.teamA === form.teamB) {
      setFormError("Team A and Team B must be different teams.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        teamA: form.teamA,
        teamB: form.teamB,
        status: form.status,
        venue: form.venue,
        scheduledAt: form.scheduledAt
          ? new Date(form.scheduledAt).toISOString()
          : null,
        tossWinner: form.tossWinner || null,
        tossDecision: form.tossDecision || null,
      };

      let res;
      if (editingMatch) {
        if (form.result) payload.result = form.result;
        res = await adminClientApi.updateMatch(editingMatch._id, payload);
      } else {
        if (form._id.trim()) payload._id = form._id.trim();
        res = await adminClientApi.createMatch(payload);
      }

      if (res.error) {
        setFormError(res.error);
        return;
      }

      setModalOpen(false);
      await onChanged?.();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError("");
    setBusyId(deleteTarget._id);
    try {
      const res = await adminClientApi.deleteMatch(deleteTarget._id);
      if (res.error) {
        setDeleteError(res.error);
        return;
      }
      setDeleteTarget(null);
      await onChanged?.();
    } finally {
      setBusyId(null);
    }
  };

  const executeSimulate = useCallback(
    async (matchId, action) => {
      setBusyId(matchId);
      try {
        const res = await adminClientApi.simulateMatch(matchId, action);
        if (res.error) {
          setFormError(res.error);
        }
        await onChanged?.();
      } finally {
        setBusyId(null);
        setResetTarget(null);
      }
    },
    [onChanged],
  );

  const handleSimulateClick = useCallback(
    (match, action) => {
      if (action === "reset") {
        setResetTarget(match);
        return;
      }
      void executeSimulate(match._id, action);
    },
    [executeSimulate],
  );

  const columns = useMemo(
    () => [
      {
        id: "fixture",
        header: "Match",
        accessorFn: (row) =>
          `${row._id} ${row.teamA?.shortName || ""} ${row.teamB?.shortName || ""}`,
        cell: ({ row }) => {
          const m = row.original;
          return (
            <div className="min-w-[160px]">
              <Link
                href={`/matches/${m._id}`}
                className="inline-flex items-center gap-2 font-semibold text-foreground hover:text-primary hover:underline"
              >
                <TeamCrest shortName={m.teamA?.shortName} size="sm" />
                <span>vs</span>
                <TeamCrest shortName={m.teamB?.shortName} size="sm" />
              </Link>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                ID: {m._id}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status & Score",
        cell: ({ row }) => {
          const m = row.original;
          const isLive = m.status === "live";
          const score = m.state
            ? `Inn ${m.state.innings}: ${m.state.runs}/${m.state.wickets} (${legalBallsToOvers(m.state.legalBalls)})`
            : "Not started";
          return (
            <div className="min-w-[140px] space-y-1">
              <span
                className={cn(
                  "inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase",
                  isLive && !m.paused && "bg-destructive/15 text-destructive",
                  isLive && m.paused && "bg-warning/15 text-warning",
                  m.status === "upcoming" && "bg-surface text-foreground",
                  m.status === "completed" && "bg-success/15 text-success",
                )}
              >
                {isLive && m.paused ? "PAUSED" : m.status}
              </span>
              <p className="font-mono text-xs tabular-nums text-muted-foreground">
                {m.status === "completed" && m.result ? m.result : score}
              </p>
            </div>
          );
        },
      },
      {
        id: "schedule",
        header: "Venue & Schedule",
        accessorFn: (row) => row.scheduledAt || "",
        cell: ({ row }) => {
          const m = row.original;
          const dateText = m.scheduledAt
            ? new Date(m.scheduledAt).toLocaleString()
            : "Unscheduled";
          return (
            <div className="min-w-[160px] text-xs">
              <p className="font-medium text-foreground">
                {m.venue || "Venue TBD"}
              </p>
              <p className="mt-0.5 text-muted-foreground">{dateText}</p>
            </div>
          );
        },
      },
      {
        id: "simulator",
        header: "Simulator",
        enableSorting: false,
        cell: ({ row }) => {
          const m = row.original;
          const isBusy = busyId === m._id;
          return (
            <div className="flex flex-wrap gap-1.5">
              {simulatorActionsFor(m).map((action) => (
                <Button
                  key={action}
                  type="button"
                  size="sm"
                  variant={action === "start" ? "primary" : "outline"}
                  disabled={isBusy}
                  onClick={() => handleSimulateClick(m, action)}
                  className="h-7 px-2.5 text-xs"
                >
                  {SIMULATOR_LABELS[action]}
                </Button>
              ))}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => {
          const m = row.original;
          return (
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openEditModal(m)}
                aria-label={`Edit match ${m._id}`}
                className="h-8 w-8 p-0"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setDeleteError("");
                  setDeleteTarget(m);
                }}
                aria-label={`Delete match ${m._id}`}
                className="h-8 w-8 border-destructive/40 p-0 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          );
        },
      },
    ],
    [busyId, handleSimulateClick],
  );

  const tossTeams = teams.filter(
    (t) => String(t._id) === String(form.teamA) || String(t._id) === String(form.teamB),
  );

  return (
    <div className="space-y-4">
      <ReactTable
        data={filteredMatches}
        columns={columns}
        getRowId={(row) => row._id}
        loading={loading}
        searchPlaceholder="Search matches by ID, team, venue..."
        emptyTitle="No matches found"
        emptyDescription="Create a match or run the seed script to populate fixtures."
        toolbarLeft={
          <select
            aria-label="Filter matches by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Statuses</option>
            <option value="live">Live</option>
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
          </select>
        }
        toolbarRight={
          <Button
            type="button"
            onClick={openCreateModal}
            disabled={teams.length < 2}
          >
            <Plus className="h-4 w-4" />
            <span>New Match</span>
          </Button>
        }
      />

      {/* Create / Edit Match Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        showCrossButton
        showCloseButton={false}
        size="md"
        title={editingMatch ? `Edit Match (${editingMatch._id})` : "Create New Match"}
        description="Configure teams, venue, schedule, and optional toss information."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {!editingMatch && (
            <FormField>
              <FormLabel htmlFor="match-id">Match ID (optional)</FormLabel>
              <input
                id="match-id"
                type="text"
                value={form._id}
                onChange={(e) => setForm({ ...form, _id: e.target.value })}
                placeholder="Leave blank to auto-generate (e.g. demo, match-5)"
                className="h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <FormField>
              <FormLabel htmlFor="match-team-a">Team A (bats first)</FormLabel>
              <select
                id="match-team-a"
                required
                value={form.teamA}
                onChange={(e) => setForm({ ...form, teamA: e.target.value })}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select Team A</option>
                {teams.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} ({t.shortName})
                  </option>
                ))}
              </select>
            </FormField>

            <FormField>
              <FormLabel htmlFor="match-team-b">Team B</FormLabel>
              <select
                id="match-team-b"
                required
                value={form.teamB}
                onChange={(e) => setForm({ ...form, teamB: e.target.value })}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select Team B</option>
                {teams.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} ({t.shortName})
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormField>
              <FormLabel htmlFor="match-venue">Venue</FormLabel>
              <input
                id="match-venue"
                type="text"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="e.g. Wankhede Stadium, Mumbai"
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>

            <FormField>
              <FormLabel htmlFor="match-scheduled">Scheduled Start</FormLabel>
              <input
                id="match-scheduled"
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(e) =>
                  setForm({ ...form, scheduledAt: e.target.value })
                }
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormField>
              <FormLabel htmlFor="match-toss-winner">Toss Winner</FormLabel>
              <select
                id="match-toss-winner"
                value={form.tossWinner}
                onChange={(e) =>
                  setForm({ ...form, tossWinner: e.target.value })
                }
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Not decided</option>
                {tossTeams.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField>
              <FormLabel htmlFor="match-toss-decision">Toss Decision</FormLabel>
              <select
                id="match-toss-decision"
                value={form.tossDecision}
                onChange={(e) =>
                  setForm({ ...form, tossDecision: e.target.value })
                }
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">None</option>
                <option value="bat">Bat</option>
                <option value="bowl">Bowl</option>
              </select>
            </FormField>
          </div>

          {editingMatch && (
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField>
                <FormLabel htmlFor="match-status">Status</FormLabel>
                <select
                  id="match-status"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="live">Live</option>
                  <option value="completed">Completed</option>
                </select>
              </FormField>

              <FormField>
                <FormLabel htmlFor="match-result">Result Text</FormLabel>
                <input
                  id="match-result"
                  type="text"
                  value={form.result}
                  onChange={(e) => setForm({ ...form, result: e.target.value })}
                  placeholder="Optional result summary"
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
                />
              </FormField>
            </div>
          )}

          <FormMessage>{formError}</FormMessage>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingMatch
                  ? "Save Changes"
                  : "Create Match"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        size="sm"
        title="Delete match?"
        description={
          deleteTarget
            ? `This will permanently remove match "${deleteTarget._id}" and its ball logs, predictions, and fan chat messages.`
            : undefined
        }
        action={handleDelete}
        actionLabel={busyId === deleteTarget?._id ? "Deleting..." : "Delete Match"}
        actionClassName="bg-destructive hover:bg-destructive/90"
      >
        {deleteError && <FormMessage>{deleteError}</FormMessage>}
      </Modal>

      {/* Reset Simulator Confirmation Modal */}
      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        size="sm"
        title="Restart match from ball one?"
        description={
          resetTarget
            ? `Resetting "${resetTarget._id}" starts a fresh first innings and increments gameNo.`
            : undefined
        }
        action={() => resetTarget && void executeSimulate(resetTarget._id, "reset")}
        actionLabel="Reset Match"
      />
    </div>
  );
}
