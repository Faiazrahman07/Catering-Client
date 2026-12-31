import type { Metadata } from "next";
import Link from "next/link";
import { Home, Package, SearchX } from "lucide-react";

export const metadata: Metadata = {
  title: "404 - Page Not Found | CaterPro",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-[#09090B] px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center shadow-xl sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-teal-500/10">
          <SearchX size={42} className="text-teal-400" />
        </div>

        <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-teal-400">
          404 Error
        </p>

        <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Page Not Found
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          The page you are looking for does not exist, may have been moved, or
          the link may be incorrect.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-teal-400"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <Link
            href="/packages"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-teal-500/50 hover:text-teal-400"
          >
            <Package size={18} />
            Browse Packages
          </Link>
        </div>
      </div>
    </main>
  );
}
