import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AdminAuditEntryDTO, ResourceItemDTO, UserRole } from '@cdsima/shared';
import { Shield, Users, X } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, Input } from '../components/ui/index.js';
import { useAuth } from '../features/auth/AuthContext.js';
import { AdminQuestionBankPanel } from '../features/questions/AdminQuestionBankPanel.js';
import { AdminCurrentAffairsPanel } from '../features/currentAffairs/AdminCurrentAffairsPanel.js';
import { AdminMockTestPanel } from '../features/mockTests/AdminMockTestPanel.js';
import {
  describePlatformError,
  fetchAdminAudit,
  fetchAdminResources,
  fetchAdminUsers,
  updateAdminResourceStatus,
  updateAdminUserRole,
  type AdminUserItemDTO,
} from '../features/platform/platformApi.js';

const ROLE_OPTIONS: readonly UserRole[] = ['aspirant', 'editor', 'admin'] as const;

const ROLE_LABELS: Record<UserRole, string> = {
  aspirant: 'Aspirant',
  editor: 'Editor',
  admin: 'Admin',
};

const ROLE_BADGE_TONE: Record<UserRole, 'neutral' | 'olive' | 'saffron'> = {
  aspirant: 'neutral',
  editor: 'olive',
  admin: 'saffron',
};

interface PendingRoleChange {
  user: AdminUserItemDTO;
  nextRole: UserRole;
}

export function AdminCmsPage() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';

  const [resources, setResources] = useState<ResourceItemDTO[]>([]);
  const [audit, setAudit] = useState<AdminAuditEntryDTO[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [users, setUsers] = useState<AdminUserItemDTO[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [selectedRoles, setSelectedRoles] = useState<Record<string, UserRole>>({});
  const [pendingRoleChange, setPendingRoleChange] = useState<PendingRoleChange | null>(null);
  const [roleNote, setRoleNote] = useState('');
  const [roleUpdating, setRoleUpdating] = useState(false);
  const [roleNotice, setRoleNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const cancelRoleWrapperRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    setErrorMsg(null);
    try {
      const [resList, audList] = await Promise.all([
        fetchAdminResources(),
        fetchAdminAudit(),
      ]);
      setResources(resList);
      setAudit(audList);
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    }
  }, []);

  const loadUsers = useCallback(async () => {
    if (!isAdmin) {
      setUsers([]);
      setUsersError(null);
      setUsersLoading(false);
      return;
    }
    setUsersLoading(true);
    setUsersError(null);
    try {
      const userList = await fetchAdminUsers();
      setUsers(userList);
      const initialRoles: Record<string, UserRole> = {};
      for (const u of userList) {
        initialRoles[u.id] = u.role;
      }
      setSelectedRoles(initialRoles);
    } catch (err) {
      setUsersError(describePlatformError(err));
    } finally {
      setUsersLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!pendingRoleChange) return;
    cancelRoleWrapperRef.current?.querySelector('button')?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !roleUpdating) {
        setPendingRoleChange(null);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [pendingRoleChange, roleUpdating]);

  useEffect(() => {
    if (!roleNotice || roleNotice.tone !== 'success') return;
    const timer = window.setTimeout(() => setRoleNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [roleNotice]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (q) {
        const hay = `${u.fullName} ${u.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, userSearch, roleFilter]);

  async function togglePublish(r: ResourceItemDTO) {
    setBusy(true);
    setErrorMsg(null);
    try {
      const updated = await updateAdminResourceStatus(r.id, {
        isPublished: !r.isPublished,
        note: `${!r.isPublished ? 'Published' : 'Unpublished'} via Admin CMS`,
      });
      setResources((prev) => prev.map((x) => (x.id === r.id ? updated : x)));
      setAudit(await fetchAdminAudit());
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  function requestRoleChange(target: AdminUserItemDTO) {
    const nextRole = selectedRoles[target.id] ?? target.role;
    if (nextRole === target.role) return;
    if (currentUser?.id === target.id && nextRole !== 'admin') {
      setRoleNotice({
        tone: 'error',
        message: 'Admins cannot remove their own admin role.',
      });
      setSelectedRoles((prev) => ({ ...prev, [target.id]: target.role }));
      return;
    }
    setRoleNote('');
    setPendingRoleChange({ user: target, nextRole });
  }

  async function confirmRoleChange() {
    if (!pendingRoleChange || roleUpdating) return;
    const { user: target, nextRole } = pendingRoleChange;
    setRoleUpdating(true);
    setRoleNotice(null);
    try {
      const updated = await updateAdminUserRole(target.id, {
        role: nextRole,
        note: roleNote.trim() || `Role updated from ${target.role} to ${nextRole} via Admin CMS`,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? { ...u, role: updated.role } : u)),
      );
      setSelectedRoles((prev) => ({ ...prev, [target.id]: updated.role }));
      setPendingRoleChange(null);
      setRoleNote('');
      setRoleNotice({
        tone: 'success',
        message: `Updated ${target.email} to ${ROLE_LABELS[updated.role]}.`,
      });
      try {
        setAudit(await fetchAdminAudit());
      } catch {
        // Non-fatal audit refresh failure
      }
    } catch (err) {
      setRoleNotice({
        tone: 'error',
        message: describePlatformError(err),
      });
      setSelectedRoles((prev) => ({ ...prev, [target.id]: target.role }));
    } finally {
      setRoleUpdating(false);
    }
  }

  return (
    <div className="space-y-5">
      <Card padding="lg" className="border-t-4 border-t-[var(--accent-secondary)]">
        <div className="flex items-center gap-2 mb-2">
          <Badge tone="navy">Admin / Editor RBAC</Badge>
          <Shield className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
        </div>
        <CardHeader
          title="Administration & Content Management System"
          subtitle="Server-side RBAC enforced on all /api/platform/admin/* routes with audit trail."
        />
        {errorMsg ? <Alert tone="error">{errorMsg}</Alert> : null}
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-1">
          <Users className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[var(--text-heading)]">
            User &amp; Role Management
          </h2>
        </div>
        <p className="text-xs text-[var(--text-secondary)] mb-4">
          Admin-only access. Password hashes and session tokens are never returned or displayed.
          Role changes take effect immediately on the server and are recorded in the audit log.
        </p>

        {!isAdmin ? (
          <Alert tone="info" title="Administrator Privileges Required">
            User and role management is restricted to <strong>Admin</strong> accounts. Editors can
            manage published resources and view the content audit log below.
          </Alert>
        ) : (
          <div className="space-y-4">
            {roleNotice ? (
              <div className="relative">
                <Alert tone={roleNotice.tone} className="pr-10">
                  {roleNotice.message}
                </Alert>
                <button
                  type="button"
                  onClick={() => setRoleNotice(null)}
                  aria-label="Dismiss role update notification"
                  className="absolute right-3 top-3 rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}

            {usersError ? <Alert tone="error">{usersError}</Alert> : null}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Input
                  label="Search users"
                  name="adminUserSearch"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Filter by name or email address"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="admin-role-filter"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Filter by role
                </label>
                <select
                  id="admin-role-filter"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                >
                  <option value="all">All roles ({users.length})</option>
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]} ({users.filter((u) => u.role === r).length})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {usersLoading ? (
              <p className="text-sm text-[var(--text-muted)]">Loading registered users...</p>
            ) : filteredUsers.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                {users.length === 0
                  ? 'No registered users found.'
                  : 'No users match your current search or role filter.'}
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
                <table className="min-w-full divide-y divide-[var(--border-subtle)] text-sm">
                  <thead className="bg-[var(--bg-surface-muted)] text-left text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-3 py-2.5">User</th>
                      <th className="px-3 py-2.5">Role</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Registered</th>
                      <th className="px-3 py-2.5 text-right">Manage Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    {filteredUsers.map((u) => {
                      const isSelf = currentUser?.id === u.id;
                      const pendingRole = selectedRoles[u.id] ?? u.role;
                      const hasChange = pendingRole !== u.role;
                      return (
                        <tr key={u.id} className="hover:bg-[var(--bg-surface-elevated)]/60">
                          <td className="px-3 py-2.5 min-w-[200px]">
                            <p className="font-medium text-[var(--text-primary)]">
                              {u.fullName || 'Unnamed user'}
                              {isSelf ? (
                                <span className="ml-1.5 text-xs font-normal text-[var(--text-muted)]">
                                  (You)
                                </span>
                              ) : null}
                            </p>
                            <p className="text-xs text-[var(--text-secondary)] break-all">{u.email}</p>
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <Badge tone={ROLE_BADGE_TONE[u.role]}>{ROLE_LABELS[u.role]}</Badge>
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <Badge tone={u.isActive ? 'olive' : 'neutral'}>
                              {u.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap text-xs text-[var(--text-secondary)]">
                            {u.createdAt ? u.createdAt.slice(0, 10) : '—'}
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="flex items-center justify-end gap-2">
                              <select
                                aria-label={`Role for ${u.email}`}
                                value={pendingRole}
                                disabled={roleUpdating}
                                onChange={(e) => {
                                  const next = e.target.value as UserRole;
                                  setSelectedRoles((prev) => ({ ...prev, [u.id]: next }));
                                }}
                                className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] disabled:opacity-50"
                              >
                                {ROLE_OPTIONS.map((r) => (
                                  <option
                                    key={r}
                                    value={r}
                                    disabled={isSelf && r !== 'admin'}
                                  >
                                    {ROLE_LABELS[r]}
                                  </option>
                                ))}
                              </select>
                              <Button
                                size="sm"
                                variant={hasChange ? 'primary' : 'outline'}
                                disabled={!hasChange || roleUpdating || (isSelf && pendingRole !== 'admin')}
                                onClick={() => requestRoleChange(u)}
                              >
                                Update
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Card>

      <Card>
        <CardHeader title={`Managed Resources (${resources.length})`} />
        {resources.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">No managed resources available.</p>
        ) : (
          <div className="space-y-2 text-sm">
            {resources.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2"
              >
                <div>
                  <p className="font-medium text-[var(--text-primary)]">{r.title}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {r.category} · {r.classification}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={r.isPublished ? 'olive' : 'neutral'}>
                    {r.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => void togglePublish(r)}
                  >
                    {r.isPublished ? 'Unpublish' : 'Publish'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <CardHeader
          title="Recent Content & Role Audit Log"
          subtitle="Zero sensitive user credentials stored or displayed"
        />
        {audit.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">No audit records yet.</p>
        ) : (
          <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            {audit.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap justify-between gap-2 border-b border-[var(--border-subtle)] pb-1"
              >
                <span>
                  <strong className="text-[var(--text-primary)]">{a.action}</strong>{' '}
                  {a.entityType} — {a.note}
                </span>
                <span className="text-[var(--text-muted)]">
                  {a.createdAt.slice(0, 19).replace('T', ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <AdminQuestionBankPanel isAdmin={isAdmin} />

      <AdminCurrentAffairsPanel isAdmin={isAdmin} />

      <AdminMockTestPanel isAdmin={isAdmin} />

      {pendingRoleChange ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)]"
          onClick={() => {
            if (!roleUpdating) setPendingRoleChange(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-role-change-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 text-[var(--text-primary)] shadow-2xl space-y-4"
          >
            <div>
              <h2
                id="confirm-role-change-title"
                className="text-base font-semibold text-[var(--text-heading)]"
              >
                Confirm Role Change
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                Change role for{' '}
                <strong className="text-[var(--text-primary)] break-all">
                  {pendingRoleChange.user.email}
                </strong>{' '}
                from{' '}
                <strong className="text-[var(--text-primary)]">
                  {ROLE_LABELS[pendingRoleChange.user.role]}
                </strong>{' '}
                to{' '}
                <strong className="text-[var(--accent-secondary)]">
                  {ROLE_LABELS[pendingRoleChange.nextRole]}
                </strong>
                ? This action is audited and takes effect immediately.
              </p>
            </div>
            <Input
              label="Audit note (optional)"
              name="roleChangeNote"
              value={roleNote}
              onChange={(e) => setRoleNote(e.target.value)}
              placeholder="Reason for role update"
            />
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <div ref={cancelRoleWrapperRef} className="contents">
                <Button
                  variant="outline"
                  disabled={roleUpdating}
                  onClick={() => setPendingRoleChange(null)}
                >
                  Cancel
                </Button>
              </div>
              <Button
                variant="primary"
                isLoading={roleUpdating}
                disabled={roleUpdating}
                onClick={() => void confirmRoleChange()}
              >
                Confirm Change
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
