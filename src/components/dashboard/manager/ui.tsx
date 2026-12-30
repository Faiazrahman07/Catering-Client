"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Receipt,
  RefreshCw,
  X,
  XCircle,
} from "lucide-react";
import type { NoticeMessage } from "./types";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-slate-400">{description}</p>
      </div>

      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-400">{title}</p>

        <div className="rounded-lg bg-teal-500/10 p-3 text-teal-400">
          {icon}
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold text-white">{value}</h3>
    </div>
  );
}

export function NoticeBanner({
  notice,
  onClose,
}: {
  notice: NoticeMessage;
  onClose?: () => void;
}) {
  const success = notice.type === "success";

  return (
    <div
      role="status"
      className={`flex items-start justify-between gap-3 rounded-xl border p-4 text-sm ${
        success
          ? "border-teal-500/20 bg-teal-500/10 text-teal-400"
          : "border-red-500/20 bg-red-500/10 text-red-400"
      }`}
    >
      <div className="flex items-start gap-2.5">
        {success ? (
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
        ) : (
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
        )}
        <p>{notice.message}</p>
      </div>

      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="shrink-0 opacity-70 transition hover:opacity-100"
        >
          <X size={17} />
        </button>
      ) : null}
    </div>
  );
}

export function LoadingState({
  className = "min-h-64",
}: {
  className?: string;
}) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Loader2 size={38} className="animate-spin text-teal-500" />
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
      <p className="text-red-400">{message}</p>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-zinc-900 text-center ${
        compact ? "px-6 py-12" : "px-6 py-16"
      }`}
    >
      <div className="text-slate-600">{icon}</div>

      <h2 className="mt-5 text-xl font-semibold text-white">{title}</h2>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
        {description}
      </p>

      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function BookingStatusBadge({ status }: { status: string }) {
  const statusStyles: Record<string, string> = {
    Pending: "bg-yellow-500/10 text-yellow-400",
    Confirmed: "bg-blue-500/10 text-blue-400",
    Preparation: "bg-purple-500/10 text-purple-400",
    "In Progress": "bg-teal-500/10 text-teal-400",
    Completed: "bg-green-500/10 text-green-400",
    Rejected: "bg-red-500/10 text-red-400",
    Cancelled: "bg-red-500/10 text-red-400",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
        statusStyles[status] || "bg-zinc-700 text-slate-300"
      }`}
    >
      {status}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Paid: "bg-green-500/10 text-green-400",
    Pending: "bg-yellow-500/10 text-yellow-400",
    Failed: "bg-red-500/10 text-red-400",
    Refunded: "bg-blue-500/10 text-blue-400",
    Unpaid: "bg-yellow-500/10 text-yellow-400",
  };

  const icons: Record<string, ReactNode> = {
    Paid: <CheckCircle2 size={14} />,
    Pending: <Clock size={14} />,
    Failed: <XCircle size={14} />,
    Refunded: <Receipt size={14} />,
    Unpaid: <Clock size={14} />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
        styles[status] || "bg-zinc-700 text-slate-300"
      }`}
    >
      {icons[status] || <CreditCard size={14} />}
      {status}
    </span>
  );
}

export function InfoItem({
  icon,
  label,
  value,
  breakAll = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  breakAll?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="rounded-lg bg-teal-500/10 p-3 text-teal-400">{icon}</div>

      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p
          className={`mt-1 text-sm font-medium text-white ${
            breakAll ? "break-all" : "break-words"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

export function PrimaryLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
    >
      {children}
    </Link>
  );
}

export function BackLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-teal-400"
    >
      <ArrowLeft size={18} />
      {children}
    </Link>
  );
}
