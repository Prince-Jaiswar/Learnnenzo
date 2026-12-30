
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const supabase = createClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage(
      "Registration successful! Please check your email for a confirmation link if email confirmation is enabled."
    );

    setFullName("");
    setEmail("");
    setPassword("");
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
            Your journey to smarter learning begins here.
          </p>
        </div>

        <h1 className="text-center font-merriweather text-2xl font-bold text-[var(--heading)]">
          Create Your Account
        </h1>

        <p className="mb-7 mt-2 text-center text-sm text-[var(--muted)]">
          Join Learnnenzo and make learning personal.
        </p>

        <form onSubmit={handleSignup} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--card-text)]">
              Full Name
            </label>

            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              required
              className={inputClass}
            />
          </div>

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
              placeholder="Create a password"
              minLength={6}
              required
              className={inputClass}
            />

            <p className="mt-2 text-xs text-[var(--muted)]">
              Use at least 6 characters.
            </p>
          </div>

          {error && (
            <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {message && (
            <p className="rounded-lg bg-green-100 p-3 text-sm text-green-800">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[var(--brown)] py-3 font-medium text-[var(--foreground)] transition hover:opacity-80 disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[var(--muted)]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[var(--terracotta)] hover:underline"
          >
            Log in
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
