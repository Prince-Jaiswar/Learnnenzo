"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type StudyPlan = {
    id: string;
    title: string;
    subject: string;
    study_date: string;
    start_time: string | null;
    duration: number;
    is_completed: boolean;
};

function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export default function PlannerPage() {
    const router = useRouter();

    const [plans, setPlans] = useState<StudyPlan[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [studyDate, setStudyDate] = useState(getToday());
    const [startTime, setStartTime] = useState("");
    const [duration, setDuration] = useState(60);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [calendarDate, setCalendarDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(getToday());

    const supabase = createClient();

    useEffect(() => {
        loadPlans();
    }, []);

    const loadPlans = async () => {
        setLoading(true);
        setError("");

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            router.push("/login");
            return;
        }

        const { data, error } = await supabase
            .from("study_plans")
            .select("*")
            .order("study_date", { ascending: true })
            .order("start_time", { ascending: true });

        if (error) {
            console.error("Study plans loading error:", error);
            setError("Could not load your study plans.");
        } else {
            setPlans(data || []);
        }

        setLoading(false);
    };

    const resetForm = () => {
        setTitle("");
        setSubject("");
        setStudyDate(getToday());
        setStartTime("");
        setDuration(60);
        setEditingId(null);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            setError("Please log in again.");
            setSaving(false);
            return;
        }

        const planData = {
            title: title.trim(),
            subject: subject.trim(),
            study_date: studyDate,
            start_time: startTime || null,
            duration,
        };

        let result;

        if (editingId) {
            result = await supabase
                .from("study_plans")
                .update(planData)
                .eq("id", editingId)
                .eq("user_id", user.id);
        } else {
            result = await supabase
                .from("study_plans")
                .insert({
                    ...planData,
                    user_id: user.id,
                });
        }

        if (result.error) {
            console.error("Study plan save error:", result.error);
            setError("Could not save your study plan. Please try again.");
        } else {
            setMessage(
                editingId
                    ? "Study plan updated successfully!"
                    : "Study plan added successfully!"
            );

            resetForm();
            await loadPlans();
        }

        setSaving(false);
    };

    const handleEdit = (plan: StudyPlan) => {
        setEditingId(plan.id);
        setTitle(plan.title);
        setSubject(plan.subject);
        setStudyDate(plan.study_date);
        setStartTime(plan.start_time || "");
        setDuration(plan.duration);

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleComplete = async (plan: StudyPlan) => {
        const { error } = await supabase
            .from("study_plans")
            .update({ is_completed: !plan.is_completed })
            .eq("id", plan.id);

        if (error) {
            setError("Could not update the study plan.");
            return;
        }

        await loadPlans();
    };

    const handleDelete = async (id: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this study plan?"
        );

        if (!confirmed) return;

        const { error } = await supabase
            .from("study_plans")
            .delete()
            .eq("id", id);

        if (error) {
            setError("Could not delete the study plan.");
            return;
        }

        if (editingId === id) {
            resetForm();
        }

        setMessage("Study plan deleted successfully!");
        await loadPlans();
    };

    const pendingPlans = plans.filter((plan) => !plan.is_completed);
    const completedPlans = plans.filter((plan) => plan.is_completed);
    const todayPlans = plans.filter(
        (plan) => plan.study_date === getToday()
    );

    const todayCompletedPlans = todayPlans.filter(
        (plan) => plan.is_completed
    );

    const todayPendingPlans = todayPlans.filter(
        (plan) => !plan.is_completed
    );

    const totalStudyMinutes = todayPlans.reduce(
        (total, plan) => total + plan.duration,
        0
    );

    const completedStudyMinutes = todayCompletedPlans.reduce(
        (total, plan) => total + plan.duration,
        0
    );

    const dailyProgress = totalStudyMinutes > 0
        ? Math.round((completedStudyMinutes / totalStudyMinutes) * 100)
        : 0;

    const completedStudyDates = [
        ...new Set(
            plans
                .filter((plan) => plan.is_completed)
                .map((plan) => plan.study_date)
        ),
    ].sort();

    const completedDateSet = new Set(completedStudyDates);

    const getDateFromString = (dateString: string) => {
        const [year, month, day] = dateString.split("-").map(Number);
        return new Date(year, month - 1, day);
    };

    const todayDate = getDateFromString(getToday());

    const yesterdayDate = new Date(todayDate);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);

    const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    let currentStreak = 0;

    const streakStartDate = completedDateSet.has(getToday())
        ? todayDate
        : yesterdayDate;

    const streakStartKey = formatDate(streakStartDate);

    if (completedDateSet.has(streakStartKey)) {
        const checkDate = new Date(streakStartDate);

        while (completedDateSet.has(formatDate(checkDate))) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
        }
    }

    let longestStreak = 0;
    let runningStreak = 0;
    let previousDate: Date | null = null;

    completedStudyDates.forEach((dateString) => {
        const currentDate = getDateFromString(dateString);

        if (previousDate) {
            const difference =
                (currentDate.getTime() - previousDate.getTime()) /
                (1000 * 60 * 60 * 24);

            runningStreak = difference === 1 ? runningStreak + 1 : 1;
        } else {
            runningStreak = 1;
        }

        longestStreak = Math.max(longestStreak, runningStreak);
        previousDate = currentDate;
    });

    const lastStudyDate =
        completedStudyDates.length > 0
            ? completedStudyDates[completedStudyDates.length - 1]
            : null;

    const calendarYear = calendarDate.getFullYear();
    const calendarMonth = calendarDate.getMonth();

    const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();

    const calendarDays = [
        ...Array(firstDay).fill(null),
        ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ];

    const selectedDatePlans = plans.filter(
        (plan) => plan.study_date === selectedDate
    );

    const changeMonth = (amount: number) => {
        setCalendarDate(
            new Date(calendarYear, calendarMonth + amount, 1)
        );
    };

    const inputClass =
        "w-full rounded-lg border border-[var(--border)] bg-[var(--paper)] px-4 py-3 text-[var(--card-text)] outline-none focus:border-[var(--gold)]";

    const cardClass =
        "rounded-2xl bg-[var(--card)] p-6 text-[var(--card-text)] md:p-8";

    const smallCardClass =
        "rounded-xl bg-[var(--paper)] p-5";

    const primaryButtonClass =
        "rounded-lg bg-[var(--brown)] px-6 py-3 font-semibold text-[var(--foreground)] transition hover:opacity-80 disabled:opacity-50";

    const secondaryButtonClass =
        "rounded-lg border border-[var(--border)] px-3 py-2 font-semibold text-[var(--card-text)] transition hover:bg-[var(--paper)]";

    return (
        <main className="min-h-screen bg-[var(--background)] px-5 py-8 text-[var(--foreground)] md:px-12">
            <div className="mx-auto max-w-4xl">

                <Link
                    href="/dashboard"
                    className="mb-8 inline-block font-medium text-[var(--gold)] hover:opacity-80"
                >
                    ← Back to Dashboard
                </Link>

                <div className="mb-8">
                    <h1 className="font-merriweather text-3xl font-bold text-[var(--heading)] md:text-5xl">
                        Study Planner
                    </h1>

                    <p className="mt-3 text-[var(--muted)]">
                        Organize your study sessions and stay on track with your learning.
                    </p>
                </div>

                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {[
                        { label: "Total Tasks", value: plans.length },
                        { label: "Pending", value: pendingPlans.length },
                        { label: "Completed", value: completedPlans.length },
                    ].map((item) => (
                        <div key={item.label} className="rounded-xl bg-[var(--card)] p-5">
                            <p className="text-sm text-[var(--muted)]">{item.label}</p>
                            <h2 className="mt-2 text-3xl font-bold text-[var(--card-text)]">
                                {item.value}
                            </h2>
                        </div>
                    ))}
                </div>

                <section className={`mb-8 ${cardClass}`}>
                    <h2 className="mb-6 font-merriweather text-2xl font-bold">
                        {editingId ? "Edit Study Task" : "Add a Study Task"}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label className="mb-2 block font-semibold">
                                Task Title
                            </label>

                            <input
                                type="text"
                                required
                                maxLength={100}
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Complete Unit 2 notes"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block font-semibold">
                                Subject
                            </label>

                            <input
                                type="text"
                                required
                                maxLength={100}
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                placeholder="e.g. Advanced Web Development"
                                className={inputClass}
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block font-semibold">
                                    Study Date
                                </label>

                                <input
                                    type="date"
                                    required
                                    value={studyDate}
                                    onChange={(e) => setStudyDate(e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="mb-2 block font-semibold">
                                    Start Time
                                </label>

                                <input
                                    type="time"
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block font-semibold">
                                Study Duration
                            </label>

                            <select
                                value={duration}
                                onChange={(e) => setDuration(Number(e.target.value))}
                                className={inputClass}
                            >
                                <option value={30}>30 minutes</option>
                                <option value={60}>1 hour</option>
                                <option value={90}>1 hour 30 minutes</option>
                                <option value={120}>2 hours</option>
                                <option value={180}>3 hours</option>
                                <option value={240}>4 hours</option>
                            </select>
                        </div>

                        {error && (
                            <p className="text-sm font-medium text-red-600">{error}</p>
                        )}

                        {message && (
                            <p className="text-sm font-medium text-green-700">{message}</p>
                        )}

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="submit"
                                disabled={saving}
                                className={primaryButtonClass}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Study Task"
                                        : "Add Study Task"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className={secondaryButtonClass}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                {loading ? (
                    <div className="rounded-xl bg-[var(--card)] p-8 text-center text-[var(--card-text)]">
                        Loading your study plans...
                    </div>
                ) : (
                    <>

                        <section className={`mb-8 ${cardClass}`}>
                            <h2 className="mb-6 font-merriweather text-2xl font-bold">
                                🔥 Study Streak Tracker
                            </h2>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className={`${smallCardClass} text-center`}>
                                    <p className="text-sm font-semibold text-[var(--muted)]">
                                        Current Streak
                                    </p>

                                    <h3 className="mt-3 text-5xl font-bold">
                                        🔥 {currentStreak}
                                    </h3>

                                    <p className="mt-2 text-sm text-[var(--muted)]">
                                        {currentStreak === 1 ? "Day" : "Days"}
                                    </p>
                                </div>

                                <div className={`${smallCardClass} text-center`}>
                                    <p className="text-sm font-semibold text-[var(--muted)]">
                                        Longest Streak
                                    </p>

                                    <h3 className="mt-3 text-5xl font-bold">
                                        🏆 {longestStreak}
                                    </h3>

                                    <p className="mt-2 text-sm text-[var(--muted)]">
                                        {longestStreak === 1 ? "Day" : "Days"}
                                    </p>
                                </div>
                            </div>

                            <div className={`${smallCardClass} mt-5 text-center`}>
                                <p className="font-semibold">
                                    {currentStreak === 0
                                        ? "Start your study journey today! 🌱"
                                        : currentStreak < 3
                                            ? "Great start! Keep showing up! 💪"
                                            : currentStreak < 7
                                                ? "You're building a great habit! 🌟"
                                                : currentStreak < 30
                                                    ? "Amazing consistency! Keep going! 🚀"
                                                    : "Incredible dedication! You're a study champion! 🏆"}
                                </p>

                                <p className="mt-2 text-sm text-[var(--muted)]">
                                    {lastStudyDate
                                        ? `Last completed study day: ${new Date(`${lastStudyDate}T00:00:00`).toLocaleDateString("en-IN", {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        })}`
                                        : "Complete your first study task to start your streak."}
                                </p>
                            </div>
                        </section>

                        <section className={`mb-8 ${cardClass}`}>
                            <h2 className="mb-6 font-merriweather text-2xl font-bold">
                                Daily Study Overview
                            </h2>

                            <p className="mb-5 text-sm text-[var(--muted)]">
                                Your study summary for{" "}
                                {new Date(`${getToday()}T00:00:00`).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </p>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div className={smallCardClass}>
                                    <p className="text-sm font-medium text-[var(--muted)]">
                                        Planned Study Time
                                    </p>
                                    <h3 className="mt-2 text-3xl font-bold">
                                        {Math.floor(totalStudyMinutes / 60)}h {totalStudyMinutes % 60}m
                                    </h3>
                                </div>

                                <div className={smallCardClass}>
                                    <p className="text-sm font-medium text-[var(--muted)]">
                                        Completed Study Time
                                    </p>
                                    <h3 className="mt-2 text-3xl font-bold">
                                        {Math.floor(completedStudyMinutes / 60)}h {completedStudyMinutes % 60}m
                                    </h3>
                                </div>

                                <div className={smallCardClass}>
                                    <p className="text-sm font-medium text-[var(--muted)]">
                                        Pending Tasks
                                    </p>
                                    <h3 className="mt-2 text-3xl font-bold">
                                        {todayPendingPlans.length}
                                    </h3>
                                </div>
                            </div>

                            <div className="mt-7">
                                <div className="mb-2 flex items-center justify-between">
                                    <p className="font-semibold">
                                        Daily Completion
                                    </p>

                                    <p className="font-bold">
                                        {dailyProgress}%
                                    </p>
                                </div>

                                <div className="h-4 overflow-hidden rounded-full bg-[var(--border)]">
                                    <div
                                        className="h-full rounded-full bg-[var(--gold)] transition-all duration-500"
                                        style={{ width: `${dailyProgress}%` }}
                                    />
                                </div>

                                <p className="mt-2 text-sm text-[var(--muted)]">
                                    {todayCompletedPlans.length} of {todayPlans.length} tasks completed today.
                                </p>
                            </div>
                        </section>

                        <section className={`mb-8 ${cardClass}`}>
                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="font-merriweather text-2xl font-bold">
                                    Study Calendar
                                </h2>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => changeMonth(-1)}
                                        className={secondaryButtonClass}
                                    >
                                        ←
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => changeMonth(1)}
                                        className={secondaryButtonClass}
                                    >
                                        →
                                    </button>
                                </div>
                            </div>

                            <h3 className="mb-5 text-center text-xl font-bold">
                                {calendarDate.toLocaleDateString("en-IN", {
                                    month: "long",
                                    year: "numeric",
                                })}
                            </h3>

                            <div className="grid grid-cols-7 gap-2 text-center">
                                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                                    <div
                                        key={day}
                                        className="py-2 text-sm font-bold text-[var(--muted)]"
                                    >
                                        {day}
                                    </div>
                                ))}

                                {calendarDays.map((day, index) => {
                                    if (day === null) {
                                        return <div key={`empty-${index}`} />;
                                    }

                                    const dateString = [
                                        calendarYear,
                                        String(calendarMonth + 1).padStart(2, "0"),
                                        String(day).padStart(2, "0"),
                                    ].join("-");

                                    const dayPlans = plans.filter(
                                        (plan) => plan.study_date === dateString
                                    );

                                    const isSelected = selectedDate === dateString;
                                    const isToday = getToday() === dateString;

                                    return (
                                        <button
                                            key={dateString}
                                            type="button"
                                            onClick={() => setSelectedDate(dateString)}
                                            className={`relative flex min-h-12 flex-col items-center justify-center rounded-lg text-sm font-semibold transition ${isSelected
                                                ? "bg-[var(--brown)] text-[var(--foreground)]"
                                                : "text-[var(--card-text)] hover:bg-[var(--paper)]"
                                                } ${isToday && !isSelected ? "border-2 border-[var(--gold)]" : ""}`}
                                        >
                                            {day}

                                            {dayPlans.length > 0 && (
                                                <span
                                                    className={`mt-1 h-1.5 w-1.5 rounded-full ${isSelected ? "bg-[var(--gold)]" : "bg-[var(--terracotta)]"}`}
                                                />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-6 border-t border-[var(--border)] pt-5">
                                <h3 className="mb-3 font-merriweather text-lg font-bold">
                                    Tasks for {new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                </h3>

                                {selectedDatePlans.length === 0 ? (
                                    <p className="text-sm text-[var(--muted)]">
                                        No study tasks scheduled for this date.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {selectedDatePlans.map((plan) => (
                                            <div
                                                key={plan.id}
                                                className="rounded-lg bg-[var(--paper)] p-4"
                                            >
                                                <p className="font-semibold">
                                                    {plan.title}
                                                </p>

                                                <p className="mt-1 text-sm text-[var(--muted)]">
                                                    {plan.subject} · {plan.duration} minutes
                                                </p>

                                                <p className="mt-1 text-xs text-[var(--muted)]">
                                                    {plan.start_time
                                                        ? `Start: ${plan.start_time.slice(0, 5)}`
                                                        : "Time not specified"}
                                                    {" · "}
                                                    {plan.is_completed ? "Completed" : "Pending"}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-5 font-merriweather text-2xl font-bold text-[var(--heading)]">
                                Upcoming Study Tasks
                            </h2>

                            {pendingPlans.length === 0 ? (
                                <div className="rounded-xl bg-[var(--card)] p-8 text-center text-[var(--muted)]">
                                    No pending tasks yet. Add your first study task above!
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {pendingPlans.map((plan) => (
                                        <div
                                            key={plan.id}
                                            className="rounded-xl bg-[var(--card)] p-5 text-[var(--card-text)]"
                                        >
                                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                                <div className="flex-1">
                                                    <h3 className="text-lg font-bold">
                                                        {plan.title}
                                                    </h3>

                                                    <p className="mt-1 text-[var(--muted)]">
                                                        {plan.subject}
                                                    </p>

                                                    <p className="mt-2 text-sm text-[var(--muted)]">
                                                        📅 {plan.study_date}
                                                        {plan.start_time && ` · 🕒 ${plan.start_time.slice(0, 5)}`}
                                                        {" · "}⏱️ {plan.duration} minutes
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleComplete(plan)}
                                                        className="rounded-lg bg-[var(--brown)] px-3 py-2 text-sm font-semibold text-[var(--foreground)] hover:opacity-80"
                                                    >
                                                        Mark Done
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(plan)}
                                                        className={secondaryButtonClass}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(plan.id)}
                                                        className="rounded-lg border border-red-400 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-5 font-merriweather text-2xl font-bold text-[var(--heading)]">
                                Completed Tasks
                            </h2>

                            {completedPlans.length === 0 ? (
                                <div className="rounded-xl bg-[var(--card)] p-8 text-center text-[var(--muted)]">
                                    Your completed tasks will appear here.
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {completedPlans.map((plan) => (
                                        <div
                                            key={plan.id}
                                            className="rounded-xl bg-[var(--card)] p-5 text-[var(--card-text)]"
                                        >
                                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                                <div className="flex-1">
                                                    <h3 className="font-bold line-through">
                                                        {plan.title}
                                                    </h3>

                                                    <p className="mt-1 text-[var(--muted)]">
                                                        {plan.subject}
                                                    </p>

                                                    <p className="mt-2 text-sm text-[var(--muted)]">
                                                        📅 {plan.study_date} · ⏱️ {plan.duration} minutes
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleComplete(plan)}
                                                        className={secondaryButtonClass}
                                                    >
                                                        Undo
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(plan.id)}
                                                        className="rounded-lg border border-red-400 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </main>
    );
}