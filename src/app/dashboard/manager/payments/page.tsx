"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  getErrorMessage,
  getManagerPayments,
} from "@/components/dashboard/manager/api";
import type { ManagerPayment } from "@/components/dashboard/manager/types";
import {
  formatCurrency,
  formatDate,
  shortId,
} from "@/components/dashboard/manager/utils";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  PaymentStatusBadge,
  StatCard,
} from "@/components/dashboard/manager/ui";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Receipt,
  ShieldCheck,
} from "lucide-react";

export default function ManagerPaymentsPage() {
  const [payments, setPayments] = useState<ManagerPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getManagerPayments();
      setPayments(data);
    } catch (err) {
      console.error("Manager payments error:", err);
      setError(
        getErrorMessage(
          err,
          "Unable to load payment history. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await getManagerPayments();

        if (cancelled) return;

        setPayments(data);
      } catch (err) {
        console.error("Manager payments error:", err);

        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Unable to load payment history. Please try again."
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

  const totalTransactions = payments.length;

  const successfulPayments = payments.filter(
    (payment) => payment.status === "Paid"
  ).length;

  const pendingPayments = payments.filter(
    (payment) => payment.status === "Pending"
  ).length;

  const totalRevenue = payments
    .filter((payment) => payment.status === "Paid")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  return (
    <DashboardLayout role="CateringManager">
      <div className="space-y-8">
        <PageHeader
          title="Payments & Revenue"
          description="Review payment transactions and verified revenue for your catering packages."
        />

        {loading ? (
          <LoadingState className="min-h-48" />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchPayments} />
        ) : (
          <>
            {/* Statistics */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Revenue"
                value={formatCurrency(totalRevenue)}
                icon={<CreditCard size={23} />}
              />

              <StatCard
                title="Total Transactions"
                value={totalTransactions.toString()}
                icon={<Receipt size={23} />}
              />

              <StatCard
                title="Successful Payments"
                value={successfulPayments.toString()}
                icon={<CheckCircle2 size={23} />}
              />

              <StatCard
                title="Pending Payments"
                value={pendingPayments.toString()}
                icon={<Clock size={23} />}
              />
            </div>

            {/* Payment Security Note */}
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
              <div className="flex items-start gap-3 text-blue-400">
                <ShieldCheck size={20} className="mt-0.5 shrink-0" />
                <p className="text-sm leading-6">
                  Payment verification and status updates are controlled by
                  the backend through SSLCommerz. Managers have read-only
                  access to payment records and cannot manually mark payments
                  as paid.
                </p>
              </div>
            </div>

            {/* Payment History */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Payment History
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  All payment transactions associated with your bookings.
                </p>
              </div>

              {payments.length === 0 ? (
                <div className="mt-8">
                  <EmptyState
                    compact
                    icon={<CreditCard size={42} />}
                    title="No Payment History"
                    description="Payment transactions for your completed bookings will appear here after the customer initiates payment."
                  />
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 text-sm text-slate-400">
                        <th className="px-4 py-4 font-medium">
                          Transaction ID
                        </th>
                        <th className="px-4 py-4 font-medium">Booking ID</th>
                        <th className="px-4 py-4 font-medium">Amount</th>
                        <th className="px-4 py-4 font-medium">
                          Payment Status
                        </th>
                        <th className="px-4 py-4 font-medium">
                          Payment Date
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {payments.map((payment) => (
                        <tr
                          key={payment._id}
                          className="border-b border-zinc-800/70 text-sm last:border-0"
                        >
                          <td className="px-4 py-4">
                            <span
                              className="block max-w-[240px] break-all font-medium text-white"
                              title={payment.transactionId}
                            >
                              {payment.transactionId}
                            </span>
                          </td>

                          <td className="px-4 py-4">
                            <Link
                              href={`/dashboard/manager/bookings/${payment.bookingId}`}
                              className="text-teal-400 transition hover:text-teal-300"
                              title={String(payment.bookingId)}
                            >
                              #{shortId(payment.bookingId, 6)}
                            </Link>
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 font-medium text-white">
                            {formatCurrency(payment.amount)}
                          </td>

                          <td className="px-4 py-4">
                            <PaymentStatusBadge status={payment.status} />
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-slate-400">
                            {formatDate(payment.paidAt || payment.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
