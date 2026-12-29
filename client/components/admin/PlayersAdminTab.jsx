"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { ReactTable } from "@/components/ReactTables";
import { Button } from "@/components/common/button";
import { Modal } from "@/components/common/modal";
import { FormField, FormLabel, FormMessage } from "@/components/common/form";
import { TeamCrest } from "@/components/cricket/TeamCrest";
import { adminClientApi } from "@/api/client/adminClientApi";

const ROLE_LABELS = {
  batter: "Batter",
  bowler: "Bowler",
  all_rounder: "All-Rounder",
  wicket_keeper: "Wicket-Keeper",
};

export function PlayersAdminTab({
  players = [],
  teams = [],
  teamFilter,
  onTeamFilterChange,
  loading = false,
  onChanged,
}) {
  const [roleFilter, setRoleFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    teamId: "",
    name: "",
    role: "batter",
    battingStyle: "",
    bowlingStyle: "",
  });

  const filteredPlayers = useMemo(() => {
    return players.filter((p) => {
      if (teamFilter !== "all" && String(p.teamId) !== String(teamFilter)) {
        return false;
      }
      if (roleFilter !== "all" && p.role !== roleFilter) {
        return false;
      }
      return true;
    });
  }, [players, teamFilter, roleFilter]);

  const openCreateModal = () => {
    const defaultTeamId =
      teamFilter !== "all" ? teamFilter : teams[0]?._id || "";
    setEditingPlayer(null);
    setFormError("");
    setForm({
      teamId: defaultTeamId,
      name: "",
      role: "batter",
      battingStyle: "",
      bowlingStyle: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (player) => {
    setEditingPlayer(player);
    setFormError("");
    setForm({
      teamId: player.teamId || "",
      name: player.name || "",
      role: player.role || "batter",
      battingStyle: player.battingStyle || "",
      bowlingStyle: player.bowlingStyle || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.teamId) {
      setFormError("Please select a team for this player.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        role: form.role,
        battingStyle: form.battingStyle.trim(),
        bowlingStyle: form.bowlingStyle.trim(),
      };

      let res;
      if (editingPlayer) {
        if (String(form.teamId) !== String(editingPlayer.teamId)) {
          payload.targetTeamId = form.teamId;
        }
        res = await adminClientApi.updatePlayer(
          editingPlayer.teamId,
          editingPlayer._id,
          payload,
        );
      } else {
        res = await adminClientApi.createPlayer(form.teamId, payload);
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
    setDeleting(true);
    try {
      const res = await adminClientApi.deletePlayer(
        deleteTarget.teamId,
        deleteTarget._id,
      );
      if (res.error) {
        setDeleteError(res.error);
        return;
      }
      setDeleteTarget(null);
      await onChanged?.();
    } finally {
      setDeleting(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: "name",
        header: "Player",
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">{p.name}</span>
              {p.isCaptain && (
                <span className="rounded-sm bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                  C
                </span>
              )}
              {p.isViceCaptain && (
                <span className="rounded-sm bg-surface px-1.5 py-0.5 text-[10px] font-bold text-foreground">
                  VC
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "teamName",
        header: "Team",
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="flex items-center gap-2">
              <TeamCrest shortName={p.teamShortName} size="sm" />
              <span className="text-xs font-medium text-foreground">
                {p.teamName}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => (
          <span className="rounded-md bg-surface/60 px-2 py-0.5 text-xs font-medium text-foreground">
            {ROLE_LABELS[row.original.role] || row.original.role}
          </span>
        ),
      },
      {
        id: "styles",
        header: "Batting / Bowling Style",
        accessorFn: (row) =>
          `${row.battingStyle || ""} ${row.bowlingStyle || ""}`,
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="text-xs text-muted-foreground">
              <p>{p.battingStyle || "—"}</p>
              {p.bowlingStyle && <p>{p.bowlingStyle}</p>}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openEditModal(p)}
                aria-label={`Edit player ${p.name}`}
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
                  setDeleteTarget(p);
                }}
                aria-label={`Delete player ${p.name}`}
                className="h-8 w-8 border-destructive/40 p-0 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          );
        },
      },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      <ReactTable
        data={filteredPlayers}
        columns={columns}
        getRowId={(row) => `${row.teamId}-${row._id}`}
        loading={loading}
        searchPlaceholder="Search players by name, team, or style..."
        emptyTitle="No players found"
        emptyDescription="Select another team or add a player to a squad."
        toolbarLeft={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter players by team"
              value={teamFilter}
              onChange={(e) => onTeamFilterChange?.(e.target.value)}
              className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Teams</option>
              {teams.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} ({t.shortName})
                </option>
              ))}
            </select>

            <select
              aria-label="Filter players by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Roles</option>
              {Object.entries(ROLE_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        }
        toolbarRight={
          <Button
            type="button"
            onClick={openCreateModal}
            disabled={teams.length === 0}
          >
            <Plus className="h-4 w-4" />
            <span>Add Player</span>
          </Button>
        }
      />

      {/* Create / Edit Player Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        showCrossButton
        showCloseButton={false}
        size="md"
        title={editingPlayer ? `Edit Player (${editingPlayer.name})` : "Add Squad Player"}
        description="Assign player role, team membership, and batting/bowling styles."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField>
              <FormLabel htmlFor="player-team">Team</FormLabel>
              <select
                id="player-team"
                required
                value={form.teamId}
                onChange={(e) => setForm({ ...form, teamId: e.target.value })}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select Team</option>
                {teams.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} ({t.shortName})
                  </option>
                ))}
              </select>
            </FormField>

            <FormField>
              <FormLabel htmlFor="player-role">Role</FormLabel>
              <select
                id="player-role"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              >
                {Object.entries(ROLE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField>
            <FormLabel htmlFor="player-name">Player Name</FormLabel>
            <input
              id="player-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Jasprit Bumrah"
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            />
          </FormField>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormField>
              <FormLabel htmlFor="player-bat">Batting Style</FormLabel>
              <input
                id="player-bat"
                type="text"
                value={form.battingStyle}
                onChange={(e) =>
                  setForm({ ...form, battingStyle: e.target.value })
                }
                placeholder="e.g. Right-hand bat"
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>

            <FormField>
              <FormLabel htmlFor="player-bowl">Bowling Style</FormLabel>
              <input
                id="player-bowl"
                type="text"
                value={form.bowlingStyle}
                onChange={(e) =>
                  setForm({ ...form, bowlingStyle: e.target.value })
                }
                placeholder="e.g. Right-arm fast"
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>
          </div>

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
                : editingPlayer
                  ? "Save Changes"
                  : "Add Player"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Player Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        size="sm"
        title="Remove player?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from ${deleteTarget.teamName}'s squad?`
            : undefined
        }
        action={handleDelete}
        actionLabel={deleting ? "Removing..." : "Remove Player"}
        actionClassName="bg-destructive hover:bg-destructive/90"
      >
        {deleteError && <FormMessage>{deleteError}</FormMessage>}
      </Modal>
    </div>
  );
}
