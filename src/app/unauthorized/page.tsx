import type { Metadata } from "next";
import Link from "next/link";
import { Home, LayoutDashboard, LogIn, ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Unauthorized | CaterPro",
  description: "You do not have permission to access this page.",
};

export default function UnauthorizedPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-[#09090B] px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center shadow-xl sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10">
          <ShieldAlert size={42} className="text-red-400" />
        </div>

        <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-red-400">
          401 Unauthorized
        </p>

        <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Access Denied
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          You do not have permission to view this page. Your account role may
          not have access to this area of CaterPro.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-teal-400"
          >
            <Home size={18} />
            Go to Home
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-teal-500/50 hover:text-teal-400"
          >
            <LayoutDashboard size={18} />
            My Dashboard
          </Link>

          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-teal-500/50 hover:text-teal-400"
          >
            <LogIn size={18} />
            Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
