"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { Mail, Lock, Loader2 } from "lucide-react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type UserWithRole = {
  role?: string;
};

const getDashboardPath = (role?: string): string => {
  switch (role) {
    case "Admin":
      return "/dashboard/admin";
    case "CateringManager":
      return "/dashboard/manager";
    case "Customer":
      return "/dashboard/customer";
    default:
      return "/dashboard/customer";
  }
};

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const validate = (): string => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      return "Email address is required.";
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      return "Please enter a valid email address.";
    }

    if (!password) {
      return "Password is required.";
    }

    return "";
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }

    try {
      setLoading(true);

      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        const message =
          result.error.message || "Invalid email or password.";
        setError(message);
        toast.error(message);
        return;
      }

      const user = result.data?.user as UserWithRole | undefined;
      const redirectPath = getDashboardPath(user?.role);

      toast.success("Logged in successfully.");
      router.replace(redirectPath);
      router.refresh();
    } catch (error) {
      console.error("Login error:", error);
      const message = "Something went wrong while logging in. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090B] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8 shadow-xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">
            Welcome Back
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Login to continue with CaterPro.
          </p>
        </div>

        <form onSubmit={handleLogin} noValidate className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-zinc-700 bg-zinc-800 px-4">
              <Mail size={18} className="text-slate-400" />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                aria-label="Email Address"
                required
                className="w-full min-w-0 bg-transparent py-3 text-white outline-none placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-zinc-700 bg-zinc-800 px-4">
              <Lock size={18} className="text-slate-400" />
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                aria-label="Password"
                required
                className="w-full min-w-0 bg-transparent py-3 text-white outline-none placeholder:text-slate-500"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 py-3 font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-teal-400 hover:text-teal-300"
          >
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}