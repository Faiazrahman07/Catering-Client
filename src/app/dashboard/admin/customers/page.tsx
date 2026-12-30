"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  getAllUsers,
  getCustomerDetails,
  updateUserRole,
} from "@/components/dashboard/admin/api";
import type { AdminUser, NoticeMessage } from "@/components/dashboard/admin/types";
import {
  formatDate,
  formatDateTime,
  getDisplayName,
  getErrorMessage,
  shortId,
} from "@/components/dashboard/admin/utils";
import {
  AdminModal,
  InfoBanner,
  RoleBadge,
  SearchField,
} from "@/components/dashboard/admin/ui";
import {
  EmptyState,
  ErrorState,
  InfoItem,
  LoadingState,
  NoticeBanner,
  PageHeader,
} from "@/components/dashboard/manager/ui";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Hash,
  Loader2,
  Mail,
  ShieldCheck,
  UserCircle,
  Users,
  X,
} from "lucide-react";

type AdminRole = "Customer" | "CateringManager" | "Admin";

const ROLE_OPTIONS: AdminRole[] = ["Customer", "CateringManager", "Admin"];

function getRoleLabel(role: string): string {
  return role === "CateringManager" ? "Catering Manager" : role;
}

function getRoleChangeErrorMessage(error: unknown): string {
  const message = getErrorMessage(error, "Unable to update the user role.");

  if (/unauthorized|login first/i.test(message)) {
    return "Your session is not authorized. Please log in as an Admin and try again.";
  }

  if (/permission|forbidden/i.test(message)) {
    return "You do not have permission to change user roles.";
  }

  return message;
}

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<NoticeMessage | null>(null);
  const [query, setQuery] = useState("");

  const [toast, setToast] = useState<string | null>(null);

  const [selectedCustomer, setSelectedCustomer] = useState<AdminUser | null>(
    null
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const [pendingRoleChange, setPendingRoleChange] = useState<{
    user: AdminUser;
    nextRole: AdminRole;
  } | null>(null);
  const [updatingRole, setUpdatingRole] = useState<{
    userId: string;
    role: AdminRole;
  } | null>(null);

  const fetchUsers = useCallback(
    async (silent = false): Promise<boolean> => {
      if (!silent) {
        setLoading(true);
        setError("");
      }

      try {
        const allUsers = await getAllUsers();
        setUsers(allUsers);
        return true;
      } catch (err) {
        console.error("Admin users error:", err);

        if (silent) {
          setNotice({
            type: "error",
            message: getErrorMessage(err, "Unable to refresh users."),
          });
        } else {
          setError(
            getErrorMessage(
              err,
              "Unable to load registered users. Please try again."
            )
          );
        }

        return false;
      } finally {
        if (!silent) setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const allUsers = await getAllUsers();

        if (cancelled) return;

        setUsers(allUsers);
      } catch (err) {
        console.error("Admin users error:", err);

        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Unable to load registered users. Please try again."
            )
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(null), 4500);

    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredUsers = useMemo(() => {
    const term = query.trim().toLowerCase();

    return users
      .filter((user) => {
        if (!term) return true;

        const haystack = [
          user.name,
          user.email,
          user._id,
          user.role,
          getRoleLabel(user.role),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(term);
      })
      .sort((a, b) => getDisplayName(a).localeCompare(getDisplayName(b)));
  }, [users, query]);

  const loadCustomerDetails = useCallback(async (customer: AdminUser) => {
    setDetailLoading(true);
    setDetailError("");

    try {
      const details = await getCustomerDetails(customer._id);
      setSelectedCustomer(details ?? customer);
    } catch (err) {
      console.error("Customer details error:", err);
      setDetailError(
        getErrorMessage(
          err,
          "Unable to load customer details. Please try again."
        )
      );
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const openCustomerDetails = (user: AdminUser) => {
    setDetailError("");

    if (user.role !== "Customer") {
      setDetailLoading(false);
      setSelectedCustomer(user);
      return;
    }

    setSelectedCustomer(user);
    void loadCustomerDetails(user);
  };

  const requestRoleChange = (user: AdminUser, nextRole: AdminRole) => {
    if (nextRole === user.role) return;

    setSelectedCustomer(null);
    setNotice(null);
    setPendingRoleChange({ user, nextRole });
  };

  const confirmRoleChange = async () => {
    if (!pendingRoleChange || updatingRole) return;

    const { user, nextRole } = pendingRoleChange;
    const userId = String(user._id);
    const name = getDisplayName(user);
    const previousRole = user.role;

    setUpdatingRole({ userId, role: nextRole });
    setNotice(null);

    try {
      await updateUserRole(userId, nextRole);

      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          String(currentUser._id) === userId
            ? { ...currentUser, role: nextRole }
            : currentUser
        )
      );
      setPendingRoleChange(null);
      setToast(
        `${name}'s role was changed from ${getRoleLabel(
          previousRole
        )} to ${getRoleLabel(nextRole)}.`
      );
    } catch (err) {
      console.error("User role update error:", err);
      setPendingRoleChange(null);
      setNotice({
        type: "error",
        message: getRoleChangeErrorMessage(err),
      });
    } finally {
      setUpdatingRole(null);
    }
  };

  const isUpdatingUser = (userId: string) =>
    updatingRole !== null && updatingRole.userId === String(userId);

  return (
    <DashboardLayout role="Admin">
      <div className="space-y-8">
        <PageHeader
          title="Manage Customers"
          description="View registered users, search by name or email, inspect individual accounts and manage roles."
        />

        {notice ? (
          <NoticeBanner notice={notice} onClose={() => setNotice(null)} />
        ) : null}

        <InfoBanner title="Role management">
          All registered users are listed with their current role. Role changes
          use the existing role management API and take effect immediately.
          Select a new role from the dropdown in the Role column to begin.
        </InfoBanner>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchUsers()} />
        ) : users.length === 0 ? (
          <EmptyState
            icon={<Users size={48} />}
            title="No Registered Users"
            description="No users are currently registered. New users will appear here after they register."
          />
        ) : (
          <>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="w-full lg:max-w-md">
                  <label
                    htmlFor="customer-search"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Search users
                  </label>
                  <SearchField
                    value={query}
                    onChange={setQuery}
                    placeholder="Search by name, email, or role..."
                    ariaLabel="Search registered users"
                  />
                </div>

                <p className="text-sm text-slate-400">
                  Showing {filteredUsers.length} of {users.length}{" "}
                  user{users.length === 1 ? "" : "s"}.
                </p>
              </div>
            </div>

            {filteredUsers.length === 0 ? (
              <EmptyState
                compact
                icon={<Users size={42} />}
                title="No Matching Users"
                description="No registered user matches your search by name, email, or role."
                action={
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="rounded-lg border border-teal-500/40 px-4 py-2 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10"
                  >
                    Clear Search
                  </button>
                }
              />
            ) : (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px] text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 text-sm text-slate-400">
                        <th className="px-4 py-4 font-medium">Customer</th>
                        <th className="px-4 py-4 font-medium">Role</th>
                        <th className="px-4 py-4 font-medium">Joined</th>
                        <th className="px-4 py-4 font-medium">Account ID</th>
                        <th className="px-4 py-4 text-right font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredUsers.map((user) => {
                        const updating = isUpdatingUser(user._id);

                        return (
                          <tr
                            key={user._id}
                            className="border-b border-zinc-800/70 text-sm last:border-0"
                          >
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-500/10">
                                  <UserCircle
                                    size={24}
                                    className="text-teal-400"
                                  />
                                </div>

                                <div className="min-w-0">
                                  <p className="break-words font-medium text-white">
                                    {getDisplayName(user)}
                                  </p>
                                  <p className="mt-0.5 break-all text-xs text-slate-400">
                                    {user.email || "Email not available"}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <RoleBadge role={user.role} />
                                {updating ? (
                                  <Loader2
                                    size={16}
                                    className="animate-spin text-teal-400"
                                    aria-label="Updating role"
                                  />
                                ) : null}
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 text-slate-300">
                              {formatDate(user.createdAt)}
                            </td>

                            <td className="px-4 py-4">
                              <span
                                className="text-slate-400"
                                title={String(user._id)}
                              >
                                #{shortId(user._id, 8)}
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex flex-wrap items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => openCustomerDetails(user)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/40 px-3 py-2 text-xs font-semibold text-teal-400 transition hover:bg-teal-500/10"
                                >
                                  View Details
                                </button>

                                <label className="sr-only" htmlFor={`role-${user._id}`}>
                                  Change role for {getDisplayName(user)}
                                </label>
                                <select
                                  id={`role-${user._id}`}
                                  aria-label={`Change role for ${getDisplayName(user)}`}
                                  value=""
                                  onChange={(event) => {
                                    const nextRole = event.target.value as AdminRole;
                                    if (nextRole) {
                                      requestRoleChange(user, nextRole);
                                    }
                                  }}
                                  disabled={updatingRole !== null}
                                  className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-semibold text-white outline-none transition focus:border-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <option value="" disabled>
                                    {updating ? "Updating..." : "Change Role"}
                                  </option>
                                  {ROLE_OPTIONS.map((role) => (
                                    <option
                                      key={role}
                                      value={role}
                                      disabled={role === user.role}
                                    >
                                      {role}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* Customer Details Modal */}
        <AdminModal
          open={Boolean(selectedCustomer)}
          onClose={() => {
            if (!updatingRole) setSelectedCustomer(null);
          }}
          title="Customer Details"
          description="Individual account information and role management."
          size="lg"
        >
          {selectedCustomer ? (
            detailLoading ? (
              <LoadingState className="min-h-48" />
            ) : detailError ? (
              <ErrorState
                message={detailError}
                onRetry={() => loadCustomerDetails(selectedCustomer)}
              />
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-5 sm:flex-row">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-teal-500/10">
                    <UserCircle size={42} className="text-teal-400" />
                  </div>

                  <div className="min-w-0 text-center sm:text-left">
                    <h3 className="break-words text-lg font-bold text-white">
                      {getDisplayName(selectedCustomer)}
                    </h3>
                    <p className="mt-1 break-all text-sm text-slate-400">
                      {selectedCustomer.email || "Email not available"}
                    </p>
                    <div className="mt-2 flex justify-center sm:justify-start">
                      <RoleBadge role={selectedCustomer.role} />
                    </div>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <InfoItem
                    icon={<UserCircle size={18} />}
                    label="Full Name"
                    value={getDisplayName(selectedCustomer)}
                  />

                  <InfoItem
                    icon={<Mail size={18} />}
                    label="Email Address"
                    value={selectedCustomer.email || "Not available"}
                    breakAll
                  />

                  <InfoItem
                    icon={<ShieldCheck size={18} />}
                    label="Account Role"
                    value={getRoleLabel(selectedCustomer.role)}
                  />

                  <InfoItem
                    icon={<CalendarDays size={18} />}
                    label="Account Created"
                    value={formatDateTime(selectedCustomer.createdAt)}
                  />

                  <div className="sm:col-span-2">
                    <InfoItem
                      icon={<Hash size={18} />}
                      label="Account ID"
                      value={String(selectedCustomer._id)}
                      breakAll
                    />
                  </div>
                </div>

                <div className="border-t border-zinc-800 pt-5">
                  <h3 className="text-base font-semibold text-white">
                    Change Account Role
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-400">
                    Choose a new role for this user. You will be asked to confirm
                    before the change is submitted.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {ROLE_OPTIONS.map((role) => {
                      const isCurrent = selectedCustomer.role === role;
                      const isUpdating =
                        updatingRole !== null &&
                        updatingRole.userId === String(selectedCustomer._id) &&
                        updatingRole.role === role;

                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => requestRoleChange(selectedCustomer, role)}
                          disabled={updatingRole !== null || isCurrent}
                          className="flex items-center justify-center gap-2 rounded-lg border border-teal-500/40 px-4 py-3 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isUpdating ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <ShieldCheck size={17} />
                          )}
                          {isCurrent ? `${role} (Current)` : `Change to ${role}`}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(null)}
                    disabled={updatingRole !== null}
                    className="mt-3 w-full rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-zinc-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            )
          ) : null}
        </AdminModal>

        {/* Role Change Confirmation Dialog */}
        <AdminModal
          open={Boolean(pendingRoleChange)}
          onClose={() => {
            if (!updatingRole) setPendingRoleChange(null);
          }}
          title="Confirm Role Change"
          description="This update changes the user's access immediately."
          size="sm"
          footer={
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingRoleChange(null)}
                disabled={Boolean(updatingRole)}
                className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-zinc-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmRoleChange()}
                disabled={Boolean(updatingRole)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updatingRole ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : null}
                {updatingRole ? "Updating..." : "Confirm Change"}
              </button>
            </div>
          }
        >
          {pendingRoleChange ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
                <p className="break-words font-medium text-white">
                  {getDisplayName(pendingRoleChange.user)}
                </p>
                <p className="mt-1 break-all text-sm text-slate-400">
                  {pendingRoleChange.user.email || "Email not available"}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                  <RoleBadge role={pendingRoleChange.user.role} />
                  <span aria-hidden="true">→</span>
                  <RoleBadge role={pendingRoleChange.nextRole} />
                </div>
              </div>

              <p className="text-sm leading-6 text-slate-300">
                Are you sure you want to change this user&apos;s role from{" "}
                <span className="font-semibold text-white">
                  {getRoleLabel(pendingRoleChange.user.role)}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-white">
                  {getRoleLabel(pendingRoleChange.nextRole)}
                </span>
                ?
              </p>

              {pendingRoleChange.nextRole === "Admin" ? (
                <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-300">
                  <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                  <p>
                    Admin access grants full platform management permissions.
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </AdminModal>

        {/* Success Toast */}
        {toast ? (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-[80] flex max-w-sm items-start gap-3 rounded-xl border border-teal-500/30 bg-zinc-900 px-4 py-3 text-sm text-teal-300 shadow-2xl"
          >
            <CheckCircle2
              size={19}
              className="mt-0.5 shrink-0 text-teal-400"
            />
            <p className="min-w-0 flex-1 break-words">{toast}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss success notification"
              className="shrink-0 text-teal-400/70 transition hover:text-teal-300"
            >
              <X size={16} />
            </button>
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
