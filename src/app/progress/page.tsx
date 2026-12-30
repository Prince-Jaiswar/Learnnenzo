
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

interface QuizAttempt {
  id: string;
  material_title: string;
  question_count: number;
  score: number;
  percentage: number;
  created_at: string;
}

export default function ProgressPage() {
  const router = useRouter();

  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProgress() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { data, error } = await supabase
        .from("quiz_attempts")
        .select(
          "id, material_title, question_count, score, percentage, created_at"
        )
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setAttempts(data || []);
      }

      setLoading(false);
    }

    loadProgress();
  }, [router]);

  const totalQuizzes = attempts.length;

  const averageScore =
    totalQuizzes > 0
      ? Math.round(
          attempts.reduce((total, item) => total + item.percentage, 0) /
            totalQuizzes
        )
      : 0;

  const highestScore =
    totalQuizzes > 0
      ? Math.max(...attempts.map((item) => item.percentage))
      : 0;

  const materialsUsed = new Set(
    attempts.map((item) => item.material_title)
  ).size;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] text-[var(--foreground)]">
        Loading your learning progress...
      </div>
    );
  }

  const cardClass =
    "rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-[var(--card-text)] shadow-xl md:p-8";

  const statClass =
    "rounded-xl border border-[var(--border)] bg-[var(--paper)] p-5";

  return (
    <main className="min-h-screen bg-[var(--background)] px-5 py-8 text-[var(--foreground)] md:px-12">
      <div className="mx-auto max-w-4xl">

        <Link
          href="/dashboard"
          className="text-sm text-[var(--gold)] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <section className="py-12">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--gold)]">
            Learnnenzo AI
          </p>

          <h1 className="mt-4 font-merriweather text-3xl font-bold text-[var(--heading)] md:text-5xl">
            My Learning Progress
          </h1>

          <p className="mt-4 text-[var(--muted)]">
            Track your quiz performance and learning journey.
          </p>
        </section>

        {error && (
          <div className="mb-6 rounded-xl border border-red-400 bg-red-50 p-4 text-red-700">
            Failed to load your progress: {error}
          </div>
        )}

        <section className={cardClass}>
          <h2 className="font-merriweather text-2xl font-bold">
            Your Performance Overview
          </h2>

          <p className="mt-2 text-sm text-[var(--muted)]">
            A summary of your learning achievements.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">

            {[
              { label: "Quizzes Attempted", value: totalQuizzes },
              { label: "Average Score", value: `${averageScore}%` },
              { label: "Highest Score", value: `${highestScore}%` },
              { label: "Study Materials Used", value: materialsUsed },
            ].map((item) => (
              <div key={item.label} className={statClass}>
                <p className="text-sm font-semibold text-[var(--muted)]">
                  {item.label}
                </p>

                <h3 className="mt-3 text-4xl font-bold">
                  {item.value}
                </h3>
              </div>
            ))}

          </div>
        </section>

        <section className={`mt-8 ${cardClass}`}>
          <h2 className="font-merriweather text-2xl font-bold">
            Recent Quiz Attempts
          </h2>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Review your previously completed quizzes.
          </p>

          {attempts.length === 0 ? (
            <div className="mt-6 rounded-xl bg-[var(--paper)] p-5 text-center">

              <p className="font-semibold">
                No quiz attempts yet.
              </p>

              <p className="mt-2 text-sm text-[var(--muted)]">
                Complete your first AI quiz to see your progress here.
              </p>

              <Link
                href="/quiz"
                className="mt-4 inline-block rounded-lg bg-[var(--brown)] px-5 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:opacity-80"
              >
                Start a Quiz
              </Link>

            </div>
          ) : (
            <div className="mt-6 space-y-4">

              {attempts.map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--paper)] p-6 sm:flex-row sm:items-center"
                >

                  <div>
                    <h3 className="font-bold">
                      {attempt.material_title}
                    </h3>

                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {attempt.score} out of {attempt.question_count} correct
                    </p>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {attempt.created_at
                        ? new Date(attempt.created_at).toLocaleString()
                        : "Date unavailable"}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-2xl font-bold">
                      {attempt.percentage}%
                    </p>

                    <p className="text-sm text-[var(--muted)]">
                      {attempt.percentage >= 80
                        ? "Excellent!"
                        : attempt.percentage >= 50
                        ? "Good effort"
                        : "Keep practising"}
                    </p>
                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

      </div>
    </main>
  );
}
