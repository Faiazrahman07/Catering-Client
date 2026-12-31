"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  getAdminManagers,
  getManagerBookingsForAdmin,
  getManagerPackagesForAdmin,
  getAllUsers,
  updateManagerStatus,
  updateUserRole,
} from "@/components/dashboard/admin/api";
import type {
  AdminBooking,
  AdminPackage,
  AdminUser,
  NoticeMessage,
} from "@/components/dashboard/admin/types";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getDisplayName,
  getErrorMessage,
  shortId,
} from "@/components/dashboard/admin/utils";
import {
  ActiveStatusBadge,
  AdminModal,
  InfoBanner,
  RoleBadge,
  SearchField,
} from "@/components/dashboard/admin/ui";
import {
  BookingStatusBadge,
  EmptyState,
  ErrorState,
  InfoItem,
  LoadingState,
  NoticeBanner,
  PageHeader,
  PaymentStatusBadge,
} from "@/components/dashboard/manager/ui";
import {
  CalendarDays,
  Hash,
  Loader2,
  Mail,
  Package,
  ShieldCheck,
  UserPlus,
  UserX,
  UserCheck,
} from "lucide-react";

type DetailTab = "packages" | "bookings";

export default function AdminManagersPage() {
  const [managers, setManagers] = useState<AdminUser[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<NoticeMessage | null>(null);
  const [query, setQuery] = useState("");

  const [authorizeOpen, setAuthorizeOpen] = useState(false);
  const [candidateQuery, setCandidateQuery] = useState("");
  const [authorizingId, setAuthorizingId] = useState<string | null>(null);

  const [statusUpdating, setStatusUpdating] = useState<{
    id: string;
    isActive: boolean;
  } | null>(null);
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, boolean>
  >({});

  const [detailManager, setDetailManager] = useState<AdminUser | null>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>("packages");
  const [detailPackages, setDetailPackages] = useState<AdminPackage[]>([]);
  const [detailBookings, setDetailBookings] = useState<AdminBooking[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const fetchManagersData = useCallback(
    async (silent = false): Promise<boolean> => {
      if (!silent) {
        setLoading(true);
        setError("");
      }

      try {
        const [managersData, usersData] = await Promise.all([
          getAdminManagers(),
          getAllUsers(),
        ]);

        setManagers(managersData);
        setUsers(usersData);
        return true;
      } catch (err) {
        console.error("Admin managers error:", err);

        if (silent) {
          setNotice({
            type: "error",
            message: getErrorMessage(err, "Unable to refresh managers."),
          });
        } else {
          setError(
            getErrorMessage(
              err,
              "Unable to load catering managers. Please try again."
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
        const [managersData, usersData] = await Promise.all([
          getAdminManagers(),
          getAllUsers(),
        ]);

        if (cancelled) return;

        setManagers(managersData);
        setUsers(usersData);
      } catch (err) {
        console.error("Admin managers error:", err);

        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Unable to load catering managers. Please try again."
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

  const filteredManagers = useMemo(() => {
    const term = query.trim().toLowerCase();

    if (!term) return managers;

    return managers.filter((manager) => {
      const haystack = [
        manager.name,
        manager.email,
        manager._id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [managers, query]);

  const candidates = useMemo(() => {
    const term = candidateQuery.trim().toLowerCase();

    return users
      .filter((user) => user.role === "Customer")
      .filter((user) => {
        if (!term) return true;

        const haystack = [user.name, user.email, user._id]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(term);
      })
      .sort((a, b) => getDisplayName(a).localeCompare(getDisplayName(b)));
  }, [users, candidateQuery]);

  const loadManagerActivity = useCallback(async (manager: AdminUser) => {
    setDetailLoading(true);
    setDetailError("");
    setDetailPackages([]);
    setDetailBookings([]);

    try {
      const [packagesData, bookingsData] = await Promise.all([
        getManagerPackagesForAdmin(manager._id),
        getManagerBookingsForAdmin(manager._id),
      ]);

      setDetailPackages(packagesData);
      setDetailBookings(bookingsData);
    } catch (err) {
      console.error("Manager activity error:", err);
      setDetailError(
        getErrorMessage(
          err,
          "Unable to load manager packages and bookings. Please try again."
        )
      );
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const openManagerDetails = (manager: AdminUser, tab: DetailTab) => {
    setDetailManager(manager);
    setDetailTab(tab);
    void loadManagerActivity(manager);
  };

  const handleAuthorizeManager = async (user: AdminUser) => {
    const name = getDisplayName(user);

    const confirmed = window.confirm(
      `Authorize ${name} as a catering manager? Their role will change from Customer to Catering Manager immediately.`
    );

    if (!confirmed) return;

    setAuthorizingId(user._id);
    setNotice(null);

    try {
      await updateUserRole(user._id, "CateringManager");
      setAuthorizeOpen(false);
      setCandidateQuery("");
      await fetchManagersData(true);
      const successMessage = `${name} has been authorized as a catering manager.`;
      setNotice({ type: "success", message: successMessage });
      toast.success(successMessage);
    } catch (err) {
      console.error("Authorize manager error:", err);
      const message = getErrorMessage(err, "Unable to authorize this user.");
      setNotice({ type: "error", message });
      toast.error(message);
    } finally {
      setAuthorizingId(null);
    }
  };

  const handleStatusChange = async (
    manager: AdminUser,
    isActive: boolean
  ) => {
    const name = getDisplayName(manager);

    const confirmed = window.confirm(
      `${isActive ? "Activate" : "Deactivate"} ${name}'s catering manager account?`
    );

    if (!confirmed) return;

    setStatusUpdating({ id: manager._id, isActive });
    setNotice(null);

    try {
      await updateManagerStatus(manager._id, isActive);
      setStatusOverrides((previous) => ({
        ...previous,
        [manager._id]: isActive,
      }));
      const successMessage = `${name}'s manager account has been ${
        isActive ? "activated" : "deactivated"
      }.`;
      setNotice({ type: "success", message: successMessage });
      toast.success(successMessage);
    } catch (err) {
      console.error("Manager status update error:", err);
      const message = getErrorMessage(
        err,
        "Unable to update manager account status."
      );
      setNotice({ type: "error", message });
      toast.error(message);
    } finally {
      setStatusUpdating(null);
    }
  };

  return (
    <DashboardLayout role="Admin">
      <div className="space-y-8">
        <PageHeader
          title="Manage Catering Managers"
          description="View registered catering managers, authorize existing users, control account status and inspect manager activity."
          action={
            <button
              type="button"
              onClick={() => setAuthorizeOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              <UserPlus size={18} />
              Authorize Manager
            </button>
          }
        />

        {notice ? (
          <NoticeBanner notice={notice} onClose={() => setNotice(null)} />
        ) : null}

        <InfoBanner title="Existing API capabilities">
          New user accounts cannot be created directly through the existing
          backend APIs. Create an account through the existing registration
          flow, then authorize it as a manager here using the existing role
          management API. The managers list endpoint does not return the
          current active status, so status is only known after you activate or
          deactivate an account in this session.
        </InfoBanner>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchManagersData()} />
        ) : managers.length === 0 ? (
          <EmptyState
            icon={<ShieldCheck size={48} />}
            title="No Catering Managers Yet"
            description="No registered accounts currently have the Catering Manager role. Authorize an existing customer account to get started."
            action={
              <button
                type="button"
                onClick={() => setAuthorizeOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                <UserPlus size={17} />
                Authorize Manager
              </button>
            }
          />
        ) : (
          <>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="w-full lg:max-w-md">
                  <label
                    htmlFor="manager-search"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Search managers
                  </label>
                  <SearchField
                    value={query}
                    onChange={setQuery}
                    placeholder="Search by name, email or account ID..."
                    ariaLabel="Search catering managers"
                  />
                </div>

                <p className="text-sm text-slate-400">
                  Showing {filteredManagers.length} of {managers.length}{" "}
                  manager{managers.length === 1 ? "" : "s"}.
                </p>
              </div>
            </div>

            {filteredManagers.length === 0 ? (
              <EmptyState
                compact
                icon={<ShieldCheck size={42} />}
                title="No Matching Managers"
                description="No catering manager matches your current search."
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
              <div className="grid gap-5 xl:grid-cols-2">
                {filteredManagers.map((manager) => {
                  const name = getDisplayName(manager);
                  const knownStatus =
                    manager._id in statusOverrides
                      ? statusOverrides[manager._id]
                      : manager.isActive;

                  const activating =
                    statusUpdating?.id === manager._id &&
                    statusUpdating.isActive === true;
                  const deactivating =
                    statusUpdating?.id === manager._id &&
                    statusUpdating.isActive === false;
                  const busy = statusUpdating?.id === manager._id;

                  return (
                    <div
                      key={manager._id}
                      className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-teal-500/40"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="break-words text-xl font-bold text-white">
                            {name}
                          </h2>
                          <p className="mt-1 break-all text-sm text-slate-400">
                            {manager.email || "Email not available"}
                          </p>
                        </div>

                        <RoleBadge role={manager.role} />
                      </div>

                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <InfoItem
                          icon={<Hash size={18} />}
                          label="Account ID"
                          value={String(manager._id)}
                          breakAll
                        />

                        <InfoItem
                          icon={<CalendarDays size={18} />}
                          label="Registered On"
                          value={formatDate(manager.createdAt)}
                        />
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
                        <span className="text-xs uppercase tracking-wider text-slate-500">
                          Account Status
                        </span>

                        {typeof knownStatus === "boolean" ? (
                          <ActiveStatusBadge active={knownStatus} />
                        ) : (
                          <span className="inline-flex whitespace-nowrap rounded-full bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-slate-400">
                            Not provided by API
                          </span>
                        )}
                      </div>

                      <div className="mt-5 grid gap-2 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() =>
                            openManagerDetails(manager, "packages")
                          }
                          className="flex items-center justify-center gap-2 rounded-lg border border-teal-500/40 px-4 py-2.5 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10"
                        >
                          <Package size={17} />
                          View Packages
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            openManagerDetails(manager, "bookings")
                          }
                          className="flex items-center justify-center gap-2 rounded-lg border border-teal-500/40 px-4 py-2.5 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10"
                        >
                          <CalendarDays size={17} />
                          View Bookings
                        </button>
                      </div>

                      <div className="mt-2 grid gap-2 border-t border-zinc-800 pt-5 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(manager, true)}
                          disabled={busy || knownStatus === true}
                          className="flex items-center justify-center gap-2 rounded-lg border border-green-500/30 px-4 py-2.5 text-sm font-semibold text-green-400 transition hover:bg-green-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {activating ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <UserCheck size={17} />
                          )}
                          Activate
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(manager, false)}
                          disabled={busy || knownStatus === false}
                          className="flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {deactivating ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <UserX size={17} />
                          )}
                          Deactivate
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Authorize Manager Modal */}
        <AdminModal
          open={authorizeOpen}
          onClose={() => {
            if (!authorizingId) {
              setAuthorizeOpen(false);
              setCandidateQuery("");
            }
          }}
          title="Authorize Catering Manager"
          description="Promote an existing registered customer account to the Catering Manager role."
          size="lg"
        >
          <div className="space-y-5">
            <InfoBanner title="Account creation">
              The existing backend does not provide an admin endpoint to create
              a new user account. Ask the person to register through the
              existing registration flow, then authorize their account here.
            </InfoBanner>

            <SearchField
              value={candidateQuery}
              onChange={setCandidateQuery}
              placeholder="Search registered customers..."
              ariaLabel="Search customers to authorize"
            />

            {candidates.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-700 px-6 py-10 text-center">
                <ShieldCheck
                  size={38}
                  className="mx-auto text-slate-600"
                />
                <h3 className="mt-4 font-semibold text-white">
                  No Customers Available
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  {candidateQuery.trim()
                    ? "No customer account matches your search."
                    : "All registered customer accounts have already been authorized or no customer accounts exist yet."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {candidates.map((user) => {
                  const busy = authorizingId === user._id;

                  return (
                    <div
                      key={user._id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="break-words font-semibold text-white">
                          {getDisplayName(user)}
                        </p>
                        <p className="mt-1 break-all text-sm text-slate-400">
                          {user.email || "Email not available"}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <RoleBadge role={user.role} />
                          <span className="text-xs text-slate-500">
                            Joined {formatDate(user.createdAt)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAuthorizeManager(user)}
                        disabled={authorizingId !== null}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {busy ? (
                          <Loader2 size={17} className="animate-spin" />
                        ) : (
                          <UserPlus size={17} />
                        )}
                        {busy ? "Authorizing..." : "Authorize Manager"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </AdminModal>

        {/* Manager Activity Modal */}
        <AdminModal
          open={Boolean(detailManager)}
          onClose={() => setDetailManager(null)}
          title={
            detailManager
              ? `${getDisplayName(detailManager)} — Manager Details`
              : "Manager Details"
          }
          description="Inspect the manager account and the packages and bookings associated with it."
          size="xl"
        >
          {detailManager ? (
            <div className="space-y-6">
              <div className="grid gap-5 rounded-xl border border-zinc-800 bg-zinc-950/60 p-5 sm:grid-cols-2">
                <InfoItem
                  icon={<Mail size={18} />}
                  label="Email Address"
                  value={detailManager.email || "Not available"}
                  breakAll
                />

                <InfoItem
                  icon={<ShieldCheck size={18} />}
                  label="Role"
                  value="Catering Manager"
                />

                <InfoItem
                  icon={<Hash size={18} />}
                  label="Account ID"
                  value={String(detailManager._id)}
                  breakAll
                />

                <InfoItem
                  icon={<CalendarDays size={18} />}
                  label="Registered On"
                  value={formatDateTime(detailManager.createdAt)}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDetailTab("packages")}
                  className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                    detailTab === "packages"
                      ? "border-teal-500/40 bg-teal-500/10 text-teal-400"
                      : "border-zinc-800 bg-zinc-950/60 text-slate-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  Packages
                  {!detailLoading && !detailError
                    ? ` (${detailPackages.length})`
                    : ""}
                </button>

                <button
                  type="button"
                  onClick={() => setDetailTab("bookings")}
                  className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                    detailTab === "bookings"
                      ? "border-teal-500/40 bg-teal-500/10 text-teal-400"
                      : "border-zinc-800 bg-zinc-950/60 text-slate-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  Bookings
                  {!detailLoading && !detailError
                    ? ` (${detailBookings.length})`
                    : ""}
                </button>
              </div>

              {detailLoading ? (
                <LoadingState className="min-h-48" />
              ) : detailError ? (
                <ErrorState
                  message={detailError}
                  onRetry={() => loadManagerActivity(detailManager)}
                />
              ) : detailTab === "packages" ? (
                detailPackages.length === 0 ? (
                  <EmptyState
                    compact
                    icon={<Package size={40} />}
                    title="No Packages"
                    description="This manager has not created any catering packages yet."
                  />
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {detailPackages.map((pkg) => (
                      <div
                        key={pkg._id}
                        className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="min-w-0 break-words font-semibold text-white">
                            {pkg.name}
                          </h3>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              pkg.isAvailable
                                ? "bg-teal-500/10 text-teal-400"
                                : "bg-red-500/10 text-red-400"
                            }`}
                          >
                            {pkg.isAvailable ? "Available" : "Unavailable"}
                          </span>
                        </div>

                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">
                          {pkg.description}
                        </p>

                        <div className="mt-4 space-y-1.5 text-sm text-slate-300">
                          <p>
                            Price:{" "}
                            <span className="font-semibold text-teal-400">
                              {formatCurrency(pkg.pricePerPerson)}
                            </span>{" "}
                            per person
                          </p>
                          <p>
                            Guests: {pkg.minGuests} - {pkg.maxGuests}
                          </p>
                          <p>
                            Menu items:{" "}
                            {Array.isArray(pkg.menuItems)
                              ? pkg.menuItems.length
                              : 0}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : detailBookings.length === 0 ? (
                <EmptyState
                  compact
                  icon={<CalendarDays size={40} />}
                  title="No Bookings"
                  description="No customer bookings are currently associated with this manager."
                />
              ) : (
                <div className="overflow-x-auto rounded-xl border border-zinc-800">
                  <table className="w-full min-w-[720px] text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 bg-zinc-950/60 text-sm text-slate-400">
                        <th className="px-4 py-3 font-medium">Booking ID</th>
                        <th className="px-4 py-3 font-medium">Event Date</th>
                        <th className="px-4 py-3 font-medium">Guests</th>
                        <th className="px-4 py-3 font-medium">Total</th>
                        <th className="px-4 py-3 font-medium">Booking</th>
                        <th className="px-4 py-3 font-medium">Payment</th>
                      </tr>
                    </thead>

                    <tbody>
                      {detailBookings.map((booking) => (
                        <tr
                          key={booking._id}
                          className="border-b border-zinc-800/70 text-sm last:border-0"
                        >
                          <td className="px-4 py-3 font-medium text-white">
                            #{shortId(booking._id, 8)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-slate-300">
                            {formatDate(booking.eventDate)}
                          </td>
                          <td className="px-4 py-3 text-slate-300">
                            {booking.guestCount}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-slate-300">
                            {formatCurrency(booking.totalAmount)}
                          </td>
                          <td className="px-4 py-3">
                            <BookingStatusBadge
                              status={booking.bookingStatus}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <PaymentStatusBadge
                              status={booking.paymentStatus}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}
        </AdminModal>
      </div>
    </DashboardLayout>
  );
}
