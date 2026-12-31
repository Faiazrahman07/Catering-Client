"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { authClient } from "@/lib/auth-client";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  Receipt,
} from "lucide-react";

interface Payment {
  _id: string;
  bookingId: string;
  transactionId: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
  paidAt?: string;
}

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const { data, error: tokenError } = await authClient.token();

        if (tokenError || !data?.token) {
          throw new Error(
            "Unable to generate authentication token. Please login again."
          );
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/payments/my-payments`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              Authorization: `Bearer ${data.token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch payment history.");
        }

        const result = await response.json();

        if (result.success) {
          setPayments(result.data || []);
        } else {
          throw new Error(result.message || "Unable to load payments.");
        }
      } catch (error) {
        console.error("Payment history error:", error);
        setError("Unable to load payment history. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  // Calculate Statistics
  const totalPayments = payments.length;

  const successfulPayments = payments.filter(
    (payment) => payment.status === "Paid"
  ).length;

  const pendingPayments = payments.filter(
    (payment) => payment.status === "Pending"
  ).length;

  const totalAmount = payments
    .filter((payment) => payment.status === "Paid")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  return (
    <DashboardLayout role="Customer">
      <div className="space-y-8">
        {/* Page Heading */}
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Payment History
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            View your payment transactions and payment status.
          </p>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              size={38}
              className="animate-spin text-teal-500"
            />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
            <p className="text-red-400">{error}</p>
          </div>
        ) : (
          <>
           
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Transactions"
                value={totalPayments.toString()}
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

              <StatCard
                title="Total Paid Amount"
                value={`৳${totalAmount.toLocaleString("en-BD")}`}
                icon={<CreditCard size={23} />}
              />
            </div>

            {/* Payment History */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  All Transactions
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Your complete payment transaction history.
                </p>
              </div>

              {payments.length === 0 ? (
                <div className="mt-8 flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-700 py-12 text-center">
                  <CreditCard
                    size={42}
                    className="text-slate-600"
                  />

                  <h3 className="mt-4 font-semibold text-white">
                    No Payment History
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    You haven&apos;t made any payment transactions yet.
                  </p>
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 text-sm text-slate-400">
                        <th className="px-4 py-4 font-medium">
                          Transaction ID
                        </th>

                        <th className="px-4 py-4 font-medium">
                          Booking ID
                        </th>

                        <th className="px-4 py-4 font-medium">
                          Amount
                        </th>

                        <th className="px-4 py-4 font-medium">
                          Date
                        </th>

                        <th className="px-4 py-4 font-medium">
                          Status
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {payments.map((payment) => (
                        <tr
                          key={payment._id}
                          className="border-b border-zinc-800/70 text-sm last:border-0"
                        >
                          <td className="px-4 py-4 font-medium text-white">
                            {payment.transactionId.slice(0, 12)}...
                          </td>

                          <td className="px-4 py-4 text-slate-300">
                            #{payment.bookingId.slice(-6)}
                          </td>

                          <td className="px-4 py-4 font-medium text-white">
                            ৳{Number(payment.amount).toLocaleString("en-BD")}
                          </td>

                          <td className="px-4 py-4 text-slate-400">
                            {new Date(payment.createdAt).toLocaleDateString(
                              "en-BD"
                            )}
                          </td>

                          <td className="px-4 py-4">
                            <PaymentStatus status={payment.status} />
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


function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>

        <div className="rounded-lg bg-teal-500/10 p-3 text-teal-400">
          {icon}
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold text-white">
        {value}
      </h3>
    </div>
  );
}


function PaymentStatus({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Paid: "bg-green-500/10 text-green-400",
    Pending: "bg-yellow-500/10 text-yellow-400",
    Failed: "bg-red-500/10 text-red-400",
    Refunded: "bg-blue-500/10 text-blue-400",
  };

  const icons: Record<string, React.ReactNode> = {
    Paid: <CheckCircle2 size={15} />,
    Pending: <Clock size={15} />,
    Failed: <XCircle size={15} />,
    Refunded: <Receipt size={15} />,
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
        styles[status] || "bg-zinc-700 text-slate-300"
      }`}
    >
      {icons[status]}
      {status}
    </span>
  );
}