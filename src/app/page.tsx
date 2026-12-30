
import Link from "next/link";
import MobileNav from "@/components/MobileNav";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarDays,
  CheckCircle2,
  FileText,
  GraduationCap,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    number: "01",
    title: "Your Digital Library",
    description:
      "Bring your PDFs, notes and learning resources together in one beautiful place.",
  },
  {
    icon: Brain,
    number: "02",
    title: "AI Quiz Creation",
    description:
      "Transform your study materials into interactive quizzes and test your understanding.",
  },
  {
    icon: Target,
    number: "03",
    title: "Discover Your Weak Areas",
    description:
      "Identify difficult topics and understand where you need to focus your attention.",
  },
  {
    icon: CalendarDays,
    number: "04",
    title: "Personal Study Plans",
    description:
      "Create study routines that match your goals, pace and available time.",
  },
  {
    icon: TrendingUp,
    number: "05",
    title: "Watch Yourself Grow",
    description:
      "Follow your scores, learning progress and achievements over time.",
  },
  {
    icon: GraduationCap,
    number: "06",
    title: "Learn With AI",
    description:
      "Get explanations, guidance and learning support whenever you need it.",
  },
];

const journey = [
  {
    n: "01",
    title: "Gather your knowledge",
    desc: "Upload your notes, PDFs and study materials into your personal library.",
    icon: FileText,
  },
  {
    n: "02",
    title: "Discover your potential",
    desc: "Let AI create quizzes, explain topics and identify learning gaps.",
    icon: Brain,
  },
  {
    n: "03",
    title: "Become your best",
    desc: "Follow your personalized study plan and celebrate your progress.",
    icon: GraduationCap,
  },
];

export default async function Home() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="site-background min-h-screen overflow-hidden text-[var(--foreground)]">

      {/* NAVIGATION */}

<header className="absolute left-0 top-0 z-50 w-full">
  <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-5 sm:px-6 sm:py-7 lg:px-12">

    <Link href="/" className="flex shrink-0 items-center gap-2">
      <BookOpen
        size={24}
        className="shrink-0 text-[#f3c68e] sm:h-[27px] sm:w-[27px]"
      />

      <span className="font-merriweather text-lg font-bold tracking-tight text-[#fff3df] sm:text-xl">
        Learnnenzo<span className="text-[#e8b77c]">.</span>
      </span>
    </Link>

    <nav className="hidden items-center gap-9 md:flex">
      <Link href="/" className="nav-link">Home</Link>
      <Link href="#features" className="nav-link">Features</Link>
      <Link href="#journey" className="nav-link">Our Journey</Link>
      <Link href="#about" className="nav-link">About</Link>
    </nav>
    <MobileNav />

    <div className="flex shrink-0 items-center">
      <Link
        href={user ? "/dashboard" : "/signup"}
        className="flex items-center gap-1 rounded-full bg-[var(--terracotta)] px-3 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:opacity-80 sm:px-6 sm:py-3 sm:text-sm"
      >
        <span className="sm:hidden">
          {user ? "Dashboard" : "Get Started"}
        </span>

        <span className="hidden sm:inline">
          {user ? "Go to Dashboard" : "Get Started"}
        </span>

        <ArrowRight size={14} />
      </Link>
    </div>

  </div>
</header>


      {/* HERO */}
      <section className="hero-background relative flex min-h-[780px] items-center justify-center px-6 pb-24 pt-36 text-center sm:min-h-[850px]">

        <div className="absolute inset-0 bg-gradient-to-b from-[#21150d]/30 via-[#29170f]/35 to-[#28150f]/75" />

        <div className="relative z-10 mx-auto max-w-4xl">

          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#f5d9b0]/40 bg-[#38251d]/30 px-5 py-2 text-sm text-[#ffe5c1] backdrop-blur-sm">
            <Sparkles size={15} />
            Your personal AI learning companion
          </div>

          <p className="mb-5 font-lora text-lg italic tracking-wide text-[#f5d5a9] sm:text-xl">
            A little more curiosity. A little more knowledge.
          </p>

          <h1 className="font-merriweather text-5xl font-bold leading-tight tracking-tight text-[#fff3df] sm:text-6xl lg:text-7xl">
            Make Every
            <span className="block text-[#eec18e]">
              Learning Moment
            </span>
            Meaningful.
          </h1>

          <p className="mx-auto mt-8 max-w-2xl font-inter text-base leading-8 text-[#f9e8d2] sm:text-lg">
            A thoughtful space where your study materials become
            personalized learning experiences. Discover your strengths,
            improve your weak areas and grow at your own pace.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">


            <Link
              href="#features"
              className="rounded-full border border-[#f6dfbd]/70 bg-[#342219]/30 px-8 py-4 text-sm font-semibold text-[#fff3df] backdrop-blur-sm transition hover:bg-white/10"
            >
              EXPLORE FEATURES
            </Link>
          </div>

          <div className="mt-14 flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm text-[#f8dfbf]">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} /> Learn at your own pace
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} /> Powered by AI
            </span>
          </div>

        </div>

        <div className="absolute bottom-0 left-0 h-28 w-full bg-gradient-to-t from-[var(--background)]/30 to-transparent" />
      </section>

      {/* INTRODUCTION */}
      <section id="about" className="relative px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-4xl text-center">

          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[var(--terracotta)]">
            A new way to study
          </span>

          <h2 className="mt-6 font-merriweather text-3xl font-bold leading-relaxed text-[var(--heading)] sm:text-5xl">
            Learning should feel like
            <span className="block font-lora font-normal italic text-[var(--terracotta)]">
              discovering a new world.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-[var(--muted)]">
            Learnnenzo brings the beauty of organized learning and the power
            of artificial intelligence together. No more studying without
            direction. Just a clearer, more personal learning experience.
          </p>

          <div className="mx-auto mt-12 h-px w-28 bg-[var(--gold)]" />

          <BookOpen className="mx-auto mt-8 text-[var(--terracotta)]" size={31} />

        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="px-6 py-24 sm:py-28">
        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-[var(--terracotta)]">
              Thoughtfully designed for students
            </span>

            <h2 className="mt-5 font-merriweather text-3xl font-bold text-[var(--heading)] sm:text-5xl">
              Everything you need to grow
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-8 text-[var(--muted)]">
              Six thoughtful tools to help you understand, practice
              and master every subject.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.number}
                  className="feature-card group rounded-2xl border border-[var(--border)] p-8 transition duration-300 hover:-translate-y-2 hover:border-[var(--gold)] hover:shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-lora text-sm italic text-[var(--muted)]">
                      {feature.number}
                    </span>

                    <div className="rounded-full bg-[var(--paper)] p-3 text-[var(--terracotta)] transition group-hover:bg-[var(--terracotta)] group-hover:text-white">
                      <Icon size={22} />
                    </div>
                  </div>

                  <h3 className="mt-7 font-merriweather text-xl font-bold text-[var(--card-text)]">
                    {feature.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                    {feature.description}
                  </p>

                  <div className="mt-6 h-px w-12 bg-[var(--gold)] transition-all group-hover:w-20" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LEARNING JOURNEY */}
      <section id="journey" className="px-6 py-28">
        <div className="mx-auto max-w-6xl">

          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-[var(--terracotta)]">
              Your learning story
            </span>

            <h2 className="mt-5 font-merriweather text-3xl font-bold text-[var(--heading)] sm:text-5xl">
              A journey worth taking.
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-8 text-[var(--muted)]">
              From your first upload to your next big achievement,
              make every step count.
            </p>
          </div>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {journey.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.n} className="text-center">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--paper)] text-[var(--terracotta)]">
                    <Icon size={30} />
                  </div>

                  <p className="mt-7 font-lora text-sm italic text-[var(--terracotta)]">
                    Chapter {item.n}
                  </p>

                  <h3 className="mt-3 font-merriweather text-xl font-bold text-[var(--heading)]">
                    {item.title}
                  </h3>

                  <p className="mx-auto mt-4 max-w-xs text-sm leading-7 text-[var(--muted)]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-6xl translate-y-12 rounded-[2rem] border border-[var(--border)] bg-[var(--card)] px-7 py-20 text-center text-[var(--card-text)] shadow-xl sm:px-16">

          <Sparkles className="mx-auto text-[var(--gold)]" size={32} />

          <p className="mt-6 font-lora text-lg italic text-[var(--terracotta)]">
            Your next chapter begins here
          </p>

          <h2 className="mx-auto mt-4 max-w-3xl font-merriweather text-3xl font-bold leading-relaxed text-[var(--heading)] sm:text-5xl">
            Make space for curiosity. Make time for growth.
          </h2>

          <p className="mx-auto mt-6 max-w-xl leading-8 text-[var(--muted)]">
            Start building better learning habits with your own
            personalized AI study companion.
          </p>

          <Link
            href={user ? "/dashboard" : "/signup"}
            className="mt-9 inline-flex items-center rounded-full bg-[var(--terracotta)] px-8 py-4 text-sm font-bold text-white transition hover:-translate-y-1 hover:opacity-80"
          >
            {user ? "GO TO DASHBOARD" : "START LEARNING"}
            <ArrowRight className="ml-2" size={17} />
          </Link>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[var(--border)] px-6 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">

          <Link
            href="/"
            className="font-merriweather text-xl font-bold text-[var(--heading)]"
          >
            Learnnenzo<span className="text-[var(--terracotta)]">.</span>
          </Link>

          <p className="font-lora text-sm italic text-[var(--muted)]">
            A thoughtful space for curious minds.
          </p>

          <p className="text-xs text-[var(--muted)]">
            © {new Date().getFullYear()} Learnnenzo
          </p>

        </div>
      </footer>

    </main>
  );
}
