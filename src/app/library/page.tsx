
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Material = {
  id: string;
  title: string;
  file_path: string;
  file_size: number;
  created_at: string;
};

export default function LibraryPage() {
  const supabase = createClient();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadMaterials() {
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      window.location.href = "/login";
      return;
    }

    const { data, error } = await supabase
      .from("study_materials")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setMaterials(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadMaterials();
  }, []);

  async function handleUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setMessage("");
    setError("");

    if (file.type !== "application/pdf") {
      setError("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError("File size must be 20 MB or less.");
      event.target.value = "";
      return;
    }

    setUploading(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please log in again.");
      }

      const filePath = `${user.id}/${crypto.randomUUID()}-${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from("study-material")
        .upload(filePath, file, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { error: databaseError } = await supabase
        .from("study_materials")
        .insert({
          user_id: user.id,
          title: file.name,
          file_path: filePath,
          file_size: file.size,
        });

      if (databaseError) {
        await supabase.storage
          .from("study-material")
          .remove([filePath]);

        throw databaseError;
      }

      setMessage("Your PDF was uploaded successfully!");
      await loadMaterials();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleView(material: Material) {
    const { data, error } = await supabase.storage
      .from("study-material")
      .createSignedUrl(material.file_path, 60);

    if (error) {
      setError(error.message);
      return;
    }

    window.open(data.signedUrl, "_blank");
  }

  async function handleDownload(material: Material) {
    const { data, error } = await supabase.storage
      .from("study-material")
      .createSignedUrl(material.file_path, 60, {
        download: material.title,
      });

    if (error) {
      setError(error.message);
      return;
    }

    window.open(data.signedUrl, "_blank");
  }

  async function handleDelete(material: Material) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${material.title}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error: storageError } = await supabase.storage
      .from("study-material")
      .remove([material.file_path]);

    if (storageError) {
      setError(storageError.message);
      return;
    }

    const { error: databaseError } = await supabase
      .from("study_materials")
      .delete()
      .eq("id", material.id);

    if (databaseError) {
      setError(databaseError.message);
      return;
    }

    setMessage("PDF deleted successfully.");
    await loadMaterials();
  }

  function formatSize(bytes: number) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  return (
    <main className="min-h-screen bg-[var(--background)] px-5 py-10 text-[var(--foreground)] transition-colors duration-300 md:px-12">
      <div className="mx-auto max-w-5xl">

        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-5 sm:pb-6">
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
</header>

        <section className="py-10">
          <p className="text-sm uppercase tracking-widest text-[var(--gold)]">
            Your Personal Collection
          </p>

          <h1 className="mt-3 font-merriweather text-4xl font-bold text-[var(--heading)]">
            My Library
          </h1>

          <p className="mt-3 text-[var(--muted)]">
            Keep all your study materials organized in one place.
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-[var(--card-text)] shadow-xl sm:p-7">
          <h2 className="font-merriweather text-xl font-bold text-[var(--card-text)]">
            Upload Study Material
          </h2>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Select a PDF from your device. Maximum file size: 20 MB.
          </p>

          <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--terracotta)] bg-[var(--paper)] p-6 text-center transition hover:opacity-80 sm:p-10">
            <span className="text-4xl">📄</span>

            <span className="mt-3 font-semibold text-[var(--card-text)]">
              {uploading ? "Uploading..." : "Choose a PDF file"}
            </span>

            <span className="mt-2 text-xs text-[var(--muted)]">
              PDF files only · Maximum 20 MB
            </span>

            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          {message && (
            <p className="mt-5 rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-[var(--card-text)]">
              {message}
            </p>
          )}

          {error && (
            <p className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-[var(--card-text)]">
              {error}
            </p>
          )}
        </section>

        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-merriweather text-2xl font-bold text-[var(--heading)]">
              Your Materials
            </h2>

            <span className="text-sm text-[var(--gold)]">
              {materials.length} files
            </span>
          </div>

          {loading ? (
            <p className="text-[var(--muted)]">
              Loading your materials...
            </p>
          ) : materials.length === 0 ? (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--paper)] p-10 text-center">
              <p className="text-4xl">📚</p>
              <p className="mt-4 text-[var(--foreground)]">
                Your library is empty.
              </p>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Upload your first PDF to get started!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {materials.map((material) => (
                <div
                  key={material.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 text-[var(--card-text)] transition-colors duration-300 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
                    <span className="text-3xl">📕</span>

                    <div>
                      <h3 className="break-all font-semibold text-[var(--card-text)]">
                        {material.title}
                      </h3>

                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {formatSize(material.file_size)} ·{" "}
                        {new Date(material.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
  <button
    onClick={() => handleView(material)}
    className="flex-1 rounded-lg bg-[var(--brown)] px-3 py-2 text-sm text-[var(--foreground)] transition hover:opacity-80 sm:flex-none sm:px-4"
  >
    View PDF
  </button>

  <button
    onClick={() => handleDownload(material)}
    className="flex-1 rounded-lg border border-[var(--terracotta)] px-3 py-2 text-sm text-[var(--card-text)] transition hover:bg-[var(--paper)] sm:flex-none sm:px-4"
  >
    Download
  </button>

  <button
    onClick={() => handleDelete(material)}
    className="flex-1 rounded-lg border border-red-400 px-3 py-2 text-sm text-red-600 transition hover:bg-red-500/10 sm:flex-none sm:px-4"
  >
    Delete
  </button>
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
