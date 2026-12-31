"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import DashboardSidebar from "./DashboardSidebar";
import CustomerNotificationWatcher from "./CustomerNotificationWatcher";
import {
  Menu,
  LogOut,
  Loader2,
  UserCircle,
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: string;
}

export default function DashboardLayout({
  children,
  role,
}: DashboardLayoutProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  const userRole = session
    ? (session.user as typeof session.user & { role?: string }).role
    : undefined;

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (userRole !== role) {
      router.replace("/unauthorized");
    }
  }, [isPending, session, userRole, role, router]);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      const result = await authClient.signOut();

      if (result?.error) {
        toast.error(
          result.error.message || "Unable to log out. Please try again."
        );
        return;
      }

      toast.success("Logged out successfully.");
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
        <Loader2 className="animate-spin text-teal-500" size={40} />
      </div>
    );
  }

  if (!session || userRole !== role) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#09090B]">
        <Loader2 className="animate-spin text-teal-500" size={36} />
        <p className="text-sm text-slate-400">Checking your access...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white lg:flex">
      {role === "Customer" && <CustomerNotificationWatcher />}

      <DashboardSidebar
        role={role}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="min-w-0 flex-1">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-800 bg-zinc-950/95 px-5 backdrop-blur sm:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-300 transition hover:bg-zinc-800 hover:text-white lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>

            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-white">
                {role} Dashboard
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your CaterPro activities
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden max-w-48 text-right sm:block">
              <p className="truncate text-sm font-medium text-white">
                {session.user.name}
              </p>
              <p className="truncate text-xs text-slate-500">
                {session.user.email}
              </p>
            </div>

            <UserCircle size={30} className="shrink-0 text-teal-400" />

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex min-h-10 items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-slate-300 transition hover:border-red-500 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loggingOut ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <LogOut size={17} />
              )}

              <span className="hidden sm:inline">
                Logout
              </span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-5 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
