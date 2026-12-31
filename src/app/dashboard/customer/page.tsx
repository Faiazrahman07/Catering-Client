"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import CustomerNotificationsPanel from "@/components/dashboard/CustomerNotificationsPanel";
import { NOTIFICATIONS_UPDATED_EVENT } from "@/components/dashboard/CustomerNotificationWatcher";
import { authClient } from "@/lib/auth-client";
import {
  parseJsonSafely,
  sanitizeApiMessage,
} from "@/lib/api-error";
import {
  CalendarDays,
  CreditCard,
  Clock,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";

interface Booking {
  _id: string;
  packageId: string;
  guestCount: number;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
  createdAt: string;
}

export default function CustomerDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyBookings = useCallback(async (silent = false) => {
    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error(
          "Unable to generate authentication token. Please login again."
        );
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/my-bookings`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await parseJsonSafely<{
        success?: boolean;
        data?: Booking[];
        message?: string;
      }>(response);

      if (!response.ok || !result?.success) {
        throw new Error(sanitizeApiMessage(result?.message, response.status));
      }

      setBookings(Array.isArray(result.data) ? result.data : []);
      setError("");
    } catch (error) {
      console.error("Customer bookings error:", error);

      if (!silent) {
        setError(
          error instanceof Error && error.message
            ? error.message
            : "Unable to load your bookings. Please try again."
        );
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchMyBookings();
    }, 0);

    const refreshBookings = () => {
      void fetchMyBookings(true);
    };

    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, refreshBookings);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, refreshBookings);
    };
  }, [fetchMyBookings]);

  const handleRetryFetchBookings = () => {
    setLoading(true);
    setError("");
    fetchMyBookings();
  };

  // Calculate statistics
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Pending"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Completed"
  ).length;

  const totalPayments = bookings
    .filter((booking) => booking.paymentStatus === "Paid")
    .reduce((total, booking) => total + Number(booking.totalAmount || 0), 0);

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  return (
    <DashboardLayout role="Customer">
      <div className="space-y-8">
        {/* Welcome */}
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Customer Overview
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Welcome to your CaterPro dashboard. Manage your events and bookings.
          </p>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2 size={35} className="animate-spin text-teal-500" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
            <p className="text-red-400">{error}</p>
            <button
              type="button"
              onClick={handleRetryFetchBookings}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Statistics Cards */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Bookings"
                value={totalBookings.toString()}
                icon={<CalendarDays size={23} />}
              />

              <StatCard
                title="Pending Bookings"
                value={pendingBookings.toString()}
                icon={<Clock size={23} />}
              />

              <StatCard
                title="Completed Bookings"
                value={completedBookings.toString()}
                icon={<CheckCircle2 size={23} />}
              />

              <StatCard
                title="Total Payments"
                value={`৳${totalPayments.toLocaleString("en-BD")}`}
                icon={<CreditCard size={23} />}
              />
            </div>

            {/* Recent Bookings */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Recent Bookings
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    Your latest catering booking activities.
                  </p>
                </div>

                <Link
                  href="/dashboard/customer/bookings"
                  className="flex items-center gap-2 text-sm font-medium text-teal-400 hover:text-teal-300"
                >
                  View All <ArrowRight size={17} />
                </Link>
              </div>

              {recentBookings.length === 0 ? (
                <div className="mt-8 flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-700 py-12 text-center">
                  <CalendarDays size={40} className="text-slate-600" />

                  <h3 className="mt-4 font-semibold text-white">
                    No Bookings Yet
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    You haven&apos;t made any catering bookings yet.
                  </p>

                  <Link
                    href="/packages"
                    className="mt-5 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                  >
                    Explore Packages
                  </Link>
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 text-sm text-slate-400">
                        <th className="px-4 py-3 font-medium">Booking ID</th>
                        <th className="px-4 py-3 font-medium">Guests</th>
                        <th className="px-4 py-3 font-medium">Amount</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentBookings.map((booking) => (
                        <tr
                          key={booking._id}
                          className="border-b border-zinc-800/70 text-sm last:border-0"
                        >
                          <td className="px-4 py-4 font-medium text-white">
                            #{booking._id.slice(-6)}
                          </td>

                          <td className="px-4 py-4 text-slate-300">
                            {booking.guestCount}
                          </td>

                          <td className="px-4 py-4 text-slate-300">
                            ৳{Number(booking.totalAmount || 0).toLocaleString("en-BD")}
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                booking.bookingStatus === "Completed"
                                  ? "bg-green-500/10 text-green-400"
                                  : booking.bookingStatus === "Rejected"
                                  ? "bg-red-500/10 text-red-400"
                                  : booking.bookingStatus === "Pending"
                                  ? "bg-yellow-500/10 text-yellow-400"
                                  : "bg-teal-500/10 text-teal-400"
                              }`}
                            >
                              {booking.bookingStatus}
                            </span>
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

        {/* Notifications */}
        <CustomerNotificationsPanel />

        {/* Quick Actions */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-white">
            Quick Actions
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <QuickAction
              title="Explore Catering Packages"
              description="Find the perfect catering package for your event."
              href="/packages"
            />

            <QuickAction
              title="View My Bookings"
              description="Track your booking status and event progress."
              href="/dashboard/customer/bookings"
            />
          </div>
        </div>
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

      <h3 className="mt-5 text-2xl font-bold text-white">{value}</h3>
    </div>
  );
}

function QuickAction({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-teal-500/50"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">{title}</h3>

        <ArrowRight
          size={19}
          className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-teal-400"
        />
      </div>

      <p className="mt-2 text-sm leading-6 text-slate-400">
        {description}
      </p>
    </Link>
  );
}