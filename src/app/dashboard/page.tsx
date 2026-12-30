"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Loader2 } from "lucide-react";

export default function DashboardRedirectPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    const role = (session.user as typeof session.user & {
      role?: string;
    }).role;

    if (role === "Admin") {
      router.replace("/dashboard/admin");
    } else if (role === "CateringManager") {
      router.replace("/dashboard/manager");
    } else {
      router.replace("/dashboard/customer");
    }
  }, [session, isPending, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
      <div className="text-center">
        <Loader2
          className="mx-auto animate-spin text-teal-500"
          size={40}
        />
        <p className="mt-4 text-sm text-slate-400">
          Redirecting to your dashboard...
        </p>
      </div>
    </div>
  );
}