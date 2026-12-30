"use client";

import Link from "next/link";
import { Ban, ArrowLeft, CreditCard } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-yellow-500/10">
          <Ban size={44} className="text-yellow-400" />
        </div>

        <h1 className="mt-6 text-2xl font-bold text-white">
          Payment Cancelled
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          You cancelled the payment process. No payment confirmation was
          received for your booking.
        </p>

        <div className="mt-6 rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4">
          <p className="text-sm text-yellow-400">
            Your booking remains unpaid.
          </p>
        </div>

        <Link
          href="/dashboard/customer/bookings"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-teal-500 px-5 py-3 font-semibold text-zinc-950 transition hover:bg-teal-400"
        >
          <CreditCard size={18} />
          Return to My Bookings
        </Link>

        <Link
          href="/dashboard"
          className="mt-4 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-teal-400"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}