
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "@/components/ThemeProvider";

export default function SettingsPage() {
    const supabase = createClient();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [activeSection, setActiveSection] = useState("security");

    const { theme, setTheme } = useTheme();

    const handleChangePassword = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setPasswordError("");
        setPasswordMessage("");

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordError("Please fill in all password fields.");
            return;
        }

        if (newPassword.length < 8) {
            setPasswordError("New password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        if (currentPassword === newPassword) {
            setPasswordError(
                "Your new password must be different from your current password."
            );
            return;
        }

        setChangingPassword(true);

        try {
            const {
                data: { user },
                error: userError,
            } = await supabase.auth.getUser();

            if (userError || !user?.email) {
                setPasswordError(
                    "Could not verify your account. Please log in again."
                );
                return;
            }

            const { error: loginError } =
                await supabase.auth.signInWithPassword({
                    email: user.email,
                    password: currentPassword,
                });

            if (loginError) {
                setPasswordError("Your current password is incorrect.");
                return;
            }

            const { error: updateError } =
                await supabase.auth.updateUser({
                    password: newPassword,
                });

            if (updateError) {
                setPasswordError(updateError.message);
                return;
            }

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            setPasswordMessage(
                "Your password has been changed successfully!"
            );

        } catch (error) {
            console.error("Password update error:", error);
            setPasswordError("Something went wrong. Please try again.");
        } finally {
            setChangingPassword(false);
        }
    };

    const navigationCards = [
        {
            id: "security",
            icon: "🔐",
            title: "Security",
            description: "Manage your password.",
        },
        {
            id: "appearance",
            icon: "🎨",
            title: "Appearance",
            description: "Manage your display preferences.",
        },
        {
            id: "account",
            icon: "👤",
            title: "Account Preferences",
            description: "Manage your account preferences.",
        },
        {
            id: "logout",
            icon: "🚪",
            title: "Logout",
            description: "Sign out of your account.",
        },
    ];

    const themeOptions = [
        {
            id: "chocolate" as const,
            icon: "🍫",
            title: "Chocolate & Cream",
            description: "Your original warm Learnnenzo theme.",
            colors: ["#493027", "#fff3df", "#c97855"],
        },
        {
            id: "light" as const,
            icon: "☀️",
            title: "Light Mode",
            description: "A clean and bright appearance.",
            colors: ["#ffffff", "#f1f1f1", "#b85c38"],
        },
        {
            id: "dark" as const,
            icon: "🌙",
            title: "Dark Mode",
            description: "A darker appearance for comfortable viewing.",
            colors: ["#000000", "#303030", "#d98261"],
        },
    ];

    return (
        <main className="min-h-screen bg-[var(--brown)] px-5 py-8 text-[var(--foreground)] transition-colors duration-300 md:px-12">

            <div className="mx-auto max-w-5xl">

                {/* Back Navigation */}
                <Link
                    href="/dashboard"
                    className="mb-8 inline-block font-medium text-[var(--gold)] transition hover:opacity-70"
                >
                    ← Back to Dashboard
                </Link>

                {/* Page Heading */}
                <div className="mb-8">
                    <h1 className="font-merriweather text-3xl font-bold text-[var(--heading)] md:text-5xl">
                        Student Settings
                    </h1>
                    <p className="mt-3 text-[var(--muted)]">
                        Manage your account, security and preferences.
                    </p>
                </div>

                {/* Settings Container */}
                <section className="rounded-2xl border border-[var(--border)] bg-[var(--cream)] p-6 transition-colors duration-300 md:p-10">

                    <h2 className="mb-6 font-merriweather text-2xl font-bold text-[var(--card-text)]">
                        Settings
                    </h2>

                    {/* Navigation Cards */}
                    <div className="grid gap-3 sm:grid-cols-2">

                        {navigationCards.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setActiveSection(item.id)}
                                aria-pressed={activeSection === item.id}
                                className={`rounded-xl border p-5 text-left transition-colors duration-300 ${activeSection === item.id
                                    ? "border-[var(--terracotta)] bg-[var(--paper)]"
                                    : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--paper)]"
                                    }`}
                            >
                                <span className="text-2xl">
                                    {item.icon}
                                </span>

                                <h3 className="mt-3 font-merriweather text-lg font-bold text-[var(--card-text)]">
                                    {item.title}
                                </h3>

                                <p className="mt-1 text-sm text-[var(--muted)]">
                                    {item.description}
                                </p>
                            </button>
                        ))}

                    </div>

                    {/* Section Content */}
                    <div className="mt-8 border-t border-[var(--border)] pt-7">

                        {/* SECURITY SETTINGS */}
                        {activeSection === "security" && (
                            <div>

                                <h3 className="font-merriweather text-xl font-bold text-[var(--card-text)]">
                                    Security Settings
                                </h3>

                                <p className="mt-2 text-[var(--muted)]">
                                    Update your password to keep your Learnnenzo account secure.
                                </p>

                                <form
                                    onSubmit={handleChangePassword}
                                    className="mt-6 space-y-5"
                                >

                                    <div>
                                        <label className="mb-2 block font-semibold text-[var(--card-text)]">
                                            Current Password
                                        </label>

                                        <input
                                            type="password"
                                            autoComplete="current-password"
                                            required
                                            value={currentPassword}
                                            onChange={(e) =>
                                                setCurrentPassword(e.target.value)
                                            }
                                            placeholder="Enter your current password"
                                            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-[var(--card-text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--terracotta)]"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block font-semibold text-[var(--card-text)]">
                                            New Password
                                        </label>

                                        <input
                                            type="password"
                                            autoComplete="new-password"
                                            required
                                            minLength={8}
                                            value={newPassword}
                                            onChange={(e) =>
                                                setNewPassword(e.target.value)
                                            }
                                            placeholder="Enter your new password"
                                            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-[var(--card-text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--terracotta)]"
                                        />

                                        <p className="mt-1 text-xs text-[var(--muted)]">
                                            Minimum 8 characters.
                                        </p>
                                    </div>

                                    <div>
                                        <label className="mb-2 block font-semibold text-[var(--card-text)]">
                                            Confirm New Password
                                        </label>

                                        <input
                                            type="password"
                                            autoComplete="new-password"
                                            required
                                            minLength={8}
                                            value={confirmPassword}
                                            onChange={(e) =>
                                                setConfirmPassword(e.target.value)
                                            }
                                            placeholder="Confirm your new password"
                                            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-[var(--card-text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--terracotta)]"
                                        />
                                    </div>

                                    {passwordError && (
                                        <p className="rounded-lg bg-red-100 p-3 text-sm font-medium text-red-800">
                                            {passwordError}
                                        </p>
                                    )}

                                    {passwordMessage && (
                                        <p className="rounded-lg bg-green-100 p-3 text-sm font-medium text-green-800">
                                            {passwordMessage}
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={changingPassword}
                                        className="rounded-lg bg-[var(--terracotta)] px-6 py-3 font-semibold text-white transition hover:opacity-80 disabled:opacity-50"
                                    >
                                        {changingPassword
                                            ? "Updating Password..."
                                            : "Change Password"}
                                    </button>

                                </form>
                            </div>
                        )}

                        {/* APPEARANCE SETTINGS */}
                        {activeSection === "appearance" && (
                            <div>

                                <h3 className="font-merriweather text-xl font-bold text-[var(--card-text)]">
                                    Appearance Settings
                                </h3>

                                <p className="mt-2 text-[var(--muted)]">
                                    Customize how Learnnenzo looks on your device.
                                </p>

                                <div className="mt-6 space-y-4">

                                    {themeOptions.map((option) => (
                                        <button
                                            key={option.id}
                                            type="button"
                                            onClick={() => setTheme(option.id)}
                                            aria-pressed={theme === option.id}
                                            className={`w-full rounded-xl border-2 p-5 text-left transition-colors duration-300 ${theme === option.id
                                                ? "border-[var(--terracotta)] bg-[var(--paper)]"
                                                : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--terracotta)]"
                                                }`}
                                        >
                                            <div className="flex items-center justify-between">

                                                <div>
                                                    <h4 className="font-merriweather font-bold text-[var(--card-text)]">
                                                        {option.icon} {option.title}
                                                    </h4>

                                                    <p className="mt-1 text-sm text-[var(--muted)]">
                                                        {option.description}
                                                    </p>
                                                </div>

                                                <span className="text-xl font-bold text-[var(--terracotta)]">
                                                    {theme === option.id ? "✓" : ""}
                                                </span>

                                            </div>

                                            {/* Theme Color Preview */}
                                            <div className="mt-4 flex gap-2">
                                                {option.colors.map((color) => (
                                                    <div
                                                        key={color}
                                                        className="h-8 w-8 rounded-full border border-[var(--border)]"
                                                        style={{
                                                            backgroundColor: color,
                                                        }}
                                                    />
                                                ))}
                                            </div>

                                        </button>
                                    ))}

                                </div>

                                <p className="mt-5 text-sm text-[var(--muted)]">
                                    Your selected theme is automatically saved on this device.
                                </p>

                            </div>
                        )}

                        {/* ACCOUNT PREFERENCES */}
                        {activeSection === "account" && (
                            <div>

                                <h3 className="font-merriweather text-xl font-bold text-[var(--card-text)]">
                                    Account Preferences
                                </h3>

                                <p className="mt-2 text-[var(--muted)]">
                                    Manage your personal account preferences.
                                </p>

                                <Link
                                    href="/profile"
                                    className="mt-4 inline-block rounded-lg bg-[var(--terracotta)] px-5 py-3 font-semibold text-white transition hover:opacity-80"
                                >
                                    Manage Profile →
                                </Link>

                            </div>
                        )}

                        {/* LOGOUT */}
                        {activeSection === "logout" && (
                            <div>

                                <h3 className="font-merriweather text-xl font-bold text-[var(--card-text)]">
                                    Logout
                                </h3>

                                <p className="mt-2 text-[var(--muted)]">
                                    You can securely sign out using the Logout option on your Dashboard.
                                </p>

                                <Link
                                    href="/dashboard"
                                    className="mt-4 inline-block rounded-lg bg-[var(--terracotta)] px-5 py-3 font-semibold text-white transition hover:opacity-80"
                                >
                                    Go to Dashboard →
                                </Link>

                            </div>
                        )}

                    </div>

                </section>

            </div>

        </main>
    );
}
