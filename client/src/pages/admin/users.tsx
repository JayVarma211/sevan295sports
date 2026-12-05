import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, KeyRound, Loader2, Search, ShieldCheck } from "lucide-react";

import {
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminLabelClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type AdminUser, type GatewayRole, type ProfileEditRequest } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, roleLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AdminUsersPage() {
  const { token, user, isSuperAdmin } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<GatewayRole[]>([]);
  const [editRequests, setEditRequests] = useState<ProfileEditRequest[]>([]);
  const [requestActionId, setRequestActionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [passwordTarget, setPasswordTarget] = useState<AdminUser | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!token || !isSuperAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    Promise.all([api.users(token), api.roles(), api.profileEditRequests(token)])
      .then(([nextUsers, nextRoles, nextRequests]) => {
        if (!active) return;
        setUsers(nextUsers);
        setRoles(nextRoles);
        setEditRequests(nextRequests);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load users.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isSuperAdmin, token]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return users.filter((account) => {
      const matchesQuery =
        !term ||
        account.name.toLowerCase().includes(term) ||
        account.email.toLowerCase().includes(term) ||
        account.roles.some((role) => role.name.toLowerCase().includes(term));
      const matchesRole = roleFilter === "all" || account.roles.some((role) => role.key === roleFilter);
      const matchesStatus =
        statusFilter === "all" || (statusFilter === "active" ? account.isActive : !account.isActive);
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [query, roleFilter, statusFilter, users]);

  const hasFilters = Boolean(query.trim() || roleFilter !== "all" || statusFilter !== "all");
  const selfAccount = users.find((account) => account.id === user?.id) ?? null;

  const clearFilters = () => {
    setQuery("");
    setRoleFilter("all");
    setStatusFilter("all");
  };

  if (!isSuperAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="font-display text-2xl font-bold text-navy-900">Access restricted</p>
        <p className="mt-2 text-sm text-red-700">Users & Roles is available to Super Admin only.</p>
      </div>
    );
  }

  const openEdit = (account: AdminUser) => {
    setPasswordTarget(null);
    setEditing(account);
    setSelectedRoles(account.roles.map((role) => role.key));
    setFormError(null);
  };

  const openPassword = (account: AdminUser) => {
    setEditing(null);
    setPasswordTarget(account);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError(null);
    setActionNotice(null);
  };

  const savePassword = async () => {
    if (!token || !passwordTarget) return;
    const isSelf = passwordTarget.id === user?.id;
    if (isSelf && !currentPassword) {
      setPasswordError("Enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }
    setPasswordSaving(true);
    setPasswordError(null);
    try {
      await api.resetUserPassword(token, passwordTarget.id, newPassword, isSelf ? currentPassword : undefined);
      setActionNotice(`Password updated for ${passwordTarget.name}.`);
      setPasswordTarget(null);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (caught) {
      setPasswordError(caught instanceof Error ? caught.message : "Unable to update the password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  const toggleRole = (key: string) => {
    setSelectedRoles((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]));
  };

  const saveRoles = async () => {
    if (!token || !editing) return;
    if (selectedRoles.length === 0) {
      setFormError("Select at least one role.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await api.updateUserRoles(token, editing.id, selectedRoles);
      const nextRoles = roles.filter((role) => selectedRoles.includes(role.key)).map((role) => ({ key: role.key, name: role.name }));
      setUsers((rows) => rows.map((row) => (row.id === editing.id ? { ...row, roles: nextRoles } : row)));
      setEditing(null);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to update roles.");
    } finally {
      setSaving(false);
    }
  };

  const resolveRequest = async (request: ProfileEditRequest, nextStatus: "approved" | "rejected") => {
    if (!token) return;
    setActionError(null);
    setRequestActionId(request.id);
    try {
      await api.resolveProfileEditRequest(token, request.id, nextStatus);
      setEditRequests((rows) => rows.filter((row) => row.id !== request.id));
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Unable to update the request.");
    } finally {
      setRequestActionId(null);
    }
  };

  const toggleStatus = async (account: AdminUser) => {
    if (!token) return;
    const nextActive = !account.isActive;
    if (!nextActive && !window.confirm(`Deactivate ${account.name}? They will be signed out and unable to log in.`)) {
      return;
    }
    setActionError(null);
    setUpdatingId(account.id);
    try {
      const result = await api.updateUserStatus(token, account.id, nextActive);
      setUsers((rows) => rows.map((row) => (row.id === account.id ? { ...row, isActive: result.isActive } : row)));
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Unable to update user status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        title="Users & Roles"
        description="Manage platform users, staff access and role assignments."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {selfAccount ? (
              <button type="button" onClick={() => openPassword(selfAccount)} className={buttonStyles({ variant: "ghost", size: "sm", className: "border border-navy-200 bg-white text-navy-700 hover:bg-navy-50" })}>
                <KeyRound className="h-3.5 w-3.5" />
                Change my password
              </button>
            ) : null}
            <span className="inline-flex items-center gap-2 rounded-full border border-navy-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-700">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Super Admin access
            </span>
          </div>
        }
      />

      <div className="mt-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <p className="text-sm text-slate-500">
          <span className="font-semibold text-navy-900">{visible.length}</span> of {users.length} users
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className="h-11 rounded-full border border-navy-200 bg-white px-4 text-sm text-navy-800 outline-none transition focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
          >
            <option value="all">All roles</option>
            {roles.map((role) => (
              <option key={role.key} value={role.key}>{role.name || roleLabel(role.key)}</option>
            ))}
          </select>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as "all" | "active" | "inactive")}
            className="h-11 rounded-full border border-navy-200 bg-white px-4 text-sm text-navy-800 outline-none transition focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email or role"
              className="h-11 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
            />
          </div>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="h-11 rounded-full px-3 text-xs font-semibold text-navy-600 transition hover:bg-navy-50 hover:text-navy-900"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      {error ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      {actionError ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {actionError}
        </div>
      ) : null}

      {actionNotice ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {actionNotice}
        </div>
      ) : null}

      {editRequests.length > 0 ? (
        <section className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-navy-900">Profile edit requests</h2>
              <p className="mt-1 text-xs text-amber-800">
                Approving gives the player one more profile edit. Rejecting keeps the profile locked.
              </p>
            </div>
            <span className="w-fit rounded-full bg-amber-200 px-2.5 py-1 text-xs font-bold text-amber-900">
              {editRequests.length} pending
            </span>
          </div>
          <div className="mt-4 space-y-2">
            {editRequests.map((request) => (
              <div
                key={request.id}
                className="flex flex-col gap-3 rounded-xl bg-white p-4 ring-1 ring-amber-200/60 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-navy-900">{request.name ?? "Player"}</p>
                  <p className="text-xs text-slate-500">{request.email ?? ""}</p>
                  <p className="mt-1 text-xs text-slate-600">{request.message || "No reason provided."}</p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    Requested {formatDateTime(request.requestedAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={requestActionId === request.id}
                    onClick={() => void resolveRequest(request, "approved")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {requestActionId === request.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={requestActionId === request.id}
                    onClick={() => void resolveRequest(request, "rejected")}
                    className="h-9 rounded-full border border-red-200 bg-white px-4 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className={cn("mt-5 overflow-hidden", adminCardClass)}>
        {loading ? (
          <div className="flex items-center justify-center p-14 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
            Loading users…
          </div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl font-bold text-navy-900">
              {hasFilters ? "No users match these filters" : "No users found"}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {hasFilters ? "Try a different role, status or search." : "Users will appear here after registration."}
            </p>
            {hasFilters ? (
              <button type="button" onClick={clearFilters} className={buttonStyles({ size: "sm", className: "mt-4" })}>
                Clear filters
              </button>
            ) : null}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm md:min-w-[720px]">
              <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-3 py-3 font-semibold">Roles</th>
                  <th className="hidden px-3 py-3 font-semibold md:table-cell">Joined</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((account, index) => (
                  <tr key={account.id} className={cn(index > 0 && "border-t border-navy-50", "transition hover:bg-navy-50/40")}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{account.name}</p>
                      <p className="text-xs text-slate-400">{account.email}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {account.roles.map((role) => (
                          <span key={role.key} className="rounded-md bg-navy-50 px-2 py-0.5 text-[11px] font-semibold text-navy-700 ring-1 ring-navy-200">
                            {role.name || roleLabel(role.key)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="hidden px-3 py-3.5 text-slate-500 md:table-cell">{formatDateTime(account.createdAt)}</td>
                    <td className="px-3 py-3.5">
                      <span className={cn("rounded-md px-2.5 py-1 text-[11px] font-semibold ring-1", account.isActive ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-red-50 text-red-700 ring-red-200")}>
                        {account.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => openPassword(account)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-flame-700 transition hover:bg-flame-50 hover:text-flame-800">
                          <KeyRound className="h-3.5 w-3.5" />
                          Password
                        </button>
                        <button type="button" onClick={() => openEdit(account)} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-navy-600 transition hover:bg-navy-100 hover:text-navy-900">
                          Edit roles
                        </button>
                        {account.id !== user?.id ? (
                          <button
                            type="button"
                            onClick={() => void toggleStatus(account)}
                            disabled={updatingId === account.id}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-60",
                              account.isActive
                                ? "text-red-500 hover:bg-red-50 hover:text-red-600"
                                : "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700",
                            )}
                          >
                            {updatingId === account.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                            {account.isActive ? "Deactivate" : "Activate"}
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-4 text-[11px] text-slate-400">
        New users register from the public site. This page manages their platform roles.
      </p>

      <AdminModal
        open={Boolean(editing)}
        title="Edit roles"
        description={editing ? `Update access for ${editing.name}` : ""}
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <div className="space-y-4">
            {formError ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {formError}
              </div>
            ) : null}
            <div>
              <p className={adminLabelClass}>Roles</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {roles.map((role) => (
                  <label
                    key={role.key}
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition",
                      selectedRoles.includes(role.key)
                        ? "border-flame-300 bg-flame-50"
                        : "border-navy-200 bg-white hover:border-navy-300",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={selectedRoles.includes(role.key)}
                      onChange={() => toggleRole(role.key)}
                      className="mt-0.5 h-4 w-4 rounded border-navy-300 text-flame-500 focus:ring-flame-400"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-navy-900">{role.name}</span>
                      <span className="mt-0.5 block text-[11px] text-slate-500">{roleLabel(role.key)}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-navy-100 pt-4">
              <button type="button" onClick={() => setEditing(null)} className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>
                Cancel
              </button>
              <button type="button" onClick={() => void saveRoles()} disabled={saving} className={buttonStyles({ size: "md" })}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save roles
              </button>
            </div>
          </div>
        ) : null}
      </AdminModal>

      <AdminModal
        open={Boolean(passwordTarget)}
        title={passwordTarget?.id === user?.id ? "Change your password" : "Reset user password"}
        description={
          passwordTarget
            ? passwordTarget.id === user?.id
              ? "Set a new password for your superadmin account."
              : `Set a new password for ${passwordTarget.name}.`
            : ""
        }
        onClose={() => {
          if (!passwordSaving) setPasswordTarget(null);
        }}
      >
        {passwordTarget ? (
          <div className="space-y-4">
            {passwordError ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {passwordError}
              </div>
            ) : null}
            {passwordTarget.id === user?.id ? (
              <div>
                <label htmlFor="user-current-password" className={adminLabelClass}>Current password</label>
                <input
                  id="user-current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  className={adminFieldClass}
                  placeholder="Enter your current password"
                />
              </div>
            ) : null}
            <div>
              <label htmlFor="user-new-password" className={adminLabelClass}>New password</label>
              <input
                id="user-new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className={adminFieldClass}
                placeholder="At least 8 characters"
              />
            </div>
            <div>
              <label htmlFor="user-confirm-password" className={adminLabelClass}>Confirm new password</label>
              <input
                id="user-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className={adminFieldClass}
                placeholder="Repeat the new password"
              />
            </div>
            <p className="rounded-xl bg-navy-50 px-3 py-2 text-xs text-slate-600">
              The user can sign in with this password immediately. Existing signed-in sessions are not automatically revoked.
            </p>
            <div className="flex items-center justify-end gap-3 border-t border-navy-100 pt-4">
              <button
                type="button"
                onClick={() => setPasswordTarget(null)}
                disabled={passwordSaving}
                className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void savePassword()}
                disabled={passwordSaving}
                className={buttonStyles({ size: "md" })}
              >
                {passwordSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                {passwordTarget.id === user?.id ? "Change password" : "Reset password"}
              </button>
            </div>
          </div>
        ) : null}
      </AdminModal>
    </div>
  );
}
