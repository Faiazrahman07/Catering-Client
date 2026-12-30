"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  getAdminBookings,
  getAdminPayments,
  getAllUsers,
} from "@/components/dashboard/admin/api";
import type {
  AdminBooking,
  AdminPayment,
  AdminUser,
} from "@/components/dashboard/admin/types";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getDisplayName,
  getErrorMessage,
  getPaymentMethod,
  shortId,
} from "@/components/dashboard/admin/utils";
import {
  AdminModal,
  InfoBanner,
  SearchField,
} from "@/components/dashboard/admin/ui";
import {
  EmptyState,
  ErrorState,
  InfoItem,
  LoadingState,
  PageHeader,
  PaymentStatusBadge,
  StatCard,
} from "@/components/dashboard/manager/ui";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Filter,
  Hash,
  Receipt,
  RefreshCw,
  User,
  UserCircle,
  XCircle,
} from "lucide-react";

const TRANSACTION_FILTERS = [
  { value: "All", label: "All Transactions" },
  { value: "Paid", label: "Successful" },
  { value: "Pending", label: "Pending" },
  { value: "Failed", label: "Failed" },
  { value: "Refunded", label: "Refunded" },
];

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedPayment, setSelectedPayment] =
    useState<AdminPayment | null>(null);

  const fetchTransactionsData = useCallback(
    async (silent = false): Promise<boolean> => {
      if (!silent) {
        setLoading(true);
        setError("");
      }

      try {
        const [paymentsData, bookingsData, usersData] = await Promise.all([
          getAdminPayments(),
          getAdminBookings(),
          getAllUsers(),
        ]);

        setPayments(paymentsData);
        setBookings(bookingsData);
        setUsers(usersData);
        return true;
      } catch (err) {
        console.error("Admin transactions error:", err);

        if (!silent) {
          setError(
            getErrorMessage(
              err,
              "Unable to load payment transactions. Please try again."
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
        const [paymentsData, bookingsData, usersData] = await Promise.all([
          getAdminPayments(),
          getAdminBookings(),
          getAllUsers(),
        ]);

        if (cancelled) return;

        setPayments(paymentsData);
        setBookings(bookingsData);
        setUsers(usersData);
      } catch (err) {
        console.error("Admin transactions error:", err);

        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Unable to load payment transactions. Please try again."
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

  const bookingsMap = useMemo(() => {
    return new Map(bookings.map((booking) => [String(booking._id), booking]));
  }, [bookings]);

  const getRelatedBooking = (payment: AdminPayment): AdminBooking | undefined => {
    return bookingsMap.get(String(payment.bookingId));
  };

  const getPaymentCustomerId = (payment: AdminPayment): string => {
    const booking = getRelatedBooking(payment);
    return String(payment.customerId || booking?.customerId || "");
  };

  const getPaymentManagerId = (payment: AdminPayment): string => {
    const booking = getRelatedBooking(payment);
    return String(payment.managerId || booking?.managerId || "");
  };

  const getPaymentCustomer = (payment: AdminPayment): AdminUser | undefined => {
    const id = getPaymentCustomerId(payment);
    return id ? usersMap.get(id) : undefined;
  };

  const getPaymentManager = (payment: AdminPayment): AdminUser | undefined => {
    const id = getPaymentManagerId(payment);
    return id ? usersMap.get(id) : undefined;
  };

  const paidPayments = payments.filter((payment) => payment.status === "Paid");
  const totalRevenue = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );
  const successfulCount = paidPayments.length;
  const pendingCount = payments.filter(
    (payment) => payment.status === "Pending"
  ).length;
  const failedCount = payments.filter(
    (payment) => payment.status === "Failed"
  ).length;
  const refundedCount = payments.filter(
    (payment) => payment.status === "Refunded"
  ).length;

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: payments.length,
      Paid: 0,
      Pending: 0,
      Failed: 0,
      Refunded: 0,
    };

    payments.forEach((payment) => {
      counts[payment.status] = (counts[payment.status] || 0) + 1;
    });

    return counts;
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const term = query.trim().toLowerCase();

    return payments.filter((payment) => {
      if (statusFilter !== "All" && payment.status !== statusFilter) {
        return false;
      }

      if (!term) return true;

      const booking = bookingsMap.get(String(payment.bookingId));
      const customerId = String(
        payment.customerId || booking?.customerId || ""
      );
      const managerId = String(payment.managerId || booking?.managerId || "");
      const customer = usersMap.get(customerId);
      const manager = usersMap.get(managerId);

      const haystack = [
        payment.transactionId,
        payment._id,
        payment.bookingId,
        payment.status,
        getPaymentMethod(payment),
        customer?.name,
        customer?.email,
        manager?.name,
        manager?.email,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [payments, statusFilter, query, bookingsMap, usersMap]);

  const completedUnpaidBookings = useMemo(() => {
    return bookings
      .filter(
        (booking) =>
          booking.bookingStatus === "Completed" &&
          booking.paymentStatus !== "Paid"
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [bookings]);

  const getCustomerLabel = (payment: AdminPayment) => {
    const id = getPaymentCustomerId(payment);
    const customer = getPaymentCustomer(payment);

    return {
      name: getDisplayName(customer, id || undefined),
      email: customer?.email || "Email not available",
    };
  };

  const getManagerLabel = (payment: AdminPayment) => {
    const id = getPaymentManagerId(payment);
    const manager = getPaymentManager(payment);

    return {
      name: getDisplayName(manager, id || undefined),
      email: manager?.email || "Email not available",
    };
  };

  return (
    <DashboardLayout role="Admin">
      <div className="space-y-8">
        <PageHeader
          title="Manage Transactions"
          description="Monitor all Stripe payment transactions, platform revenue, transaction statuses and completed bookings awaiting payment."
        />

        {loading ? (
          <LoadingState className="min-h-48" />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => fetchTransactionsData()}
          />
        ) : (
          <>
            {/* Statistics */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                title="Total Platform Revenue"
                value={formatCurrency(totalRevenue)}
                icon={<CreditCard size={23} />}
              />

              <StatCard
                title="Total Transactions"
                value={payments.length.toString()}
                icon={<Receipt size={23} />}
              />

              <StatCard
                title="Successful Transactions"
                value={successfulCount.toString()}
                icon={<CheckCircle2 size={23} />}
              />

              <StatCard
                title="Pending Transactions"
                value={pendingCount.toString()}
                icon={<Clock size={23} />}
              />

              <StatCard
                title="Failed Transactions"
                value={failedCount.toString()}
                icon={<XCircle size={23} />}
              />

              <StatCard
                title="Refunded Transactions"
                value={refundedCount.toString()}
                icon={<RefreshCw size={23} />}
              />
            </div>

            <InfoBanner title="Stripe payment records are read-only">
              Payment and booking payment statuses are controlled by the
              existing Stripe verification and webhook flow. Admins can review
              transactions and revenue here but cannot manually change payment
              statuses. The existing payment API does not store a separate
              payment method field, so Stripe is shown when Stripe session or
              payment intent identifiers are present; otherwise the method is
              shown as &quot;Not recorded&quot;.
            </InfoBanner>

            {/* Completed Bookings Awaiting Payment */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Completed Bookings with Pending Customer Payments
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Completed events where the customer has not completed
                    payment yet.
                  </p>
                </div>

                <span
                  className={`inline-flex w-fit whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                    completedUnpaidBookings.length > 0
                      ? "bg-yellow-500/10 text-yellow-400"
                      : "bg-green-500/10 text-green-400"
                  }`}
                >
                  {completedUnpaidBookings.length} awaiting payment
                </span>
              </div>

              {completedUnpaidBookings.length === 0 ? (
                <div className="mt-5 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                  All completed bookings currently have payment status Paid.
                </div>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 text-sm text-slate-400">
                        <th className="px-4 py-3 font-medium">Booking ID</th>
                        <th className="px-4 py-3 font-medium">Customer</th>
                        <th className="px-4 py-3 font-medium">Event Date</th>
                        <th className="px-4 py-3 font-medium">Total Amount</th>
                        <th className="px-4 py-3 font-medium">
                          Booking Status
                        </th>
                        <th className="px-4 py-3 font-medium">
                          Payment Status
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {completedUnpaidBookings.map((booking) => {
                        const customer = usersMap.get(
                          String(booking.customerId)
                        );

                        return (
                          <tr
                            key={booking._id}
                            className="border-b border-zinc-800/70 text-sm last:border-0"
                          >
                            <td className="px-4 py-4 font-medium text-white">
                              #{shortId(booking._id, 8)}
                            </td>

                            <td className="px-4 py-4">
                              <p className="max-w-[200px] break-words text-slate-200">
                                {getDisplayName(customer, booking.customerId)}
                              </p>
                              {customer?.email ? (
                                <p className="mt-0.5 max-w-[200px] break-all text-xs text-slate-500">
                                  {customer.email}
                                </p>
                              ) : null}
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 text-slate-300">
                              {formatDate(booking.eventDate)}
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 font-medium text-white">
                              {formatCurrency(booking.totalAmount)}
                            </td>

                            <td className="px-4 py-4">
                              <span className="inline-flex whitespace-nowrap rounded-full bg-green-500/10 px-3 py-1.5 text-xs font-semibold text-green-400">
                                {booking.bookingStatus}
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              <PaymentStatusBadge
                                status={booking.paymentStatus}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Transaction History */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Payment Transactions
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  All payment transactions across the platform, ordered by
                  creation date.
                </p>
              </div>

              {payments.length === 0 ? (
                <div className="mt-8">
                  <EmptyState
                    compact
                    icon={<CreditCard size={42} />}
                    title="No Payment Transactions"
                    description="Customer payment transactions will appear here after they initiate payment through Stripe."
                  />
                </div>
              ) : (
                <>
                  <div className="mt-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                    <div className="w-full lg:max-w-md">
                      <label
                        htmlFor="transaction-search"
                        className="mb-2 block text-sm font-medium text-slate-300"
                      >
                        Search transactions
                      </label>
                      <SearchField
                        value={query}
                        onChange={setQuery}
                        placeholder="Transaction, customer, manager, booking..."
                        ariaLabel="Search payment transactions"
                      />
                    </div>

                    <p className="text-sm text-slate-400">
                      Showing {filteredPayments.length} of {payments.length}{" "}
                      transaction{payments.length === 1 ? "" : "s"}.
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {TRANSACTION_FILTERS.map((filter) => {
                      const active = statusFilter === filter.value;
                      const count = statusCounts[filter.value] || 0;

                      return (
                        <button
                          key={filter.value}
                          type="button"
                          onClick={() => setStatusFilter(filter.value)}
                          className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                            active
                              ? "border-teal-500/40 bg-teal-500/10 text-teal-400"
                              : "border-zinc-800 bg-zinc-950/60 text-slate-400 hover:border-zinc-700 hover:text-white"
                          }`}
                        >
                          {filter.label}
                          <span className="ml-1.5 opacity-70">{count}</span>
                        </button>
                      );
                    })}
                  </div>

                  {filteredPayments.length === 0 ? (
                    <div className="mt-6">
                      <EmptyState
                        compact
                        icon={<Filter size={40} />}
                        title="No Matching Transactions"
                        description="No transaction matches the current status filter or search query."
                        action={
                          <button
                            type="button"
                            onClick={() => {
                              setStatusFilter("All");
                              setQuery("");
                            }}
                            className="rounded-lg border border-teal-500/40 px-4 py-2 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10"
                          >
                            Clear Filters
                          </button>
                        }
                      />
                    </div>
                  ) : (
                    <div className="mt-6 overflow-x-auto">
                      <table className="w-full min-w-[1400px] text-left">
                        <thead>
                          <tr className="border-b border-zinc-800 text-sm text-slate-400">
                            <th className="px-4 py-4 font-medium">
                              Transaction ID
                            </th>
                            <th className="px-4 py-4 font-medium">Customer</th>
                            <th className="px-4 py-4 font-medium">Manager</th>
                            <th className="px-4 py-4 font-medium">
                              Booking ID
                            </th>
                            <th className="px-4 py-4 font-medium">Amount</th>
                            <th className="px-4 py-4 font-medium">Method</th>
                            <th className="px-4 py-4 font-medium">Status</th>
                            <th className="px-4 py-4 font-medium">Date</th>
                            <th className="px-4 py-4 font-medium">Actions</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredPayments.map((payment) => {
                            const customerInfo = getCustomerLabel(payment);
                            const managerInfo = getManagerLabel(payment);

                            return (
                              <tr
                                key={payment._id}
                                className="border-b border-zinc-800/70 align-top text-sm last:border-0"
                              >
                                <td className="px-4 py-4">
                                  <span
                                    className="block max-w-[220px] break-all font-medium text-white"
                                    title={payment.transactionId}
                                  >
                                    {payment.transactionId}
                                  </span>
                                </td>

                                <td className="px-4 py-4">
                                  <p className="max-w-[180px] break-words text-slate-200">
                                    {customerInfo.name}
                                  </p>
                                  <p className="mt-0.5 max-w-[180px] break-all text-xs text-slate-500">
                                    {customerInfo.email}
                                  </p>
                                </td>

                                <td className="px-4 py-4">
                                  <p className="max-w-[180px] break-words text-slate-300">
                                    {managerInfo.name}
                                  </p>
                                  <p className="mt-0.5 max-w-[180px] break-all text-xs text-slate-500">
                                    {managerInfo.email}
                                  </p>
                                </td>

                                <td className="px-4 py-4">
                                  <span
                                    className="text-teal-400"
                                    title={String(payment.bookingId)}
                                  >
                                    #{shortId(payment.bookingId, 8)}
                                  </span>
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 font-medium text-white">
                                  {formatCurrency(payment.amount)}
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-slate-300">
                                  {getPaymentMethod(payment)}
                                </td>

                                <td className="px-4 py-4">
                                  <PaymentStatusBadge
                                    status={payment.status}
                                  />
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-slate-400">
                                  {formatDate(
                                    payment.paidAt || payment.createdAt
                                  )}
                                </td>

                                <td className="px-4 py-4">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedPayment(payment)
                                    }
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
                  )}
                </>
              )}
            </div>
          </>
        )}

        {/* Transaction Details Modal */}
        <AdminModal
          open={Boolean(selectedPayment)}
          onClose={() => setSelectedPayment(null)}
          title="Transaction Details"
          description="Complete Stripe transaction record from the existing payment history API."
          size="xl"
        >
          {selectedPayment ? (
            <TransactionDetailsContent
              payment={selectedPayment}
              customer={getPaymentCustomer(selectedPayment)}
              manager={getPaymentManager(selectedPayment)}
              customerId={getPaymentCustomerId(selectedPayment)}
              managerId={getPaymentManagerId(selectedPayment)}
              booking={getRelatedBooking(selectedPayment)}
            />
          ) : null}
        </AdminModal>
      </div>
    </DashboardLayout>
  );
}

function TransactionDetailsContent({
  payment,
  customer,
  manager,
  customerId,
  managerId,
  booking,
}: {
  payment: AdminPayment;
  customer?: AdminUser;
  manager?: AdminUser;
  customerId: string;
  managerId: string;
  booking?: AdminBooking;
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Transaction Amount
            </p>
            <p className="mt-2 text-2xl font-bold text-teal-400">
              {formatCurrency(payment.amount)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Currency: {payment.currency || "BDT"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <PaymentStatusBadge status={payment.status} />
            <span className="inline-flex whitespace-nowrap rounded-full bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-slate-300">
              {getPaymentMethod(payment)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <InfoItem
          icon={<Hash size={18} />}
          label="Transaction ID"
          value={payment.transactionId || "Not available"}
          breakAll
        />

        <InfoItem
          icon={<Hash size={18} />}
          label="Payment Record ID"
          value={String(payment._id)}
          breakAll
        />

        <InfoItem
          icon={<User size={18} />}
          label="Customer"
          value={getDisplayName(customer, customerId || undefined)}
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
          value={customerId || "Not available"}
          breakAll
        />

        <InfoItem
          icon={<User size={18} />}
          label="Catering Manager"
          value={getDisplayName(manager, managerId || undefined)}
        />

        <InfoItem
          icon={<UserCircle size={18} />}
          label="Manager Email"
          value={manager?.email || "Not available"}
          breakAll
        />

        <InfoItem
          icon={<Hash size={18} />}
          label="Manager ID"
          value={managerId || "Not available"}
          breakAll
        />

        <InfoItem
          icon={<Hash size={18} />}
          label="Booking ID"
          value={String(payment.bookingId || "Not available")}
          breakAll
        />

        <InfoItem
          icon={<CalendarDays size={18} />}
          label="Booking Status"
          value={booking?.bookingStatus || "Not available"}
        />

        <InfoItem
          icon={<CreditCard size={18} />}
          label="Booking Payment Status"
          value={booking?.paymentStatus || "Not available"}
        />

        <InfoItem
          icon={<CreditCard size={18} />}
          label="Payment Method"
          value={getPaymentMethod(payment)}
        />

        <InfoItem
          icon={<FileText size={18} />}
          label="Created At"
          value={formatDateTime(payment.createdAt)}
        />

        <InfoItem
          icon={<CalendarDays size={18} />}
          label="Paid At"
          value={formatDateTime(payment.paidAt)}
        />

        <InfoItem
          icon={<FileText size={18} />}
          label="Last Updated"
          value={formatDateTime(payment.updatedAt)}
        />

        <InfoItem
          icon={<Hash size={18} />}
          label="Stripe Session ID"
          value={payment.stripeSessionId || "Not available"}
          breakAll
        />

        <div className="sm:col-span-2">
          <InfoItem
            icon={<Hash size={18} />}
            label="Stripe Payment Intent ID"
            value={payment.stripePaymentIntentId || "Not available"}
            breakAll
          />
        </div>
      </div>

      {payment.failureReason ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4">
          <div className="flex items-start gap-3 text-red-400">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Failure Reason</p>
              <p className="mt-1 break-words text-sm leading-6">
                {payment.failureReason}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
