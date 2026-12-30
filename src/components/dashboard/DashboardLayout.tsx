"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import DashboardSidebar from "./DashboardSidebar";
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

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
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

  if (!session) {
    router.replace("/login");
    return null;
  }

  const userRole = (session.user as typeof session.user & {
    role?: string;
  }).role;

  if (userRole !== role) {
    router.replace("/dashboard");
    return null;
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white lg:flex">
      <DashboardSidebar
        role={role}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="min-w-0 flex-1">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-800 bg-zinc-950/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="text-slate-300 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-lg font-semibold text-white">
                {role} Dashboard
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your CaterPro activities
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-white">
                {session.user.name}
              </p>
              <p className="text-xs text-slate-500">
                {session.user.email}
              </p>
            </div>

            <UserCircle size={30} className="text-teal-400" />

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-slate-300 transition hover:border-red-500 hover:text-red-400 disabled:opacity-50"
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