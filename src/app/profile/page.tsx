
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type StudentProfile = {
    id: string;
    full_name: string | null;
    email: string | null;
    avatar_url: string | null;
    created_at: string;
};

export default function ProfilePage() {
    const router = useRouter();
    const supabase = createClient();

    const [profile, setProfile] = useState<StudentProfile | null>(null);
    const [fullName, setFullName] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState("");
    const [uploadingAvatar, setUploadingAvatar] = useState(false);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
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
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

        if (error) {
            console.error("Profile loading error:", error);
            setError(error.message);
        } else {
            setProfile(data);
            setFullName(data.full_name || "");

            if (data.avatar_url) {
                const { data: signedData, error: signedError } =
                    await supabase.storage
                        .from("profile-avatars")
                        .createSignedUrl(data.avatar_url, 3600);

                if (signedError) {
                    console.error("Avatar URL error:", signedError);
                } else {
                    setAvatarPreview(signedData.signedUrl);
                }
            }
        }

        setLoading(false);
    };

    const handleAvatarSelect = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setError("");
        setMessage("");

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Please select a JPG, PNG or WEBP image.");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Image size must be less than 2 MB.");
            e.target.value = "";
            return;
        }

        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
    };

    const handleAvatarUpload = async () => {
        if (!avatarFile || !profile) return;

        setUploadingAvatar(true);
        setError("");
        setMessage("");

        const extension = avatarFile.type === "image/jpeg"
            ? "jpg"
            : avatarFile.type === "image/png"
                ? "png"
                : "webp";

        const filePath = `${profile.id}/avatar-${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
            .from("profile-avatars")
            .upload(filePath, avatarFile, {
                contentType: avatarFile.type,
                upsert: false,
            });

        if (uploadError) {
            console.error("Avatar upload error:", uploadError);
            setError("Could not upload your picture. Please try again.");
            setUploadingAvatar(false);
            return;
        }

        const { error: updateError } = await supabase
            .from("profiles")
            .update({
                avatar_url: filePath,
                updated_at: new Date().toISOString(),
            })
            .eq("id", profile.id);

        if (updateError) {
            console.error("Avatar profile update error:", updateError);

            await supabase.storage
                .from("profile-avatars")
                .remove([filePath]);

            setError("Picture uploaded, but could not update your profile.");
            setUploadingAvatar(false);
            return;
        }

        const { data: signedData, error: signedError } =
            await supabase.storage
                .from("profile-avatars")
                .createSignedUrl(filePath, 3600);

        if (signedError) {
            console.error("Signed URL error:", signedError);
            setError("Picture saved, but could not display it. Refresh the page.");
        } else {
            setAvatarPreview(signedData.signedUrl);
            setMessage("Profile picture updated successfully!");
        }

        if (profile.avatar_url) {
            await supabase.storage
                .from("profile-avatars")
                .remove([profile.avatar_url]);
        }

        setProfile({
            ...profile,
            avatar_url: filePath,
        });

        setAvatarFile(null);
        setUploadingAvatar(false);
    };

    const handleRemoveAvatar = async () => {
        if (!profile?.avatar_url) return;

        setUploadingAvatar(true);
        setError("");
        setMessage("");

        const oldPath = profile.avatar_url;

        const { error: updateError } = await supabase
            .from("profiles")
            .update({
                avatar_url: null,
                updated_at: new Date().toISOString(),
            })
            .eq("id", profile.id);

        if (updateError) {
            console.error("Avatar removal error:", updateError);
            setError("Could not remove your profile picture.");
            setUploadingAvatar(false);
            return;
        }

        const { error: deleteError } = await supabase.storage
            .from("profile-avatars")
            .remove([oldPath]);

        if (deleteError) {
            console.error("Avatar file deletion error:", deleteError);
            setMessage("Picture removed from your profile. An old file may remain in storage.");
        } else {
            setMessage("Profile picture removed successfully!");
        }

        setProfile({
            ...profile,
            avatar_url: null,
        });

        setAvatarPreview("");
        setAvatarFile(null);
        setUploadingAvatar(false);
    };

    const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!profile || !fullName.trim()) {
            setError("Please enter your full name.");
            return;
        }

        setSaving(true);
        setError("");
        setMessage("");

        const { error } = await supabase
            .from("profiles")
            .update({
                full_name: fullName.trim(),
                updated_at: new Date().toISOString(),
            })
            .eq("id", profile.id);

        if (error) {
            console.error("Profile update error:", error);
            setError("Could not update your profile. Please try again.");
        } else {
            setProfile({
                ...profile,
                full_name: fullName.trim(),
            });

            setEditing(false);
            setMessage("Your profile was updated successfully!");
        }

        setSaving(false);
    };

    const inputClass =
        "w-full rounded-lg border border-[var(--border)] bg-[var(--paper)] px-4 py-3 text-[var(--card-text)] outline-none transition focus:border-[var(--gold)] disabled:opacity-80";

    const labelClass =
        "mb-2 block font-semibold text-[var(--card-text)]";

    const primaryButtonClass =
        "rounded-lg bg-[var(--brown)] px-5 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:opacity-80 disabled:opacity-50";

    const secondaryButtonClass =
        "rounded-lg bg-[var(--soft-brown)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-80 disabled:opacity-50";

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[var(--background)] text-[var(--foreground)]">
                Loading your profile...
            </main>
        );
    }

    if (!profile) {
        return (
            <main className="min-h-screen bg-[var(--background)] px-5 py-12">
                <div className="mx-auto max-w-2xl rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-[var(--card-text)]">
                    <p className="text-red-600">
                        {error || "Profile not found."}
                    </p>

                    <Link
                        href="/dashboard"
                        className="mt-5 inline-block font-semibold text-[var(--gold)] underline"
                    >
                        Back to Dashboard
                    </Link>
                </div>
            </main>
        );
    }

    const initials = (profile.full_name || profile.email || "S")
        .trim()
        .charAt(0)
        .toUpperCase();

    return (
        <main className="min-h-screen bg-[var(--background)] px-5 py-8 text-[var(--foreground)] transition-colors md:px-12">
            <div className="mx-auto max-w-3xl">

                <Link
                    href="/dashboard"
                    className="mb-8 inline-block font-medium text-[var(--gold)] transition hover:opacity-75"
                >
                    ← Back to Dashboard
                </Link>

                <div className="mb-8">
                    <h1 className="font-merriweather text-3xl font-bold text-[var(--heading)] md:text-5xl">
                        Student Profile
                    </h1>

                    <p className="mt-3 text-[var(--muted)]">
                        Manage your personal information and account details.
                    </p>
                </div>

                <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-[var(--card-text)] shadow-sm transition-colors md:p-10">

                    <div className="mb-8 flex flex-col items-center text-center">

                        {avatarPreview ? (
                            <img
                                src={avatarPreview}
                                alt="Profile picture"
                                className="h-28 w-28 rounded-full border-4 border-[var(--border)] object-cover"
                            />
                        ) : (
                            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[var(--brown)] text-4xl font-bold text-[var(--foreground)]">
                                {initials}
                            </div>
                        )}

                        <h2 className="mt-4 font-merriweather text-2xl font-bold text-[var(--heading)]">
                            {profile.full_name || "Student"}
                        </h2>

                        <p className="mt-1 text-[var(--muted)]">
                            {profile.email}
                        </p>

                        <div className="mt-5 flex flex-wrap justify-center gap-3">

                            <label className={`${primaryButtonClass} cursor-pointer`}>
                                Choose Picture
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleAvatarSelect}
                                    className="hidden"
                                    disabled={uploadingAvatar}
                                />
                            </label>

                            {avatarFile && (
                                <button
                                    type="button"
                                    onClick={handleAvatarUpload}
                                    disabled={uploadingAvatar}
                                    className={secondaryButtonClass}
                                >
                                    {uploadingAvatar ? "Uploading..." : "Upload Picture"}
                                </button>
                            )}

                            {profile.avatar_url && !avatarFile && (
                                <button
                                    type="button"
                                    onClick={handleRemoveAvatar}
                                    disabled={uploadingAvatar}
                                    className="rounded-lg border border-red-600 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                >
                                    Remove Picture
                                </button>
                            )}
                        </div>

                        <p className="mt-3 text-xs text-[var(--muted)]">
                            JPG, PNG or WEBP. Maximum size: 2 MB.
                        </p>
                    </div>

                    <div className="border-t border-[var(--border)] pt-7">

                        <div className="mb-6 flex items-center justify-between gap-3">
                            <h3 className="font-merriweather text-xl font-bold text-[var(--heading)]">
                                Personal Information
                            </h3>

                            {!editing && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditing(true);
                                        setMessage("");
                                        setError("");
                                    }}
                                    className={primaryButtonClass}
                                >
                                    Edit Profile
                                </button>
                            )}
                        </div>

                        <form onSubmit={handleSave} className="space-y-5">

                            <div>
                                <label className={labelClass}>
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    required
                                    maxLength={100}
                                    disabled={!editing}
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    disabled
                                    value={profile.email || ""}
                                    className={inputClass}
                                />

                                <p className="mt-1 text-xs text-[var(--muted)]">
                                    Your registered email address cannot be changed here.
                                </p>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Account Created
                                </label>

                                <input
                                    type="text"
                                    disabled
                                    value={new Date(profile.created_at).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                    className={inputClass}
                                />
                            </div>

                            {error && (
                                <p className="text-sm font-medium text-red-600">
                                    {error}
                                </p>
                            )}

                            {message && (
                                <p className="text-sm font-medium text-green-700 dark:text-green-400">
                                    {message}
                                </p>
                            )}

                            {editing && (
                                <div className="flex flex-wrap gap-3">

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className={`${primaryButtonClass} px-6 py-3`}
                                    >
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setFullName(profile.full_name || "");
                                            setEditing(false);
                                            setError("");
                                        }}
                                        className="rounded-lg border border-[var(--border)] px-6 py-3 font-semibold text-[var(--card-text)] transition hover:bg-[var(--paper)]"
                                    >
                                        Cancel
                                    </button>

                                </div>
                            )}

                        </form>
                    </div>
                </section>
            </div>
        </main>
    );
}
