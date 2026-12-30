"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  getAdminBookings,
  getAdminManagers,
  getAllPlatformPackages,
  getAllUsers,
} from "@/components/dashboard/admin/api";
import type {
  AdminBooking,
  AdminPackage,
  AdminUser,
} from "@/components/dashboard/admin/types";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getBookingFlags,
  getDisplayName,
  getErrorMessage,
  shortId,
  toDateKey,
} from "@/components/dashboard/admin/utils";
import {
  AdminModal,
  InfoBanner,
  SearchField,
  adminInputClass,
  adminLabelClass,
  adminSelectClass,
} from "@/components/dashboard/admin/ui";
import {
  BookingStatusBadge,
  EmptyState,
  ErrorState,
  InfoItem,
  LoadingState,
  PageHeader,
  PaymentStatusBadge,
} from "@/components/dashboard/manager/ui";
import {
  AlertCircle,
  CalendarDays,
  CreditCard,
  FileText,
  Filter,
  Flag,
  Hash,
  MapPin,
  Package,
  User,
  UserCircle,
  Users,
} from "lucide-react";

type ManagerOption = [string, string];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [managers, setManagers] = useState<AdminUser[]>([]);
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [managerFilter, setManagerFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [bookingFilter, setBookingFilter] = useState("All");

  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(
    null
  );

  const fetchBookingsData = useCallback(
    async (silent = false): Promise<boolean> => {
      if (!silent) {
        setLoading(true);
        setError("");
      }

      try {
        const [bookingsData, usersData, managersData] = await Promise.all([
          getAdminBookings(),
          getAllUsers(),
          getAdminManagers(),
        ]);

        const packagesData = await getAllPlatformPackages(managersData);

        setBookings(bookingsData);
        setUsers(usersData);
        setManagers(managersData);
        setPackages(packagesData);
        return true;
      } catch (err) {
        console.error("Admin bookings error:", err);

        if (!silent) {
          setError(
            getErrorMessage(
              err,
              "Unable to load bookings. Please try again."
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
        const [bookingsData, usersData, managersData] = await Promise.all([
          getAdminBookings(),
          getAllUsers(),
          getAdminManagers(),
        ]);

        const packagesData = await getAllPlatformPackages(managersData);

        if (cancelled) return;

        setBookings(bookingsData);
        setUsers(usersData);
        setManagers(managersData);
        setPackages(packagesData);
      } catch (err) {
        console.error("Admin bookings error:", err);

        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Unable to load bookings. Please try again."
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

  const usersMap = useMemo(() => {
    return new Map(users.map((user) => [String(user._id), user]));
  }, [users]);

  const packagesMap = useMemo(() => {
    return new Map(packages.map((pkg) => [String(pkg._id), pkg]));
  }, [packages]);

  const managerOptions = useMemo<ManagerOption[]>(() => {
    const options = new Map<string, string>();

    managers.forEach((manager) => {
      options.set(String(manager._id), getDisplayName(manager));
    });

    bookings.forEach((booking) => {
      const id = booking.managerId ? String(booking.managerId) : "";

      if (id && !options.has(id)) {
        const user = usersMap.get(id);
        options.set(
          id,
          user
            ? getDisplayName(user, id)
            : `Unknown manager (${shortId(id, 8)})`
        );
      }
    });

    if (bookings.some((booking) => !booking.managerId)) {
      options.set("__unassigned__", "Unassigned manager");
    }

    return Array.from(options.entries());
  }, [managers, bookings, usersMap]);

  const paymentStatusOptions = useMemo(() => {
    const statuses = new Set([
      "Paid",
      "Unpaid",
      "Pending",
      "Failed",
      "Refunded",
    ]);

    bookings.forEach((booking) => {
      if (booking.paymentStatus) statuses.add(booking.paymentStatus);
    });

    return Array.from(statuses);
  }, [bookings]);

  const bookingStatusOptions = useMemo(() => {
    const statuses = new Set([
      "Pending",
      "Confirmed",
      "Preparation",
      "In Progress",
      "Completed",
      "Rejected",
      "Cancelled",
    ]);

    bookings.forEach((booking) => {
      if (booking.bookingStatus) statuses.add(booking.bookingStatus);
    });

    return Array.from(statuses);
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const term = query.trim().toLowerCase();

    return [...bookings]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .filter((booking) => {
        if (
          bookingFilter !== "All" &&
          booking.bookingStatus !== bookingFilter
        ) {
          return false;
        }

        if (
          paymentFilter !== "All" &&
          booking.paymentStatus !== paymentFilter
        ) {
          return false;
        }

        if (managerFilter === "__unassigned__") {
          if (booking.managerId) return false;
        } else if (
          managerFilter !== "All" &&
          String(booking.managerId || "") !== managerFilter
        ) {
          return false;
        }

        if (
          dateFilter &&
          toDateKey(booking.eventDate) !== dateFilter
        ) {
          return false;
        }

        if (!term) return true;

        const customer = usersMap.get(String(booking.customerId));
        const haystack = [
          customer?.name,
          customer?.email,
          booking.customerId,
          booking._id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(term);
      });
  }, [
    bookings,
    query,
    bookingFilter,
    paymentFilter,
    managerFilter,
    dateFilter,
    usersMap,
  ]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    managerFilter !== "All" ||
    dateFilter.length > 0 ||
    paymentFilter !== "All" ||
    bookingFilter !== "All";

  const clearFilters = () => {
    setQuery("");
    setManagerFilter("All");
    setDateFilter("");
    setPaymentFilter("All");
    setBookingFilter("All");
  };

  const getFlagsForBooking = (booking: AdminBooking) => {
    return getBookingFlags(
      booking,
      packagesMap.get(String(booking.packageId))
    );
  };

  const getCustomerLabel = (booking: AdminBooking) => {
    return getDisplayName(
      usersMap.get(String(booking.customerId)),
      booking.customerId
    );
  };

  const getManagerLabel = (booking: AdminBooking) => {
    if (!booking.managerId) return "Unassigned";

    const manager = usersMap.get(String(booking.managerId));

    return manager
      ? getDisplayName(manager, booking.managerId)
      : `Unknown manager (${shortId(booking.managerId, 8)})`;
  };

  return (
    <DashboardLayout role="Admin">
      <div className="space-y-8">
        <PageHeader
          title="Manage All Bookings"
          description="Search and filter every booking across the platform, inspect complete booking details and review payment statuses and derived data flags."
        />

        <InfoBanner title="Read-only booking view & data flags">
          Booking records come from the existing admin bookings API. The
          backend does not expose a report or issue field and restricts booking
          status updates to the assigned CateringManager, so this page is
          read-only. Data flags are derived only from existing booking fields:
          overdue active events, guest counts outside package limits, booking
          total mismatches, missing managers and completed bookings with unpaid
          balances.
        </InfoBanner>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchBookingsData()} />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={<CalendarDays size={48} />}
            title="No Bookings Found"
            description="Customer bookings across the platform will appear here once they are created."
          />
        ) : (
          <>
            {/* Search & Filters */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <div>
                  <label htmlFor="booking-search" className={adminLabelClass}>
                    Search by customer
                  </label>
                  <SearchField
                    value={query}
                    onChange={setQuery}
                    placeholder="Customer name, email or booking ID..."
                    ariaLabel="Search bookings by customer"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-manager-filter"
                    className={adminLabelClass}
                  >
                    Catering Manager
                  </label>
                  <select
                    id="booking-manager-filter"
                    value={managerFilter}
                    onChange={(event) => setManagerFilter(event.target.value)}
                    className={adminSelectClass}
                  >
                    <option value="All">All Managers</option>
                    {managerOptions.map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-date-filter"
                    className={adminLabelClass}
                  >
                    Event Date
                  </label>
                  <input
                    id="booking-date-filter"
                    type="date"
                    value={dateFilter}
                    onChange={(event) => setDateFilter(event.target.value)}
                    className={adminInputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-payment-filter"
                    className={adminLabelClass}
                  >
                    Payment Status
                  </label>
                  <select
                    id="booking-payment-filter"
                    value={paymentFilter}
                    onChange={(event) => setPaymentFilter(event.target.value)}
                    className={adminSelectClass}
                  >
                    <option value="All">All Payment Statuses</option>
                    {paymentStatusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-status-filter"
                    className={adminLabelClass}
                  >
                    Booking Status
                  </label>
                  <select
                    id="booking-status-filter"
                    value={bookingFilter}
                    onChange={(event) => setBookingFilter(event.target.value)}
                    className={adminSelectClass}
                  >
                    <option value="All">All Booking Statuses</option>
                    {bookingStatusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-3 border-t border-zinc-800 pt-4 sm:flex-row sm:items-center">
                <p className="text-sm text-slate-400">
                  Showing {filteredBookings.length} of {bookings.length}{" "}
                  booking{bookings.length === 1 ? "" : "s"}.
                </p>

                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex w-fit items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-teal-500/40 hover:text-teal-400"
                  >
                    Clear Filters
                  </button>
                ) : null}
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <EmptyState
                compact
                icon={<Filter size={42} />}
                title="No Matching Bookings"
                description="No booking matches the current search, manager, date, payment or booking status filters."
                action={
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="rounded-lg border border-teal-500/40 px-4 py-2 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10"
                  >
                    Clear Filters
                  </button>
                }
              />
            ) : (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1350px] text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 text-sm text-slate-400">
                        <th className="px-4 py-4 font-medium">Booking ID</th>
                        <th className="px-4 py-4 font-medium">Customer</th>
                        <th className="px-4 py-4 font-medium">Manager</th>
                        <th className="px-4 py-4 font-medium">Package</th>
                        <th className="px-4 py-4 font-medium">Event Date</th>
                        <th className="px-4 py-4 font-medium">Amount</th>
                        <th className="px-4 py-4 font-medium">
                          Booking Status
                        </th>
                        <th className="px-4 py-4 font-medium">
                          Payment Status
                        </th>
                        <th className="px-4 py-4 font-medium">Flags</th>
                        <th className="px-4 py-4 font-medium">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredBookings.map((booking) => {
                        const customer = usersMap.get(
                          String(booking.customerId)
                        );
                        const pkg = packagesMap.get(
                          String(booking.packageId)
                        );
                        const flags = getFlagsForBooking(booking);

                        return (
                          <tr
                            key={booking._id}
                            className="border-b border-zinc-800/70 align-top text-sm last:border-0"
                          >
                            <td className="px-4 py-4 font-medium text-white">
                              #{shortId(booking._id, 8)}
                            </td>

                            <td className="px-4 py-4">
                              <p className="max-w-[180px] break-words text-slate-200">
                                {getCustomerLabel(booking)}
                              </p>
                              {customer?.email ? (
                                <p className="mt-0.5 max-w-[180px] break-all text-xs text-slate-500">
                                  {customer.email}
                                </p>
                              ) : null}
                            </td>

                            <td className="px-4 py-4">
                              <p className="max-w-[170px] break-words text-slate-300">
                                {getManagerLabel(booking)}
                              </p>
                            </td>

                            <td className="px-4 py-4">
                              <p className="max-w-[180px] break-words text-slate-300">
                                {pkg?.name ||
                                  `Package #${shortId(
                                    booking.packageId,
                                    6
                                  )}`}
                              </p>
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 text-slate-300">
                              {formatDate(booking.eventDate)}
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 font-medium text-white">
                              {formatCurrency(booking.totalAmount)}
                            </td>

                            <td className="px-4 py-4">
                              <BookingStatusBadge
                                status={booking.bookingStatus}
                              />
                            </td>

                            <td className="px-4 py-4">
                              <PaymentStatusBadge
                                status={booking.paymentStatus}
                              />
                            </td>

                            <td className="px-4 py-4">
                              {flags.length > 0 ? (
                                <span
                                  title={flags.join(" ")}
                                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-yellow-500/10 px-2.5 py-1.5 text-xs font-semibold text-yellow-400"
                                >
                                  <Flag size={13} />
                                  {flags.length}
                                </span>
                              ) : (
                                <span className="text-xs text-slate-600">
                                  None
                                </span>
                              )}
                            </td>

                            <td className="px-4 py-4">
                              <button
                                type="button"
                                onClick={() => setSelectedBooking(booking)}
                                className="inline-flex items-center justify-center rounded-lg border border-teal-500/40 px-3 py-2 text-xs font-semibold text-teal-400 transition hover:bg-teal-500/10"
                              >
                                View Details
                              </button>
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

        {/* Booking Details Modal */}
        <AdminModal
          open={Boolean(selectedBooking)}
          onClose={() => setSelectedBooking(null)}
          title={
            selectedBooking
              ? `Booking #${shortId(selectedBooking._id, 8)} Details`
              : "Booking Details"
          }
          description="Complete booking information from the existing admin bookings API."
          size="xl"
        >
          {selectedBooking ? (
            <BookingDetailsContent
              booking={selectedBooking}
              customer={usersMap.get(String(selectedBooking.customerId))}
              manager={
                selectedBooking.managerId
                  ? usersMap.get(String(selectedBooking.managerId))
                  : undefined
              }
              pkg={packagesMap.get(String(selectedBooking.packageId))}
              flags={getFlagsForBooking(selectedBooking)}
            />
          ) : null}
        </AdminModal>
      </div>
    </DashboardLayout>
  );
}

function BookingDetailsContent({
  booking,
  customer,
  manager,
  pkg,
  flags,
}: {
  booking: AdminBooking;
  customer?: AdminUser;
  manager?: AdminUser;
  pkg?: AdminPackage;
  flags: string[];
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Booking ID
            </p>
            <p className="mt-2 break-all text-lg font-bold text-white">
              #{booking._id}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <BookingStatusBadge status={booking.bookingStatus} />
            <PaymentStatusBadge status={booking.paymentStatus} />
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <InfoItem
          icon={<User size={18} />}
          label="Customer"
          value={getDisplayName(customer, booking.customerId)}
        />

        <InfoItem
          icon={<UserCircle size={18} />}
          label="Customer Email"
          value={customer?.email || "Not available"}
          breakAll
        />

        <InfoItem
          icon={<Hash size={18} />}
          label="Customer ID"
          value={String(booking.customerId || "Not available")}
          breakAll
        />

        <InfoItem
          icon={<UserCircle size={18} />}
          label="Catering Manager"
          value={
            booking.managerId
              ? getDisplayName(manager, booking.managerId)
              : "Unassigned"
          }
        />

        <InfoItem
          icon={<Hash size={18} />}
          label="Manager ID"
          value={
            booking.managerId ? String(booking.managerId) : "Not assigned"
          }
          breakAll
        />

        <InfoItem
          icon={<Package size={18} />}
          label="Package"
          value={
            pkg?.name ||
            `Package #${shortId(booking.packageId, 8)}`
          }
        />

        <InfoItem
          icon={<Hash size={18} />}
          label="Package ID"
          value={String(booking.packageId || "Not available")}
          breakAll
        />

        <InfoItem
          icon={<CalendarDays size={18} />}
          label="Event Date"
          value={formatDate(booking.eventDate)}
        />

        <InfoItem
          icon={<MapPin size={18} />}
          label="Event Location"
          value={booking.eventLocation || "Not provided"}
        />

        <InfoItem
          icon={<Users size={18} />}
          label="Guest Count"
          value={`${booking.guestCount} Guests`}
        />

        <InfoItem
          icon={<CreditCard size={18} />}
          label="Price Per Person"
          value={formatCurrency(booking.pricePerPerson)}
        />

        <InfoItem
          icon={<CreditCard size={18} />}
          label="Total Amount"
          value={formatCurrency(booking.totalAmount)}
        />

        <InfoItem
          icon={<FileText size={18} />}
          label="Booking Created"
          value={formatDateTime(booking.createdAt)}
        />

        <InfoItem
          icon={<FileText size={18} />}
          label="Last Updated"
          value={formatDateTime(booking.updatedAt)}
        />
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5">
        <h3 className="text-base font-semibold text-white">
          Special Requirements
        </h3>
        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
          {booking.specialRequirements?.trim() ||
            "No special requirements provided."}
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5">
        <h3 className="flex items-center gap-2 text-base font-semibold text-white">
          <Flag size={18} className="text-yellow-400" />
          Derived Data Flags
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Computed from existing booking fields only. The backend does not
          provide a report or issue flag field.
        </p>

        {flags.length === 0 ? (
          <p className="mt-4 rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
            No data anomalies detected for this booking.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {flags.map((flag) => (
              <li
                key={flag}
                className="flex items-start gap-2.5 rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-3 text-sm text-yellow-300"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
