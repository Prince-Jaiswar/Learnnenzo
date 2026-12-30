
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  const inputClass =
    "w-full rounded-lg border border-[var(--border)] bg-[var(--paper)] px-4 py-3 text-sm text-[var(--card-text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--gold)]";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-5 py-12 transition-colors">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-[var(--card-text)] shadow-2xl transition-colors">

        <div className="mb-8 text-center">
          <Link
            href="/"
            className="font-merriweather text-3xl font-bold text-[var(--heading)]"
          >
            Learnnenzo
          </Link>

          <p className="mt-3 text-sm text-[var(--muted)]">
            Welcome back to your learning journey.
          </p>
        </div>

        <h1 className="text-center font-merriweather text-2xl font-bold text-[var(--heading)]">
          Welcome Back
        </h1>

        <p className="mb-7 mt-2 text-center text-sm text-[var(--muted)]">
          Log in to continue learning.
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--card-text)]">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--card-text)]">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className={inputClass}
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[var(--brown)] py-3 font-medium text-[var(--foreground)] transition hover:opacity-80 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[var(--muted)]">
          Don't have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[var(--terracotta)] hover:underline"
          >
            Sign up
          </Link>
        </p>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs text-[var(--muted)] transition hover:text-[var(--heading)]"
          >
            ← Back to Home
          </Link>
        </div>

      </div>
    </main>
  );
}
