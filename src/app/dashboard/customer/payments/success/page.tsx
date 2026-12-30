"use client";

import Link from "next/link";
import { CheckCircle2, ArrowRight, Receipt } from "lucide-react";

export default function PaymentSuccessPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10">
          <CheckCircle2 size={44} className="text-green-400" />
        </div>

        <h1 className="mt-6 text-2xl font-bold text-white">
          Payment Successful!
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Your payment has been processed successfully. Thank you for choosing
          CaterPro!
        </p>

        <div className="mt-6 rounded-lg border border-green-500/20 bg-green-500/10 p-4">
          <p className="text-sm font-medium text-green-400">
            Your booking payment is complete.
          </p>
        </div>

        <Link
          href="/dashboard/customer/payments"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-teal-500 px-5 py-3 font-semibold text-zinc-950 transition hover:bg-teal-400"
        >
          <Receipt size={18} />
          View Payment History
          <ArrowRight size={18} />
        </Link>

        <Link
          href="/dashboard"
          className="mt-4 inline-block text-sm text-slate-400 transition hover:text-teal-400"
        >
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}