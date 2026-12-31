
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  getErrorMessage,
  getManagerAnalyticsOverview,
  getManagerAwaitingPayments,
  getManagerBookingStatusDistribution,
  getManagerBookings,
  getManagerMonthlyRevenue,
  getManagerPackages,
  getManagerPopularPackages,
} from "@/components/dashboard/manager/api";
import type {
  ManagerAnalyticsOverview,
  ManagerBooking,
  ManagerBookingStatusAnalytics,
  ManagerMonthlyRevenueAnalytics,
  ManagerPackage,
  ManagerPopularPackageAnalytics,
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
import {
  buildMonthlyRevenueSeries,
  formatCurrency,
  formatDate,
  shortId,
} from "@/components/dashboard/manager/utils";
import {
  BookingStatusBadge,
  ErrorState,
  LoadingState,
  PageHeader,
  PaymentStatusBadge,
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

export default function ManagerOverviewPage() {
  const [packages, setPackages] = useState<ManagerPackage[]>([]);
  const [bookings, setBookings] = useState<ManagerBooking[]>([]);
  const [analytics, setAnalytics] = useState<ManagerAnalyticsOverview | null>(
    null
  );
  const [monthlyRevenue, setMonthlyRevenue] = useState<
    ManagerMonthlyRevenueAnalytics[]
  >([]);
  const [bookingStatus, setBookingStatus] = useState<
    ManagerBookingStatusAnalytics[]
  >([]);
  const [popularPackages, setPopularPackages] = useState<
    ManagerPopularPackageAnalytics[]
  >([]);
  const [awaitingPayments, setAwaitingPayments] = useState<ManagerBooking[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    const [
      packageData,
      bookingData,
      analyticsData,
      monthlyRevenueData,
      bookingStatusData,
      popularPackagesData,
      awaitingPaymentsData,
    ] = await Promise.all([
      getManagerPackages(),
      getManagerBookings(),
      getManagerAnalyticsOverview(),
      getManagerMonthlyRevenue(),
      getManagerBookingStatusDistribution(),
      getManagerPopularPackages(),
      getManagerAwaitingPayments(),
    ]);

    return {
      packageData,
      bookingData,
      analyticsData,
      monthlyRevenueData,
      bookingStatusData,
      popularPackagesData,
      awaitingPaymentsData,
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const {
          packageData,
          bookingData,
          analyticsData,
          monthlyRevenueData,
          bookingStatusData,
          popularPackagesData,
          awaitingPaymentsData,
        } = await fetchDashboardData();

        if (cancelled) return;

        setPackages(packageData);
        setBookings(bookingData);
        setAnalytics(analyticsData);
        setMonthlyRevenue(monthlyRevenueData);
        setBookingStatus(bookingStatusData);
        setPopularPackages(popularPackagesData);
        setAwaitingPayments(awaitingPaymentsData);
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
      const {
        packageData,
        bookingData,
        analyticsData,
        monthlyRevenueData,
        bookingStatusData,
        popularPackagesData,
        awaitingPaymentsData,
      } = await fetchDashboardData();

      setPackages(packageData);
      setBookings(bookingData);
      setAnalytics(analyticsData);
      setMonthlyRevenue(monthlyRevenueData);
      setBookingStatus(bookingStatusData);
      setPopularPackages(popularPackagesData);
      setAwaitingPayments(awaitingPaymentsData);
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

  const totalBookings = analytics?.totalBookings ?? 0;
  const pendingBookings = analytics?.pendingBookings ?? 0;
  const confirmedBookings =
    bookingStatus.find((entry) => entry._id === "Confirmed")?.totalBookings ??
    0;
  const completedEvents = analytics?.completedBookings ?? 0;
  const totalRevenue = analytics?.totalRevenue ?? 0;

  const statusOverview = useMemo(
    () =>
      bookingStatus.map((entry) => ({
        name: entry._id,
        value: Number(entry.totalBookings || 0),
      })),
    [bookingStatus]
  );

  const revenueSeries = useMemo(
    () => buildMonthlyRevenueSeries(monthlyRevenue),
    [monthlyRevenue]
  );

  // Handle missing or invalid booking creation dates safely.
  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();

        const timeA = Number.isFinite(dateA) ? dateA : 0;
        const timeB = Number.isFinite(dateB) ? dateB : 0;

        return timeB - timeA;
      })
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
                                fill={STATUS_COLORS[entry.name] || "#71717a"}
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

                {monthlyRevenue.length === 0 ? (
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

            {/* Popular Packages */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Popular Catering Packages
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Your most booked catering packages.
                </p>
              </div>

              {popularPackages.length === 0 ? (
                <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-700 py-12 text-center">
                  <Package size={38} className="text-slate-600" />
                  <p className="mt-3 text-sm text-slate-400">
                    Package booking insights will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 text-sm text-slate-400">
                        <th className="px-4 py-3 font-medium">Package</th>
                        <th className="px-4 py-3 font-medium">
                          Price / Person
                        </th>
                        <th className="px-4 py-3 text-right font-medium">
                          Bookings
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {popularPackages.map((entry) => (
                        <tr
                          key={String(entry.packageId)}
                          className="border-b border-zinc-800/70 text-sm last:border-0"
                        >
                          <td className="px-4 py-4 font-medium text-white">
                            {entry.package?.name ||
                              `Package #${shortId(String(entry.packageId), 6)}`}
                          </td>

                          <td className="px-4 py-4 text-slate-300">
                            {entry.package
                              ? formatCurrency(entry.package.pricePerPerson)
                              : "Not available"}
                          </td>

                          <td className="px-4 py-4 text-right font-semibold text-white">
                            {Number(entry.totalBookings || 0)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Awaiting Payments */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Completed Bookings Awaiting Payment
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Completed events whose payment has not been verified yet.
                  </p>
                </div>

                <Link
                  href="/dashboard/manager/payments"
                  className="flex items-center gap-2 text-sm font-medium text-teal-400 hover:text-teal-300"
                >
                  View Payments <ArrowRight size={17} />
                </Link>
              </div>

              {awaitingPayments.length === 0 ? (
                <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-700 py-12 text-center">
                  <Clock size={38} className="text-slate-600" />
                  <p className="mt-3 text-sm text-slate-400">
                    No completed bookings are awaiting payment.
                  </p>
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
                        <th className="px-4 py-3 font-medium">
                          Payment Status
                        </th>
                        <th className="px-4 py-3 text-right font-medium">
                          Details
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {awaitingPayments.map((booking) => (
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
                            <PaymentStatusBadge
                              status={booking.paymentStatus}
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
