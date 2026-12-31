
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  CalendarDays,
  Users,
  Settings,
  CreditCard,
  Star,
  Folder,
  ShieldCheck,
  X,
  Bot,
} from "lucide-react";

interface DashboardSidebarProps {
  role: string;
  mobileOpen?: boolean;
  onClose?: () => void;
}

const menuItems: Record<
  string,
  { name: string; href: string; icon: React.ElementType }[]
> = {
  Customer: [
    {
      name: "Overview",
      href: "/dashboard/customer",
      icon: LayoutDashboard,
    },
    {
      name: "My Bookings",
      href: "/dashboard/customer/bookings",
      icon: CalendarDays,
    },
    {
      name: "Payments",
      href: "/dashboard/customer/payments",
      icon: CreditCard,
    },
    {
      name: "My Reviews",
      href: "/dashboard/customer/reviews",
      icon: Star,
    },
    {
      name: "CaterPro Assistant",
      href: "/dashboard/customer/assistant",
      icon: Bot,
    },
    {
      name: "Profile",
      href: "/dashboard/customer/profile",
      icon: Settings,
    },
  ],

  CateringManager: [
    {
      name: "Overview",
      href: "/dashboard/manager",
      icon: LayoutDashboard,
    },
    {
      name: "My Packages",
      href: "/dashboard/manager/packages",
      icon: Package,
    },
    {
      name: "Bookings",
      href: "/dashboard/manager/bookings",
      icon: CalendarDays,
    },
    {
      name: "Payments & Revenue",
      href: "/dashboard/manager/payments",
      icon: CreditCard,
    },
    {
      name: "Profile",
      href: "/dashboard/manager/profile",
      icon: Settings,
    },
  ],

  Admin: [
    {
      name: "Overview",
      href: "/dashboard/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Manage Managers",
      href: "/dashboard/admin/managers",
      icon: ShieldCheck,
    },
    {
      name: "Manage Customers",
      href: "/dashboard/admin/customers",
      icon: Users,
    },
    {
      name: "Manage Packages",
      href: "/dashboard/admin/packages",
      icon: Package,
    },
    {
      name: "Manage Categories",
      href: "/dashboard/admin/categories",
      icon: Folder,
    },
    {
      name: "Manage Bookings",
      href: "/dashboard/admin/bookings",
      icon: CalendarDays,
    },
    {
      name: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: CreditCard,
    },
  ],
};

export default function DashboardSidebar({
  role,
  mobileOpen = false,
  onClose,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  const items = menuItems[role] || menuItems.Customer;

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-zinc-800 bg-zinc-950 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-5">
          <Link href="/" className="text-2xl font-bold text-white">
            Cater<span className="text-teal-400">Pro</span>
          </Link>

          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 transition hover:bg-zinc-800 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <div className="border-b border-zinc-800 px-6 py-5">
          <p className="text-xs uppercase tracking-wider text-slate-500">
            Dashboard
          </p>
          <p className="mt-2 font-semibold text-teal-400">{role}</p>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-teal-500/10 text-teal-400"
                    : "text-slate-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800 px-6 py-4">
          <Link
            href="/"
            className="text-sm text-slate-400 transition hover:text-teal-400"
          >
            ← Back to Website
          </Link>
        </div>
      </aside>
    </>
  );
}
