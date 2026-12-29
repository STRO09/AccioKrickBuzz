"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { ReactTable } from "@/components/ReactTables";
import { Button } from "@/components/common/button";
import { Modal } from "@/components/common/modal";
import { FormField, FormLabel, FormMessage } from "@/components/common/form";
import { TeamCrest } from "@/components/cricket/TeamCrest";
import { adminClientApi } from "@/api/client/adminClientApi";

export function TeamsAdminTab({
  teams = [],
  loading = false,
  onChanged,
  onManagePlayers,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    shortName: "",
    country: "",
    coach: "",
    captain: "",
    viceCaptain: "",
  });

  const openCreateModal = () => {
    setEditingTeam(null);
    setFormError("");
    setForm({
      name: "",
      shortName: "",
      country: "",
      coach: "",
      captain: "",
      viceCaptain: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (team) => {
    setEditingTeam(team);
    setFormError("");
    setForm({
      name: team.name || "",
      shortName: team.shortName || "",
      country: team.country || "",
      coach: team.coach || "",
      captain: team.captain ? String(team.captain) : "",
      viceCaptain: team.viceCaptain ? String(team.viceCaptain) : "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        shortName: form.shortName.trim().toUpperCase(),
        country: form.country.trim(),
        coach: form.coach.trim(),
      };

      if (editingTeam) {
        payload.captain = form.captain || null;
        payload.viceCaptain = form.viceCaptain || null;
      }

      const res = editingTeam
        ? await adminClientApi.updateTeam(editingTeam._id, payload)
        : await adminClientApi.createTeam(payload);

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
      const res = await adminClientApi.deleteTeam(deleteTarget._id);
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
        header: "Team",
        cell: ({ row }) => {
          const team = row.original;
          return (
            <div className="flex items-center gap-2.5">
              <TeamCrest shortName={team.shortName} size="md" />
              <div>
                <p className="font-semibold text-foreground">{team.name}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {team.shortName}
                </p>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "country",
        header: "Country & Coach",
        cell: ({ row }) => {
          const team = row.original;
          return (
            <div className="text-xs">
              <p className="font-medium text-foreground">
                {team.country || "—"}
              </p>
              <p className="mt-0.5 text-muted-foreground">
                Coach: {team.coach || "Unassigned"}
              </p>
            </div>
          );
        },
      },
      {
        id: "squad",
        header: "Squad",
        accessorFn: (row) => row.players?.length ?? 0,
        cell: ({ row }) => {
          const team = row.original;
          const players = team.players || [];
          const cap = players.find((p) => String(p._id) === String(team.captain));
          const vc = players.find((p) => String(p._id) === String(team.viceCaptain));
          return (
            <div className="text-xs">
              <span className="font-mono font-semibold tabular-nums text-foreground">
                {players.length} players
              </span>
              {cap && (
                <p className="mt-0.5 text-muted-foreground">
                  C: {cap.name}
                  {vc ? ` · VC: ${vc.name}` : ""}
                </p>
              )}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => {
          const team = row.original;
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onManagePlayers?.(team._id)}
                className="h-8 gap-1 px-2.5 text-xs"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Squad</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openEditModal(team)}
                aria-label={`Edit team ${team.name}`}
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
                  setDeleteTarget(team);
                }}
                aria-label={`Delete team ${team.name}`}
                className="h-8 w-8 border-destructive/40 p-0 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          );
        },
      },
    ],
    [onManagePlayers],
  );

  return (
    <div className="space-y-4">
      <ReactTable
        data={teams}
        columns={columns}
        getRowId={(row) => row._id}
        loading={loading}
        searchPlaceholder="Search teams by name, code, or country..."
        emptyTitle="No teams yet"
        emptyDescription="Create teams before scheduling new matches."
        toolbarRight={
          <Button type="button" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            <span>New Team</span>
          </Button>
        }
      />

      {/* Create / Edit Team Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        showCrossButton
        showCloseButton={false}
        size="md"
        title={editingTeam ? `Edit Team (${editingTeam.shortName})` : "Create New Team"}
        description="Manage team identity, coaching staff, and leadership roles."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField>
              <FormLabel htmlFor="team-name">Team Name</FormLabel>
              <input
                id="team-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. India"
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>

            <FormField>
              <FormLabel htmlFor="team-short">Short Code</FormLabel>
              <input
                id="team-short"
                type="text"
                required
                maxLength={10}
                value={form.shortName}
                onChange={(e) =>
                  setForm({ ...form, shortName: e.target.value.toUpperCase() })
                }
                placeholder="e.g. IND"
                className="h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-sm uppercase text-foreground outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormField>
              <FormLabel htmlFor="team-country">Country</FormLabel>
              <input
                id="team-country"
                type="text"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                placeholder="e.g. India"
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>

            <FormField>
              <FormLabel htmlFor="team-coach">Head Coach</FormLabel>
              <input
                id="team-coach"
                type="text"
                value={form.coach}
                onChange={(e) => setForm({ ...form, coach: e.target.value })}
                placeholder="Optional coach name"
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>
          </div>

          {editingTeam && (editingTeam.players?.length ?? 0) > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField>
                <FormLabel htmlFor="team-captain">Captain</FormLabel>
                <select
                  id="team-captain"
                  value={form.captain}
                  onChange={(e) => setForm({ ...form, captain: e.target.value })}
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Unassigned</option>
                  {editingTeam.players.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField>
                <FormLabel htmlFor="team-vc">Vice-Captain</FormLabel>
                <select
                  id="team-vc"
                  value={form.viceCaptain}
                  onChange={(e) =>
                    setForm({ ...form, viceCaptain: e.target.value })
                  }
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Unassigned</option>
                  {editingTeam.players.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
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
                : editingTeam
                  ? "Save Changes"
                  : "Create Team"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Team Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        size="sm"
        title="Delete team?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.name} (${deleteTarget.shortName})" and its embedded squad?`
            : undefined
        }
        action={handleDelete}
        actionLabel={deleting ? "Deleting..." : "Delete Team"}
        actionClassName="bg-destructive hover:bg-destructive/90"
      >
        {deleteError && <FormMessage>{deleteError}</FormMessage>}
      </Modal>
    </div>
  );
}
