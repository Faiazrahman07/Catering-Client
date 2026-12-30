"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  getErrorMessage,
  getManagerBookings,
  getManagerPackages,
  getManagerPayments,
} from "@/components/dashboard/manager/api";
import type {
  ManagerBooking,
  ManagerPackage,
  ManagerPayment,
} from "@/components/dashboard/manager/types";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Flag,
  Package,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency, formatDate, shortId } from "@/components/dashboard/manager/utils";
import {
  BookingStatusBadge,
  ErrorState,
  LoadingState,
  PageHeader,
  StatCard,
} from "@/components/dashboard/manager/ui";

const STATUS_COLORS: Record<string, string> = {
  Pending: "#eab308",
  Confirmed: "#3b82f6",
  Preparation: "#a855f7",
  "In Progress": "#14b8a6",
  Completed: "#22c55e",
  Rejected: "#ef4444",
  Cancelled: "#f87171",
};

const TOOLTIP_STYLE = {
  backgroundColor: "#18181b",
  border: "1px solid #27272a",
  borderRadius: "0.75rem",
  color: "#e4e4e7",
};

function buildRevenueSeries(payments: ManagerPayment[]) {
  const now = new Date();
  const months: { key: string; label: string; revenue: number }[] = [];

  for (let index = 5; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      "0"
    )}`;

    months.push({
      key,
      label: date.toLocaleDateString("en-US", { month: "short" }),
      revenue: 0,
    });
  }

  payments
    .filter((payment) => payment.status === "Paid")
    .forEach((payment) => {
      const date = new Date(payment.paidAt || payment.createdAt);

      if (Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        "0"
      )}`;
      const month = months.find((entry) => entry.key === key);

      if (month) {
        month.revenue += Number(payment.amount || 0);
      }
    });

  return months;
}

export default function ManagerOverviewPage() {
  const [packages, setPackages] = useState<ManagerPackage[]>([]);
  const [bookings, setBookings] = useState<ManagerBooking[]>([]);
  const [payments, setPayments] = useState<ManagerPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    const [packageData, bookingData, paymentData] = await Promise.all([
      getManagerPackages(),
      getManagerBookings(),
      getManagerPayments(),
    ]);

    return { packageData, bookingData, paymentData };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const { packageData, bookingData, paymentData } =
          await fetchDashboardData();

        if (cancelled) return;

        setPackages(packageData);
        setBookings(bookingData);
        setPayments(paymentData);
      } catch (err) {
        console.error("Manager overview error:", err);

        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Unable to load dashboard data. Please try again."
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
  }, [fetchDashboardData]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { packageData, bookingData, paymentData } =
        await fetchDashboardData();

      setPackages(packageData);
      setBookings(bookingData);
      setPayments(paymentData);
    } catch (err) {
      console.error("Manager overview error:", err);
      setError(
        getErrorMessage(
          err,
          "Unable to load dashboard data. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData]);

  const packageNames = useMemo(() => {
    return new Map(packages.map((pkg) => [String(pkg._id), pkg.name]));
  }, [packages]);

  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Pending"
  ).length;
  const confirmedBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Confirmed"
  ).length;
  const completedEvents = bookings.filter(
    (booking) => booking.bookingStatus === "Completed"
  ).length;

  const paidPayments = payments.filter((payment) => payment.status === "Paid");
  const totalRevenue = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const statusOverview = useMemo(() => {
    const counts = new Map<string, number>();

    bookings.forEach((booking) => {
      counts.set(
        booking.bookingStatus,
        (counts.get(booking.bookingStatus) || 0) + 1
      );
    });

    return Array.from(counts.entries()).map(([name, value]) => ({
      name,
      value,
    }));
  }, [bookings]);

  const revenueSeries = useMemo(
    () => buildRevenueSeries(payments),
    [payments]
  );

  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 6);
  }, [bookings]);

  return (
    <DashboardLayout role="CateringManager">
      <div className="space-y-8">
        <PageHeader
          title="Manager Overview"
          description="Track your packages, bookings, events and revenue from one place."
        />

        {loading ? (
          <LoadingState className="min-h-48" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadDashboard} />
        ) : (
          <>
            {/* Statistics */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                title="Total Packages"
                value={packages.length.toString()}
                icon={<Package size={23} />}
              />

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
                title="Confirmed Bookings"
                value={confirmedBookings.toString()}
                icon={<CheckCircle2 size={23} />}
              />

              <StatCard
                title="Completed Events"
                value={completedEvents.toString()}
                icon={<Flag size={23} />}
              />

              <StatCard
                title="Total Revenue"
                value={formatCurrency(totalRevenue)}
                icon={<CreditCard size={23} />}
              />
            </div>

            {/* Charts */}
            <div className="grid gap-5 lg:grid-cols-2">
              {/* Booking Status Overview */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Booking Status Overview
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Distribution of your bookings by current status.
                  </p>
                </div>

                {statusOverview.length === 0 ? (
                  <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-700 py-12 text-center">
                    <BarChart3 size={38} className="text-slate-600" />
                    <p className="mt-3 text-sm text-slate-400">
                      No booking data available yet.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 grid gap-6 sm:grid-cols-[minmax(0,1fr)_170px] sm:items-center">
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={statusOverview}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={52}
                            outerRadius={82}
                            paddingAngle={3}
                            stroke="none"
                          >
                            {statusOverview.map((entry) => (
                              <Cell
                                key={entry.name}
                                fill={
                                  STATUS_COLORS[entry.name] || "#71717a"
                                }
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            itemStyle={{ color: "#e4e4e7" }}
                            labelStyle={{ color: "#94a3b8" }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-3">
                      {statusOverview.map((entry) => (
                        <div
                          key={entry.name}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{
                                backgroundColor:
                                  STATUS_COLORS[entry.name] || "#71717a",
                              }}
                            />
                            <span className="text-slate-300">
                              {entry.name}
                            </span>
                          </div>

                          <span className="font-semibold text-white">
                            {entry.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Revenue Overview */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Revenue Overview
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Verified paid revenue over the last six months.
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-teal-400">
                    <TrendingUp size={17} />
                    {formatCurrency(totalRevenue)}
                  </span>
                </div>

                {paidPayments.length === 0 ? (
                  <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-700 py-12 text-center">
                    <TrendingUp size={38} className="text-slate-600" />
                    <p className="mt-3 text-sm text-slate-400">
                      Revenue will appear after successful payment verification.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={revenueSeries}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id="managerRevenueFill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#14b8a6"
                              stopOpacity={0.35}
                            />
                            <stop
                              offset="95%"
                              stopColor="#14b8a6"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#27272a"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="label"
                          stroke="#71717a"
                          tickLine={false}
                          axisLine={false}
                          fontSize={12}
                        />

                        <YAxis
                          stroke="#71717a"
                          tickLine={false}
                          axisLine={false}
                          fontSize={12}
                          width={72}
                          tickFormatter={(value) =>
                            `৳${Number(value).toLocaleString("en-BD")}`
                          }
                        />

                        <Tooltip
                          contentStyle={TOOLTIP_STYLE}
                          labelStyle={{ color: "#94a3b8" }}
                          itemStyle={{ color: "#e4e4e7" }}
                          formatter={(value) => [
                            `৳${Number(value).toLocaleString("en-BD")}`,
                            "Revenue",
                          ]}
                        />

                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#14b8a6"
                          strokeWidth={2}
                          fill="url(#managerRevenueFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Bookings */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Recent Bookings
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    The latest booking activity across your packages.
                  </p>
                </div>

                <Link
                  href="/dashboard/manager/bookings"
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
                    Bookings for your catering packages will appear here.
                  </p>

                  <Link
                    href="/dashboard/manager/packages"
                    className="mt-5 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                  >
                    Manage Packages
                  </Link>
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 text-sm text-slate-400">
                        <th className="px-4 py-3 font-medium">Booking ID</th>
                        <th className="px-4 py-3 font-medium">Package</th>
                        <th className="px-4 py-3 font-medium">Event Date</th>
                        <th className="px-4 py-3 font-medium">Amount</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium text-right">
                          Details
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentBookings.map((booking) => (
                        <tr
                          key={booking._id}
                          className="border-b border-zinc-800/70 text-sm last:border-0"
                        >
                          <td className="px-4 py-4 font-medium text-white">
                            #{shortId(booking._id, 6)}
                          </td>

                          <td className="px-4 py-4 text-slate-300">
                            {packageNames.get(String(booking.packageId)) ||
                              `Package #${shortId(booking.packageId, 6)}`}
                          </td>

                          <td className="px-4 py-4 text-slate-300">
                            {formatDate(booking.eventDate)}
                          </td>

                          <td className="px-4 py-4 text-slate-300">
                            {formatCurrency(booking.totalAmount)}
                          </td>

                          <td className="px-4 py-4">
                            <BookingStatusBadge
                              status={booking.bookingStatus}
                            />
                          </td>

                          <td className="px-4 py-4 text-right">
                            <Link
                              href={`/dashboard/manager/bookings/${booking._id}`}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-400 transition hover:text-teal-300"
                            >
                              View
                              <ArrowRight size={15} />
                            </Link>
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

        {/* Quick Actions */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-white">
            Quick Actions
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <QuickAction
              title="Create New Package"
              description="Add a new catering package with pricing, guest limits and menu items."
              href="/dashboard/manager/packages/create"
            />

            <QuickAction
              title="Manage My Packages"
              description="Edit package details and control availability for customers."
              href="/dashboard/manager/packages"
            />

            <QuickAction
              title="View Bookings"
              description="Accept new requests and update event progress."
              href="/dashboard/manager/bookings"
            />

            <QuickAction
              title="Payments & Revenue"
              description="Review verified transactions and revenue history."
              href="/dashboard/manager/payments"
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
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
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-white">{title}</h3>

        <ArrowRight
          size={19}
          className="shrink-0 text-slate-500 transition group-hover:translate-x-1 group-hover:text-teal-400"
        />
      </div>

      <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
    </Link>
  );
}
