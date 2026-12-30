
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ProfileMenu from "@/components/ProfileMenu";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const fullName = user.user_metadata?.full_name || "Student";
  const { data: profile } = await supabase
  .from("profiles")
  .select("avatar_url")
  .eq("id", user.id)
  .maybeSingle();

let avatarUrl: string | null = null;

if (profile?.avatar_url) {
  const { data: signedAvatar } = await supabase.storage
    .from("profile-avatars")
    .createSignedUrl(profile.avatar_url, 3600);

  avatarUrl = signedAvatar?.signedUrl ?? null;
}

  async function handleLogout() {
    "use server";

    const supabase = await createClient();
    await supabase.auth.signOut();

    redirect("/login");
  }

  const features = [
    {
      title: "My Library",
      description: "Upload and organize your study materials.",
      icon: "📚",
      href: "/library",
    },
    {
      title: "AI Quiz Generator",
      description: "Create quizzes from your study materials.",
      icon: "✍️",
      href: "/quiz",
    },
    {
      title: "Study Planner",
      description: "Plan your learning schedule.",
      icon: "🗓️",
      href: "/planner",
    },
    {
      title: "My Progress",
      description: "Track your learning improvements.",
      icon: "📈",
      href: "/progress",
    },
  ];

  return (
    <main className="min-h-screen bg-[var(--background)] px-5 py-8 text-[var(--foreground)] transition-colors duration-300 md:px-12">
      <div className="mx-auto max-w-6xl">

<header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-4 border-b border-[var(--border)] pb-5 sm:pb-6">
  <Link
    href="/"
    className="font-merriweather text-xl font-bold text-[var(--heading)] sm:text-2xl"
  >
    Learnnenzo
  </Link>

  <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
    <Link
      href="/"
      className="rounded-lg border border-[var(--gold)] px-3 py-2 text-xs font-medium text-[var(--foreground)] transition hover:bg-[var(--paper)] sm:px-4 sm:text-sm"
    >
      Home
    </Link>

    <ProfileMenu
      fullName={fullName}
      logoutAction={handleLogout}
      avatarUrl={avatarUrl}
    />
  </div>
</header>


        <section className="py-12">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--gold)]">
            Your Personal Learning Space
          </p>

          <h1 className="mt-4 font-merriweather text-3xl font-bold text-[var(--heading)] md:text-5xl">
            Welcome back, {fullName}!
          </h1>

          <p className="mt-4 max-w-xl text-[var(--muted)]">
            Your learning journey continues here. Choose what
            you would like to work on today.
          </p>
        </section>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <Link
              key={`${feature.title}-${index}`}
              href={feature.href}
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-[var(--card-text)] shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              <div className="text-3xl">{feature.icon}</div>

              <h2 className="mt-5 font-merriweather text-xl font-bold text-[var(--card-text)]">
                {feature.title}
              </h2>

              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                {feature.description}
              </p>

              <span className="mt-5 inline-block text-xs font-semibold uppercase tracking-wider text-[var(--terracotta)]">
                {feature.href === "/library"
                  ? "Open Library →"
                  : feature.href === "/progress"
                    ? "View Progress →"
                    : feature.href === "/quiz"
                      ? "Generate Quiz →"
                      : feature.href === "/planner"
                        ? "Open Planner →"
                        : "Coming Soon"}
              </span>
            </Link>
          ))}
        </section>

        <section className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--paper)] p-7">
          <h2 className="font-merriweather text-xl font-bold text-[var(--heading)]">
            A little reminder
          </h2>

          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            Every small step counts. Keep learning, stay
            consistent, and make progress at your own pace.
          </p>
        </section>

        <footer className="mt-12 border-t border-[var(--border)] pt-6 text-center text-xs text-[var(--muted)]">
          © 2026 Learnnenzo. Your journey to smarter learning.
        </footer>
      </div>
    </main>
  );
}
