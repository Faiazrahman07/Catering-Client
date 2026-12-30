"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  getAdminBookings,
  getAdminManagers,
  getAdminPayments,
  getAllPlatformPackages,
  getAllUsers,
} from "@/components/dashboard/admin/api";
import {
  buildRevenueSeries,
  formatCurrency,
  formatDate,
  getDisplayName,
  getErrorMessage,
  shortId,
} from "@/components/dashboard/admin/utils";
import {
  BookingStatusBadge,
  ErrorState,
  LoadingState,
  PageHeader,
  StatCard,
} from "@/components/dashboard/manager/ui";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Folder,
  Package,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Users,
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
import type {
  AdminBooking,
  AdminPackage,
  AdminPayment,
  AdminUser,
} from "@/components/dashboard/admin/types";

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

export default function AdminOverviewPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [managers, setManagers] = useState<AdminUser[]>([]);
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    const [usersData, managersData, bookingsData, paymentsData] =
      await Promise.all([
        getAllUsers(),
        getAdminManagers(),
        getAdminBookings(),
        getAdminPayments(),
      ]);

    const packageData = await getAllPlatformPackages(managersData);

    return { usersData, managersData, packageData, bookingsData, paymentsData };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await fetchDashboardData();

        if (cancelled) return;

        setUsers(data.usersData);
        setManagers(data.managersData);
        setPackages(data.packageData);
        setBookings(data.bookingsData);
        setPayments(data.paymentsData);
      } catch (err) {
        console.error("Admin overview error:", err);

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
      const data = await fetchDashboardData();

      setUsers(data.usersData);
      setManagers(data.managersData);
      setPackages(data.packageData);
      setBookings(data.bookingsData);
      setPayments(data.paymentsData);
    } catch (err) {
      console.error("Admin overview error:", err);
      setError(
        getErrorMessage(err, "Unable to load dashboard data. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData]);

  const usersMap = useMemo(() => {
    return new Map(users.map((user) => [String(user._id), user]));
  }, [users]);

  const packageNames = useMemo(() => {
    return new Map(packages.map((pkg) => [String(pkg._id), pkg.name]));
  }, [packages]);

  const totalCustomers = users.filter((user) => user.role === "Customer").length;
  const totalManagers = managers.length;
  const totalPackages = packages.length;
  const totalBookings = bookings.length;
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
    <DashboardLayout role="Admin">
      <div className="space-y-8">
        <PageHeader
          title="Admin Overview"
          description="Monitor customers, catering managers, packages, bookings and platform revenue from one place."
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
                title="Total Registered Customers"
                value={totalCustomers.toString()}
                icon={<Users size={23} />}
              />

              <StatCard
                title="Total Catering Managers"
                value={totalManagers.toString()}
                icon={<ShieldCheck size={23} />}
              />

              <StatCard
                title="Total Catering Packages"
                value={totalPackages.toString()}
                icon={<Package size={23} />}
              />

              <StatCard
                title="Total Bookings"
                value={totalBookings.toString()}
                icon={<CalendarDays size={23} />}
              />

              <StatCard
                title="Total Completed Events"
                value={completedEvents.toString()}
                icon={<CheckCircle2 size={23} />}
              />

              <StatCard
                title="Total Revenue Received"
                value={formatCurrency(totalRevenue)}
                icon={<CreditCard size={23} />}
              />
            </div>

            {/* Charts */}
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Booking Status Overview
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Distribution of all platform bookings by current status.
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

              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Revenue Overview
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Verified paid platform revenue over the last six months.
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
                            id="adminRevenueFill"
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
                          fill="url(#adminRevenueFill)"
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
                    The latest booking activity across the platform.
                  </p>
                </div>

                <Link
                  href="/dashboard/admin/bookings"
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
                    Customer bookings will appear here as they are created.
                  </p>
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 text-sm text-slate-400">
                        <th className="px-4 py-3 font-medium">Booking ID</th>
                        <th className="px-4 py-3 font-medium">Customer</th>
                        <th className="px-4 py-3 font-medium">Package</th>
                        <th className="px-4 py-3 font-medium">Event Date</th>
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
                            #{shortId(booking._id, 6)}
                          </td>

                          <td className="px-4 py-4 text-slate-300">
                            {getDisplayName(
                              usersMap.get(String(booking.customerId)),
                              booking.customerId
                            )}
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

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <QuickAction
              title="Manage Managers"
              description="Review catering managers, authorize new managers and inspect their packages and bookings."
              href="/dashboard/admin/managers"
              icon={<ShieldCheck size={19} />}
            />

            <QuickAction
              title="Manage Customers"
              description="Search registered customers, inspect their details and update account roles."
              href="/dashboard/admin/customers"
              icon={<Users size={19} />}
            />

            <QuickAction
              title="Manage Packages"
              description="Browse all platform packages, menus, pricing and availability."
              href="/dashboard/admin/packages"
              icon={<Package size={19} />}
            />

            <QuickAction
              title="Manage Categories"
              description="Create, update and remove catering categories used by packages."
              href="/dashboard/admin/categories"
              icon={<Folder size={19} />}
            />

            <QuickAction
              title="Manage Bookings"
              description="Search and filter every booking, payment status and derived data flag."
              href="/dashboard/admin/bookings"
              icon={<CalendarDays size={19} />}
            />

            <QuickAction
              title="Transactions"
              description="Monitor Stripe transactions, platform revenue and completed unpaid bookings."
              href="/dashboard/admin/transactions"
              icon={<Receipt size={19} />}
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
  icon,
}: {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-teal-500/50"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="rounded-lg bg-teal-500/10 p-2.5 text-teal-400">
            {icon}
          </span>
          <h3 className="font-semibold text-white">{title}</h3>
        </div>

        <ArrowRight
          size={19}
          className="shrink-0 text-slate-500 transition group-hover:translate-x-1 group-hover:text-teal-400"
        />
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-400">{description}</p>
    </Link>
  );
}
