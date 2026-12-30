
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type StudyMaterial = {
    id: string;
    title: string;
    file_path: string;
    file_size: number;
    created_at: string;
};

export default function QuizPage() {
    const [materials, setMaterials] = useState<StudyMaterial[]>([]);
    const [selectedMaterial, setSelectedMaterial] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [questionCount, setQuestionCount] = useState(10);
    const [generatingQuiz, setGeneratingQuiz] = useState(false);
    const [quiz, setQuiz] = useState<any[]>([]);
    const [selectedAnswers, setSelectedAnswers] = useState<{
        [questionIndex: number]: number;
    }>({});
    const [submitted, setSubmitted] = useState(false);
    const [savingResult, setSavingResult] = useState(false);
    const [saveMessage, setSaveMessage] = useState("");
    const [quizTitle, setQuizTitle] = useState("");

    const score = quiz.reduce((total, question, index) => {
        return total + (
            selectedAnswers[index] === question.correctAnswer ? 1 : 0
        );
    }, 0);

    const percentage = quiz.length > 0
        ? Math.round((score / quiz.length) * 100)
        : 0;

    const handleSubmitQuiz = async () => {
        if (submitted || quiz.length === 0) return;

        if (Object.keys(selectedAnswers).length !== quiz.length) {
            setSaveMessage("Please answer all questions before submitting.");
            return;
        }

        setSavingResult(true);
        setSaveMessage("");

        const supabase = createClient();

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            setSaveMessage("Please log in again.");
            setSavingResult(false);
            return;
        }

        const { error } = await supabase
            .from("quiz_attempts")
            .insert({
                user_id: user.id,
                material_title: quizTitle,
                question_count: quiz.length,
                score: score,
                percentage: percentage,
            });

        if (error) {
            console.error("Quiz result save error:", error);
            setSaveMessage("Could not save your result. Please try again.");
        } else {
            setSubmitted(true);
            setSaveMessage("Your quiz result has been saved successfully!");
        }

        setSavingResult(false);
    };

    useEffect(() => {
        async function loadMaterials() {
            const supabase = createClient();

            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (!user) {
                window.location.href = "/login";
                return;
            }

            const { data, error } = await supabase
                .from("study_materials")
                .select("id, title, file_path, file_size, created_at")
                .order("created_at", { ascending: false });

            if (error) {
                setError(error.message);
            } else {
                setMaterials(data || []);
            }

            setLoading(false);
        }

        loadMaterials();
    }, []);

    return (
        <main className="min-h-screen bg-[var(--background)] px-5 py-8 text-[var(--foreground)] transition-colors duration-300 md:px-12">
            <div className="mx-auto max-w-4xl">
                <div className="flex items-center justify-between gap-3">
                    <Link
                        href="/"
                        className="font-merriweather text-xl font-bold text-[var(--heading)] sm:text-2xl"
                    >
                        Learnnenzo
                    </Link>

                    <Link
                        href="/dashboard"
                        className="shrink-0 rounded-lg border border-[var(--gold)] px-3 py-2 text-xs text-[var(--gold)] transition hover:bg-[var(--paper)] sm:px-4 sm:text-sm"
                    >
                        ← Dashboard
                    </Link>
                </div>

                <section className="py-8 sm:py-12">
                    <p className="text-sm uppercase tracking-[0.2em] text-[var(--gold)]">
                        Learnnenzo AI
                    </p>

                    <h1 className="mt-4 font-merriweather text-3xl font-bold text-[var(--heading)] md:text-5xl">
                        AI Quiz Generator
                    </h1>

                    <p className="mt-4 text-[var(--muted)]">
                        Turn your study materials into interactive quizzes with the help
                        of AI.
                    </p>
                </section>

                <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-[var(--card-text)] shadow-xl transition-colors duration-300 sm:p-6 md:p-8">

                    <h2 className="font-merriweather text-2xl font-bold text-[var(--card-text)]">
                        Choose Your Study Material
                    </h2>

                    <p className="mt-2 text-sm text-[var(--muted)]">
                        Select a PDF from your Library to create a quiz.
                    </p>
                    {loading ? (
                        <p className="mt-6 break-words text-center text-sm text-[var(--muted)] sm:text-base">
                            Loading your materials...
                        </p>
                    ) : error ? (
                        <p className="mt-6 break-words rounded-lg border border-red-300 bg-red-50 p-3 text-center text-sm text-red-700 sm:text-base">
                            {error}
                        </p>
                    ) : materials.length === 0 ? (
                        <div className="mt-6 rounded-xl bg-[var(--paper)] p-4 sm:p-5">
                            <p className="break-words text-sm font-semibold text-[var(--card-text)] sm:text-base">
                                No study materials found.
                            </p>
                            <p className="mt-2 break-words text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
                                Upload a PDF to your Library before generating a quiz.
                            </p>
                            <Link
                                href="/library"
                                className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-[var(--brown)] px-5 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:opacity-80 sm:w-auto"
                            >
                                Go to My Library
                            </Link>
                        </div>
                    ) : (
                        <>
                            <label
                                htmlFor="material"
                                className="mt-6 block text-sm font-semibold text-[var(--card-text)]"
                            >
                                Select a PDF
                            </label>

                            <select
                                id="material"
                                value={selectedMaterial}
                                onChange={(event) => setSelectedMaterial(event.target.value)}
                                className="mt-2 w-full min-w-0 rounded-lg border border-[var(--border)] bg-[var(--paper)] p-3 text-sm text-[var(--card-text)] outline-none focus:ring-2 focus:ring-[var(--terracotta)] sm:text-base"
                            >
                                <option value="">Choose your study material</option>
                                {materials.map((material) => (
                                    <option key={material.id} value={material.id}>
                                        {material.title}
                                    </option>
                                ))}
                            </select>

                            <div className="mt-6">
                                <label className="mb-2 block font-semibold text-[var(--card-text)]">
                                    Number of Questions
                                </label>

                                <select
                                    value={questionCount}
                                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                                    className="w-full min-w-0 rounded-lg border border-[var(--border)] bg-[var(--paper)] p-3 text-sm text-[var(--card-text)] outline-none focus:ring-2 focus:ring-[var(--terracotta)] sm:text-base"
                                >
                                    <option value={5}>5 Questions</option>
                                    <option value={10}>10 Questions</option>
                                    <option value={15}>15 Questions</option>
                                    <option value={20}>20 Questions</option>
                                </select>
                            </div>

                            <button
                                type="button"
                                disabled={!selectedMaterial || generatingQuiz}
                                onClick={async () => {
                                    try {
                                        setGeneratingQuiz(true);
                                        setError("");
                                        setSaveMessage("");

                                        const response = await fetch("/api/generate-quiz", {
                                            method: "POST",
                                            headers: {
                                                "Content-Type": "application/json",
                                            },
                                            body: JSON.stringify({
                                                materialId: selectedMaterial,
                                                questionCount,
                                            }),
                                        });

                                        const result = await response.json();

                                        if (!response.ok) {
                                            throw new Error(result.error || "Quiz generation failed.");
                                        }

                                        setQuiz(result.questions);
                                        setQuizTitle(result.title);
                                        setSelectedAnswers({});
                                        setSubmitted(false);
                                    } catch (err) {
                                        setError(
                                            err instanceof Error
                                                ? err.message
                                                : "Something went wrong."
                                        );
                                    } finally {
                                        setGeneratingQuiz(false);
                                    }
                                }}
                                className="mt-6 w-full rounded-lg bg-[var(--brown)] px-4 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50 sm:px-6 sm:text-base"
                            >
                                {generatingQuiz ? "Generating Your Quiz..." : "Generate AI Quiz"}
                            </button>

                            {quiz.length > 0 && (
                                <div className="mt-8 space-y-5 sm:mt-10 sm:space-y-6">
                                    <h2 className="font-merriweather text-xl font-bold text-[var(--card-text)] sm:text-2xl">
                                        Your AI Generated Quiz
                                    </h2>

                                    {quiz.map((question, index) => (
                                        <div
                                            key={index}
                                            className="rounded-xl border border-[var(--border)] bg-[var(--paper)] p-4 sm:p-6"
                                        >
                                            <h3 className="mb-4 break-words text-sm font-bold leading-relaxed text-[var(--card-text)] sm:text-base">
                                                Q{index + 1}. {question.question}
                                            </h3>

                                            <div className="space-y-3">
                                                {question.options.map((option: string, optionIndex: number) => (
                                                    <button
                                                        key={optionIndex}
                                                        type="button"
                                                        disabled={submitted}
                                                        onClick={() =>
                                                            setSelectedAnswers((previous) => ({
                                                                ...previous,
                                                                [index]: optionIndex,
                                                            }))
                                                        }
                                                        className={`w-full break-words rounded-lg border p-3 text-left text-sm leading-relaxed transition sm:p-4 sm:text-base ${submitted && optionIndex === question.correctAnswer
                                                            ? "border-green-600 bg-green-500/10 font-semibold text-green-700"
                                                            : submitted && selectedAnswers[index] === optionIndex
                                                                ? "border-red-600 bg-red-500/10 font-semibold text-red-700"
                                                                : selectedAnswers[index] === optionIndex
                                                                    ? "border-[var(--terracotta)] bg-[var(--cream)] font-semibold text-[var(--card-text)]"
                                                                    : "border-[var(--border)] bg-[var(--card)] text-[var(--card-text)] hover:bg-[var(--cream)]"
                                                            }`}
                                                    >
                                                        {String.fromCharCode(65 + optionIndex)}. {option}
                                                    </button>
                                                ))}
                                            </div>

                                            {submitted && (
                                                <div className="mt-5 rounded-lg border border-[var(--border)] bg-[var(--cream)] p-4">
                                                    <p className="font-bold text-[var(--card-text)]">
                                                        {selectedAnswers[index] === question.correctAnswer
                                                            ? "Correct Answer!"
                                                            : "Incorrect Answer"}
                                                    </p>

                                                    <p className="mt-2 text-sm text-[var(--card-text)]">
                                                        <strong>Explanation:</strong> {question.explanation}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        disabled={submitted || savingResult}
                                        onClick={handleSubmitQuiz}
                                        className="w-full rounded-lg bg-[var(--brown)] px-4 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50 sm:px-6 sm:text-base"
                                    >
                                        {savingResult
                                            ? "Saving Result..."
                                            : submitted
                                                ? "Quiz Submitted"
                                                : "Submit Quiz"}
                                    </button>

                                    {saveMessage && (
                                        <p className="mt-3 break-words rounded-lg border border-[var(--border)] bg-[var(--paper)] p-3 text-center text-xs font-medium text-[var(--card-text)] sm:text-sm">
                                            {saveMessage}
                                        </p>
                                    )}

                                    {submitted && (
                                        <div className="rounded-xl border border-[var(--border)] bg-[var(--cream)] p-5 text-center sm:p-7">
                                            <h2 className="break-words font-merriweather text-xl font-bold text-[var(--card-text)] sm:text-2xl">
                                                Quiz Completed!
                                            </h2>

                                            <p className="mt-3 text-base text-[var(--card-text)] sm:text-lg">
                                                Your Score: {score} / {quiz.length}
                                            </p>

                                            <p className="mt-2 text-3xl font-bold text-[var(--card-text)] sm:text-4xl">
                                                {percentage}%
                                            </p>

                                            <p className="mt-3 break-words text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                                                {percentage >= 80
                                                    ? "Excellent work!"
                                                    : percentage >= 50
                                                        ? "Good effort! Keep practising."
                                                        : "Keep learning. You can improve!"}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            <p className="mt-3 text-center text-xs text-[var(--muted)]">
                                Quiz generation is powered by Learnnenzo AI.
                            </p>
                        </>
                    )}
                </section>
            </div>
        </main>
    );
}
