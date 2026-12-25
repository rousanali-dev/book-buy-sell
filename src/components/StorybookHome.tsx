"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  EyeOff,
  FileCheck2,
  Heart,
  Layers,
  Lock,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Wind,
  X,
} from "lucide-react";
import {
  AGE_GROUPS,
  BOOKS,
  COURSES,
  FAQS,
  REVIEWS,
  type BookItem,
  type CourseItem,
} from "@/lib/data";
import { playPageTurn, playSoftChime } from "@/lib/audio";
import { canUseWebGL, WebGLBoundary } from "@/components/scene/WebGLBoundary";

const StorybookWorld3D = dynamic(
  () => import("@/components/scene/StorybookWorld3D").then((m) => m.StorybookWorld3D),
  { ssr: false },
);

const InteractiveBookShelf3D = dynamic(
  () =>
    import("@/components/scene/InteractiveBook3D").then((m) => m.InteractiveBookShelf3D),
  { ssr: false },
);

type PolicyKey = "privacy" | "terms" | "refund" | "consent";

const POLICY_COPY: Record<PolicyKey, { title: string; points: string[] }> = {
  privacy: {
    title: "Privacy Policy (Parent-First)",
    points: [
      "Only parents or legal guardians create Moonleaf accounts and manage profiles.",
      "Zero third-party ad networks, zero behavioral tracking pixels, and zero child profiling.",
      "Minimal learning progress (completed lessons, quiz scores, earned badges) is stored strictly inside the parent's family account.",
      "Parents can export or permanently delete family data at any time.",
    ],
  },
  terms: {
    title: "Terms of Service",
    points: [
      "All purchases are made by adults using verified Razorpay checkout with GST-ready invoices.",
      "Digital books and courses are licensed for private family reading inside My Library.",
      "Child Mode restricts navigation to unlocked library content only, with zero external links or public chat.",
    ],
  },
  refund: {
    title: "Refund & Cancellation Policy",
    points: [
      "Unopened print orders may be cancelled before dispatch for a 100% refund.",
      "Digital courses and interactive books include a calm 7-day satisfaction refund if fewer than 20% of lessons are opened.",
      "Damaged print editions are replaced free of charge within 5 business days across India.",
    ],
  },
  consent: {
    title: "Verified Parental Consent",
    points: [
      "Before a child profile can be created, parents complete an email verification step and review the exact data stored.",
      "Optional sound, motion reduction, and reading time preferences stay under parent control.",
      "No child email, phone number, photo, or location is ever required or collected.",
    ],
  },
};

function MoonleafCrest({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="14" fill="#2B2A6B" />
      <circle cx="20" cy="19" r="10.5" fill="#FFF9EF" />
      <circle cx="16.2" cy="18.2" r="3.4" stroke="#FFC857" strokeWidth="1.6" fill="#2B2A6B" />
      <circle cx="23.8" cy="18.2" r="3.4" stroke="#FFC857" strokeWidth="1.6" fill="#2B2A6B" />
      <circle cx="16.2" cy="18.2" r="1.1" fill="#FFF9EF" />
      <circle cx="23.8" cy="18.2" r="1.1" fill="#FFF9EF" />
      <path d="M18.3 21.8L20 24.4L21.7 21.8H18.3Z" fill="#FFC857" />
      <path d="M12.5 29.5C14.8 27.6 17.3 27 20 27C22.7 27 25.2 27.6 27.5 29.5" stroke="#FF7A6B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M13 10.2L15.8 12.2M27 10.2L24.2 12.2" stroke="#2B2A6B" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function formatInr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function StorybookHome() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  const [use3D, setUse3D] = useState(true);
  const [webglReady, setWebglReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [activeIsland, setActiveIsland] = useState<"book" | "course">("book");

  // Interactive 3D bookshelf state
  const [shelfBookId, setShelfBookId] = useState<string | null>(null);
  const [shelfSpread, setShelfSpread] = useState(0);

  // Interactive UI states
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0]?.id ?? "");
  const [peekBook, setPeekBook] = useState<BookItem | null>(null);
  const [peekSpreadIdx, setPeekSpreadIdx] = useState(0);
  const [activeCourse, setActiveCourse] = useState<CourseItem | null>(null);
  const [parentModalOpen, setParentModalOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  // Detect WebGL and OS prefers-reduced-motion on client mount
  useEffect(() => {
    const supported = canUseWebGL();
    setWebglReady(supported);
    if (!supported) setUse3D(false);

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, []);

  // GSAP ScrollTrigger driving camera flight from Book Island → Course Island
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const triggerEl = scrollContainerRef.current;
    if (!triggerEl) return;

    const st = ScrollTrigger.create({
      trigger: triggerEl,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
        setActiveIsland(self.progress < 0.52 ? "book" : "course");
      },
    });

    return () => st.kill();
  }, []);

  // Keyboard support for open 3D book & modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (peekBook) setPeekBook(null);
        else if (activeCourse) setActiveCourse(null);
        else if (parentModalOpen) setParentModalOpen(false);
        else if (activePolicy) setActivePolicy(null);
        else if (shelfBookId) setShelfBookId(null);
        return;
      }

      if (shelfBookId && !peekBook) {
        const current = BOOKS.find((b) => b.id === shelfBookId);
        if (!current) return;
        if (e.key === "ArrowRight") {
          playPageTurn(soundEnabled);
          setShelfSpread((prev) => (prev + 1) % current.spreads.length);
        } else if (e.key === "ArrowLeft") {
          playPageTurn(soundEnabled);
          setShelfSpread((prev) => (prev - 1 + current.spreads.length) % current.spreads.length);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shelfBookId, peekBook, activeCourse, parentModalOpen, activePolicy, soundEnabled]);

  const activeShelfBook = useMemo(
    () => BOOKS.find((b) => b.id === shelfBookId) ?? null,
    [shelfBookId],
  );

  const flyToIsland = (target: "book" | "course") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const start = el.offsetTop;
    const maxScroll = Math.max(0, el.offsetHeight - window.innerHeight);
    const y = target === "book" ? start : start + maxScroll;
    window.scrollTo({ top: y, behavior: reducedMotion ? "auto" : "smooth" });
    playSoftChime(soundEnabled, target === "book" ? 523.25 : 659.25);
  };

  const toggleWishlist = (book: BookItem) => {
    setWishlist((prev) => {
      const next = !prev[book.id];
      showToast(next ? `Saved "${book.title}" to wishlist` : `Removed "${book.title}"`);
      return { ...prev, [book.id]: next };
    });
    playSoftChime(soundEnabled, 659.25);
  };

  const renderWorldFallback = (mode: "book" | "course" = activeIsland) => (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#6EC6FF] via-[#9AD7FF] to-[#FFF9EF]">
      <img
        src={
          mode === "book"
            ? "/images/hero-storybook-world.jpg"
            : "/images/course-island-scene.jpg"
        }
        alt={
          mode === "book"
            ? "Illustrated matte clay diorama of Book Island with Moonleaf library and waving owl"
            : "Illustrated matte clay diorama of Course Island observatory classroom"
        }
        className="h-full w-full object-cover object-center transition-opacity duration-500"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFF9EF]/82 via-[#FFF9EF]/35 to-transparent" />
    </div>
  );

  const canRender3D = use3D && webglReady;

  return (
    <div className={`min-h-screen bg-[#FFF9EF] text-[#2B2A6B] ${reducedMotion ? "reduce-motion" : ""}`}>
      {/* Sticky Frosted Storybook Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#2B2A6B]/10 bg-[#FFF9EF]/88 backdrop-blur-md">
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8"
        >
          <a
            href="#top"
            className="flex items-center gap-2.5 text-[#2B2A6B] focus-visible:outline-[#FFC857]"
          >
            <MoonleafCrest className="h-9 w-9 shrink-0" />
            <div className="leading-tight">
              <span className="font-display block text-xl font-extrabold tracking-tight">
                Moonleaf
              </span>
              <span className="block text-[11px] font-bold tracking-wide text-[#2B2A6B]/65">
                Ages 4–12 · Parent-Safe
              </span>
            </div>
          </a>

          <div className="hidden items-center gap-7 text-sm font-bold text-[#2B2A6B]/85 md:flex">
            <a href="#storybook-shelf" className="transition hover:text-[#FF7A6B]">
              Open a Book
            </a>
            <a href="#ages" className="transition hover:text-[#FF7A6B]">
              Ages
            </a>
            <a href="#bestsellers" className="transition hover:text-[#FF7A6B]">
              Bestsellers
            </a>
            <a href="#courses" className="transition hover:text-[#FF7A6B]">
              Courses
            </a>
            <a href="#safety" className="transition hover:text-[#FF7A6B]">
              Safety
            </a>
            <a href="#faq" className="transition hover:text-[#FF7A6B]">
              FAQ
            </a>
          </div>

          <div className="flex items-center gap-2">
            {/* 3D / 2D Toggle */}
            <button
              type="button"
              onClick={() => setUse3D((prev) => !prev)}
              disabled={!webglReady}
              aria-pressed={canRender3D}
              title={webglReady ? "Toggle 3D or 2D fallback mode" : "2D fallback active"}
              className="clay-button-cream flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-extrabold disabled:opacity-60"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{canRender3D ? "3D On" : "2D Mode"}</span>
            </button>

            {/* Reduced Motion Toggle */}
            <button
              type="button"
              onClick={() => setReducedMotion((prev) => !prev)}
              aria-pressed={reducedMotion}
              aria-label={reducedMotion ? "Enable animations" : "Reduce motion"}
              title={reducedMotion ? "Animations paused" : "Reduce motion"}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                reducedMotion
                  ? "border-[#2B2A6B] bg-[#2B2A6B] text-[#FFF9EF]"
                  : "border-[#2B2A6B]/15 bg-[#FFFDF8] text-[#2B2A6B] hover:border-[#2B2A6B]/30"
              }`}
            >
              <Wind className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Sound Mute / Unmute Toggle */}
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playSoftChime(true, 587.33);
              }}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? "Mute gentle sounds" : "Enable gentle sounds"}
              title={soundEnabled ? "Sound on" : "Sound muted"}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                soundEnabled
                  ? "border-[#FFC857] bg-[#FFC857] text-[#1F1E4F]"
                  : "border-[#2B2A6B]/15 bg-[#FFFDF8] text-[#2B2A6B] hover:border-[#2B2A6B]/30"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setParentModalOpen(true)}
              className="clay-button-indigo hidden h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold sm:flex"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Parents
            </button>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* SCROLL-DRIVEN 3D STORYBOOK WORLD: Book Island → Course Island */}
        <section
          ref={scrollContainerRef}
          aria-label="Floating storybook world"
          className="relative h-[205vh] w-full"
        >
          {/* Sticky 3D Viewport */}
          <div className="sticky top-15 h-[calc(100vh-3.75rem)] w-full overflow-hidden bg-gradient-to-b from-[#2B2A6B] via-[#6EC6FF] to-[#D7EEFF]">
            {/* Instant illustrated backdrop so initial paint is never blank */}
            {canRender3D && (
              <img
                src="/images/hero-storybook-world.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
              />
            )}

            <div className="relative h-full w-full">
              {canRender3D ? (
                <WebGLBoundary fallback={renderWorldFallback()}>
                  <StorybookWorld3D
                    scrollProgressRef={scrollProgressRef}
                    reducedMotion={reducedMotion}
                    soundEnabled={soundEnabled}
                    onBookSelect={(bookId) => {
                      const match = BOOKS.find((b) => b.id === bookId);
                      if (match) {
                        setPeekBook(match);
                        setPeekSpreadIdx(0);
                      }
                    }}
                  />
                </WebGLBoundary>
              ) : (
                renderWorldFallback()
              )}
            </div>

            {/* Chapter 1 Overlay — Book Island Hero */}
            <div
              className={`absolute inset-x-0 top-0 mx-auto flex h-full max-w-7xl items-center px-5 transition-all duration-500 sm:px-8 ${
                activeIsland === "book"
                  ? "pointer-events-auto opacity-100 translate-y-0"
                  : "pointer-events-none opacity-0 -translate-y-4"
              }`}
            >
              <div className="clay-card max-w-[465px] rounded-[2rem] bg-[#FFF9EF]/92 p-6 backdrop-blur-md sm:p-8">
                <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-[#2B2A6B] sm:text-[2.95rem]">
                  Where little readers grow big imaginations.
                </h1>
                <p className="mt-3.5 text-sm font-semibold leading-relaxed text-[#2B2A6B]/84 sm:text-base">
                  Tactile illustrated books and calm video courses for ages 4–12.
                  Designed like a living storybook—created for curious kids, purchased
                  safely by parents.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href="#storybook-shelf"
                    className="clay-button-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    Explore Books
                  </a>
                  <button
                    type="button"
                    onClick={() => flyToIsland("course")}
                    className="clay-button-cream inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
                  >
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    Fly to Course Island
                  </button>
                </div>

                <p className="mt-5 flex items-center gap-1.5 text-xs font-bold text-[#2B2A6B]/75">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FF7A6B]" aria-hidden="true" />
                  Move cursor to greet Ollie · Click a floating book · Scroll to fly
                </p>
              </div>
            </div>

            {/* Chapter 2 Overlay — Course Island */}
            <div
              className={`absolute inset-x-0 top-0 mx-auto flex h-full max-w-7xl items-center px-5 transition-all duration-500 sm:px-8 ${
                activeIsland === "course"
                  ? "pointer-events-auto opacity-100 translate-y-0"
                  : "pointer-events-none opacity-0 translate-y-4"
              }`}
            >
              <div className="clay-card max-w-md rounded-3xl p-6 sm:p-8">
                <span className="font-display inline-flex items-center gap-1.5 text-sm font-bold text-[#FF7A6B]">
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  Course Island
                </span>
                <h2 className="font-display mt-1 text-3xl font-extrabold leading-tight text-[#2B2A6B] sm:text-4xl">
                  Curious lessons, tiny quizzes &amp; proud badges.
                </h2>
                <p className="mt-3 text-sm font-semibold leading-relaxed text-[#2B2A6B]/80 sm:text-base">
                  Step into our floating observatory classroom for story-led phonics,
                  backyard astronomy, and origami geometry—paced calmly with printable
                  certificates for parents to frame.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href="#courses"
                    className="clay-button-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
                  >
                    See Featured Courses
                  </a>
                  <button
                    type="button"
                    onClick={() => flyToIsland("book")}
                    className="clay-button-cream inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-extrabold"
                  >
                    Back to Book Island
                  </button>
                </div>
              </div>
            </div>

            {/* Subtle Island Chapter Switcher */}
            <div
              role="group"
              aria-label="Choose floating island view"
              className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#2B2A6B]/12 bg-[#FFF9EF]/92 p-1 shadow-md backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() => flyToIsland("book")}
                className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                  activeIsland === "book"
                    ? "bg-[#2B2A6B] text-[#FFF9EF]"
                    : "text-[#2B2A6B]/75 hover:text-[#2B2A6B]"
                }`}
              >
                Book Island
              </button>
              <button
                type="button"
                onClick={() => flyToIsland("course")}
                className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                  activeIsland === "course"
                    ? "bg-[#2B2A6B] text-[#FFF9EF]"
                    : "text-[#2B2A6B]/75 hover:text-[#2B2A6B]"
                }`}
              >
                Course Island
              </button>
            </div>
          </div>
        </section>

        {/* Calm Parent-Safe Promise Strip */}
        <section className="border-y border-[#2B2A6B]/10 bg-[#FFFDF8]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 py-5 sm:px-8 lg:grid-cols-4">
            {[
              { icon: EyeOff, text: "Zero ads or child tracking" },
              { icon: Lock, text: "Parent-only accounts & PIN exit" },
              { icon: ShieldCheck, text: "Verified parental consent" },
              { icon: FileCheck2, text: "Razorpay checkout & GST invoices" },
            ].map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-center justify-center gap-2.5 text-xs font-extrabold text-[#2B2A6B] sm:text-sm"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EDF7FF] text-[#2B2A6B]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </section>

        {/* INTERACTIVE 3D STORYBOOK SHELF */}
        <section
          id="storybook-shelf"
          className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#2B2A6B] sm:text-4xl">
              Tilt, open &amp; turn real storybook pages
            </h2>
            <p className="mt-3 text-base font-semibold text-[#2B2A6B]/78">
              Hover over any clay hardcover to tilt it toward you. Click to open its
              hinged cover and flip through illustrated sample spreads.
            </p>
          </div>

          <div className="clay-card relative mt-10 overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#EDF7FF] via-[#FFF9EF] to-[#F7ECE0]">
            {canRender3D ? (
              <div className="h-[420px] w-full sm:h-[490px]">
                <WebGLBoundary
                  fallback={
                    <div className="grid h-full grid-cols-1 items-center gap-6 p-8 md:grid-cols-3">
                      {BOOKS.slice(0, 3).map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            setPeekBook(b);
                            setPeekSpreadIdx(0);
                          }}
                          className="clay-card group overflow-hidden rounded-3xl p-3 text-left transition hover:-translate-y-1"
                        >
                          <img
                            src={b.coverImage}
                            alt={b.title}
                            className="aspect-[3/4] w-full rounded-2xl object-cover"
                          />
                          <p className="font-display mt-3 text-lg font-bold">{b.title}</p>
                        </button>
                      ))}
                    </div>
                  }
                >
                  <InteractiveBookShelf3D
                    books={BOOKS}
                    activeBookId={shelfBookId}
                    spreadIndex={shelfSpread}
                    reducedMotion={reducedMotion}
                    soundEnabled={soundEnabled}
                    onSelectBook={(id) => setShelfBookId(id)}
                    onSpreadChange={(idx) => setShelfSpread(idx)}
                  />
                </WebGLBoundary>
              </div>
            ) : (
              /* Accessible 2D Illustrated Reader Fallback */
              <div className="p-6 sm:p-10">
                {activeShelfBook ? (
                  <div className="grid gap-6 md:grid-cols-2">
                    <article className="rounded-3xl border border-[#2B2A6B]/10 bg-[#FFFDF8] p-6 shadow-sm">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF7A6B]">
                        {activeShelfBook.spreads[shelfSpread]?.leftTag}
                      </span>
                      <h3 className="font-display mt-2 text-2xl font-extrabold">
                        {activeShelfBook.spreads[shelfSpread]?.leftTitle}
                      </h3>
                      <p className="mt-3 text-base font-semibold leading-relaxed text-[#2B2A6B]/85">
                        {activeShelfBook.spreads[shelfSpread]?.leftBody}
                      </p>
                    </article>
                    <article className="rounded-3xl border border-[#2B2A6B]/10 bg-[#FFF9EF] p-6 shadow-sm">
                      <h3 className="font-display mt-2 text-2xl font-extrabold">
                        {activeShelfBook.spreads[shelfSpread]?.rightTitle}
                      </h3>
                      <p className="mt-3 text-base font-semibold leading-relaxed text-[#2B2A6B]/85">
                        {activeShelfBook.spreads[shelfSpread]?.rightBody}
                      </p>
                      <p className="mt-6 text-xs font-bold text-[#2B2A6B]/60">
                        Pages {activeShelfBook.spreads[shelfSpread]?.rightNumber}
                      </p>
                    </article>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                    {BOOKS.slice(0, 3).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setShelfBookId(b.id);
                          setShelfSpread(0);
                          playSoftChime(soundEnabled, 523.25);
                        }}
                        className="group overflow-hidden rounded-3xl border border-[#2B2A6B]/10 bg-[#FFFDF8] p-3 text-left shadow-sm transition hover:-translate-y-1.5"
                      >
                        <img
                          src={b.coverImage}
                          alt={b.title}
                          className="aspect-[3/4] w-full rounded-2xl object-cover"
                        />
                        <p className="font-display mt-3 text-lg font-extrabold">{b.title}</p>
                        <p className="text-xs font-bold text-[#2B2A6B]/65">
                          Ages {b.ageGroup} · Click to open
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Shelf Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2B2A6B]/10 bg-[#FFFDF8]/92 px-5 py-4 sm:px-7">
              <div className="flex flex-wrap items-center gap-2">
                {BOOKS.slice(0, 3).map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => {
                      setShelfBookId(book.id);
                      setShelfSpread(0);
                      playSoftChime(soundEnabled, 523.25);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                      shelfBookId === book.id
                        ? "bg-[#2B2A6B] text-[#FFF9EF]"
                        : "bg-[#F4EBDD] text-[#2B2A6B] hover:bg-[#FFC857]/60"
                    }`}
                  >
                    {book.title}
                  </button>
                ))}
              </div>

              {activeShelfBook ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playPageTurn(soundEnabled);
                      setShelfSpread(
                        (prev) =>
                          (prev - 1 + activeShelfBook.spreads.length) %
                          activeShelfBook.spreads.length,
                      );
                    }}
                    aria-label="Previous spread"
                    className="clay-button-cream flex h-9 w-9 items-center justify-center rounded-full"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-[78px] text-center text-xs font-extrabold text-[#2B2A6B]">
                    Spread {shelfSpread + 1} / {activeShelfBook.spreads.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playPageTurn(soundEnabled);
                      setShelfSpread((prev) => (prev + 1) % activeShelfBook.spreads.length);
                    }}
                    aria-label="Next spread"
                    className="clay-button-gold flex h-9 w-9 items-center justify-center rounded-full"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShelfBookId(null)}
                    className="ml-1 rounded-full px-3 py-1.5 text-xs font-extrabold text-[#2B2A6B]/75 hover:bg-[#2B2A6B]/8"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <p className="text-xs font-bold text-[#2B2A6B]/70">
                  Select a title above or click a 3D book to open
                </p>
              )}
            </div>
          </div>
        </section>

        {/* AGE GROUPS SECTION */}
        <section id="ages" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-16 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Curated for every stage from 4 to 12
            </h2>
            <p className="mt-2.5 text-base font-semibold text-[#2B2A6B]/78">
              Reading levels, lesson length, and typography grow naturally alongside your child.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {AGE_GROUPS.map((group) => (
              <article
                key={group.id}
                className="clay-card flex flex-col rounded-[2rem] p-7 transition duration-300 hover:-translate-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-display rounded-full px-4 py-1 text-sm font-extrabold text-[#1F1E4F]"
                    style={{ backgroundColor: group.accentColor }}
                  >
                    {group.range}
                  </span>
                  <span className="text-xs font-extrabold text-[#2B2A6B]/65">
                    {group.booksCount} books · {group.coursesCount} courses
                  </span>
                </div>
                <h3 className="font-display mt-5 text-2xl font-extrabold text-[#2B2A6B]">
                  {group.label}
                </h3>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-[#2B2A6B]/80">
                  {group.description}
                </p>
                <ul className="mt-5 space-y-2 border-t border-[#2B2A6B]/8 pt-4 text-sm font-bold text-[#2B2A6B]/88">
                  {group.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Star
                        className="h-3.5 w-3.5 shrink-0 fill-[#FFC857] text-[#FFC857]"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* BESTSELLERS SECTION */}
        <section id="bestsellers" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-16 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Bestselling Storybooks
              </h2>
              <p className="mt-2 text-base font-semibold text-[#2B2A6B]/78">
                Handcrafted matte-clay illustrations paired with warm, memorable storytelling.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                showToast("Full Shop with search & filters comes next after your review!")
              }
              className="clay-button-cream rounded-full px-5 py-2.5 text-sm font-extrabold"
            >
              View full shop
            </button>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BOOKS.map((book) => {
              const saved = Boolean(wishlist[book.id]);
              return (
                <article
                  key={book.id}
                  className="clay-card group flex flex-col overflow-hidden rounded-[1.85rem] p-3.5 transition duration-300 hover:-translate-y-1.5"
                >
                  <div className="relative overflow-hidden rounded-[1.35rem] bg-[#2B2A6B]/5">
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#FFF9EF]/94 px-3 py-1 text-xs font-extrabold text-[#2B2A6B] shadow-sm">
                      Ages {book.ageGroup}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(book)}
                      aria-label={saved ? `Remove ${book.title} from wishlist` : `Save ${book.title} to wishlist`}
                      aria-pressed={saved}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF9EF]/94 text-[#2B2A6B] shadow-sm transition hover:scale-105"
                    >
                      <Heart
                        className={`h-4 w-4 ${saved ? "fill-[#FF7A6B] text-[#FF7A6B]" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
                    <p className="text-xs font-bold text-[#2B2A6B]/65">
                      {book.subject} · {book.language}
                    </p>
                    <h3 className="font-display mt-1 text-xl font-extrabold leading-snug text-[#2B2A6B]">
                      {book.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-bold text-[#2B2A6B]/65">
                      by {book.author}
                    </p>

                    <div className="mt-3 flex items-center gap-1.5 text-xs font-extrabold text-[#2B2A6B]">
                      <Star className="h-3.5 w-3.5 fill-[#FFC857] text-[#FFC857]" aria-hidden="true" />
                      <span>{book.rating.toFixed(1)}</span>
                      <span className="text-[#2B2A6B]/55">({book.reviewsCount})</span>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-xl font-extrabold text-[#2B2A6B]">
                          {formatInr(book.priceInr)}
                        </span>
                        {book.originalPriceInr && (
                          <span className="text-xs font-bold text-[#2B2A6B]/45 line-through">
                            {formatInr(book.originalPriceInr)}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPeekBook(book);
                          setPeekSpreadIdx(0);
                          playSoftChime(soundEnabled, 523.25);
                        }}
                        className="clay-button-gold rounded-full px-4 py-2 text-xs font-extrabold"
                      >
                        Peek inside
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* FEATURED COURSES SECTION (Course Island) */}
        <section
          id="courses"
          className="scroll-mt-20 bg-gradient-to-b from-[#FFF9EF] via-[#EDF7FF] to-[#FFF9EF] py-20"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="clay-card grid overflow-hidden rounded-[2.2rem] lg:grid-cols-12">
              <div className="relative min-h-[260px] lg:col-span-6">
                <img
                  src="/images/course-island-scene.jpg"
                  alt="Course Island floating observatory classroom with telescope, easel, and origami cranes"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6">
                <span className="font-display text-sm font-extrabold text-[#FF7A6B]">
                  From Course Island
                </span>
                <h2 className="font-display mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">
                  Joyful video courses that turn screen time into maker time
                </h2>
                <p className="mt-3 text-base font-semibold leading-relaxed text-[#2B2A6B]/80">
                  Every course blends short animated episodes, gentle check-in quizzes,
                  hands-on paper projects, collectible badges, and a printable certificate
                  when your child finishes.
                </p>
                <div className="mt-6 flex flex-wrap gap-3 text-xs font-extrabold text-[#2B2A6B]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7E0] px-3.5 py-2">
                    <Award className="h-4 w-4 text-[#D99100]" aria-hidden="true" />
                    Earn real badges &amp; certificates
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0EC] px-3.5 py-2">
                    <Clock className="h-4 w-4 text-[#FF7A6B]" aria-hidden="true" />
                    Calm 6–10 minute lessons
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {COURSES.map((course) => {
                const badgeBg =
                  course.accent === "coral"
                    ? "#FFD0C9"
                    : course.accent === "sky"
                      ? "#CBEBFF"
                      : "#FFE4A3";
                return (
                  <article
                    key={course.id}
                    className="clay-card flex flex-col rounded-[1.9rem] p-6 transition duration-300 hover:-translate-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-3.5 py-1 text-xs font-extrabold text-[#1F1E4F]"
                        style={{ backgroundColor: badgeBg }}
                      >
                        Ages {course.ageGroup}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold">
                        <Star className="h-3.5 w-3.5 fill-[#FFC857] text-[#FFC857]" aria-hidden="true" />
                        {course.rating.toFixed(1)}
                      </span>
                    </div>

                    <h3 className="font-display mt-4 text-2xl font-extrabold leading-snug text-[#2B2A6B]">
                      {course.title}
                    </h3>
                    <p className="mt-1 text-xs font-bold text-[#2B2A6B]/65">
                      {course.instructor}
                    </p>
                    <p className="mt-3 text-sm font-semibold leading-relaxed text-[#2B2A6B]/80">
                      {course.summary}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#2B2A6B]/8 pt-4 text-xs font-extrabold text-[#2B2A6B]/75">
                      <span className="inline-flex items-center gap-1">
                        <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        {course.lessons} lessons
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {course.duration}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        {course.badgeName}
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-5">
                      <span className="font-display text-2xl font-extrabold text-[#2B2A6B]">
                        {formatInr(course.priceInr)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCourse(course);
                          playSoftChime(soundEnabled, 659.25);
                        }}
                        className="clay-button-indigo rounded-full px-4 py-2 text-xs font-extrabold"
                      >
                        View syllabus
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* PARENT REVIEWS */}
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Loved by thoughtful parents across India
            </h2>
            <p className="mt-2.5 text-base font-semibold text-[#2B2A6B]/78">
              Real reading rituals, zero noisy pop-ups, and children asking for one more chapter.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((rev) => (
              <article key={rev.id} className="clay-card flex flex-col rounded-[1.9rem] p-7">
                <div className="flex gap-1" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4 fill-[#FFC857] text-[#FFC857]"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-base font-semibold leading-relaxed text-[#2B2A6B]/88">
                  “{rev.quote}”
                </blockquote>
                <div className="mt-6 border-t border-[#2B2A6B]/8 pt-4">
                  <p className="font-display text-lg font-extrabold text-[#2B2A6B]">
                    {rev.parentName}
                  </p>
                  <p className="text-xs font-bold text-[#2B2A6B]/65">
                    {rev.childAge} · {rev.city} · Verified buyer
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SAFETY PROMISE SANCTUARY */}
        <section id="safety" className="scroll-mt-20 bg-[#2B2A6B] py-20 text-[#FFF9EF]">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="font-display text-sm font-extrabold text-[#FFC857]">
                  Our Safety Promise
                </span>
                <h2 className="font-display mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
                  Built like a quiet children’s library, never an ad machine.
                </h2>
                <p className="mt-4 text-base font-semibold leading-relaxed text-[#FFF9EF]/82">
                  Children deserve calm, beautiful spaces online. Every decision in Moonleaf
                  puts parent control and child privacy first.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActivePolicy("consent")}
                    className="clay-button-gold rounded-full px-5 py-2.5 text-sm font-extrabold"
                  >
                    Read Parental Consent Policy
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {[
                  {
                    icon: Lock,
                    title: "Child Mode + Parent PIN",
                    desc: "Children can only browse unlocked books and lessons. Exiting Child Mode always requires your secret parent PIN.",
                  },
                  {
                    icon: EyeOff,
                    title: "Zero Ads & Tracking",
                    desc: "No banner ads, no behavioral trackers, no autoplay rabbit holes, and no surprise upsells inside reading views.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "No Public Chat or Outside Links",
                    desc: "A completely enclosed reading garden—no strangers, no comment feeds, and no outbound links in Child Mode.",
                  },
                  {
                    icon: FileCheck2,
                    title: "Parent-Only Purchases",
                    desc: "Every account requires verified parental consent. Payments run exclusively via Razorpay with instant GST invoices.",
                  },
                ].map(({ icon: Icon, title, desc }) => (
                  <div
                    key={title}
                    className="rounded-3xl border border-[#FFF9EF]/14 bg-[#36357D] p-6"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFC857] text-[#1F1E4F]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="font-display mt-4 text-xl font-extrabold text-[#FFF9EF]">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm font-semibold leading-relaxed text-[#FFF9EF]/78">
                      {desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section id="faq" className="mx-auto max-w-4xl scroll-mt-20 px-5 py-20 sm:px-8">
          <div className="text-center">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Questions parents ask
            </h2>
            <p className="mt-2.5 text-base font-semibold text-[#2B2A6B]/78">
              Clear answers about Child Mode, languages, devices, and invoices.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="clay-card overflow-hidden rounded-3xl">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-display text-lg font-extrabold text-[#2B2A6B] sm:text-xl">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#2B2A6B] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm font-semibold leading-relaxed text-[#2B2A6B]/82 sm:text-base">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#FFF9EF]/10 bg-[#212054] text-[#FFF9EF]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5">
                <MoonleafCrest className="h-10 w-10" />
                <div>
                  <p className="font-display text-2xl font-extrabold leading-none">Moonleaf</p>
                  <p className="mt-1 text-xs font-bold text-[#FFF9EF]/65">
                    Illustrated Books &amp; Courses · Ages 4–12
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-sm text-sm font-semibold leading-relaxed text-[#FFF9EF]/75">
                Crafted for warm bedtime reading and calm independent discovery. No ads, no
                tracking, and parent-verified checkout in ₹.
              </p>
            </div>

            <div>
              <h3 className="font-display text-base font-extrabold text-[#FFC857]">
                Explore
              </h3>
              <ul className="mt-3 space-y-2 text-sm font-semibold text-[#FFF9EF]/80">
                <li><a href="#storybook-shelf" className="hover:text-[#FFC857]">Open a 3D Book</a></li>
                <li><a href="#ages" className="hover:text-[#FFC857]">Age Groups</a></li>
                <li><a href="#bestsellers" className="hover:text-[#FFC857]">Bestsellers</a></li>
                <li><a href="#courses" className="hover:text-[#FFC857]">Featured Courses</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-base font-extrabold text-[#FFC857]">
                Parent Trust
              </h3>
              <ul className="mt-3 space-y-2 text-sm font-semibold text-[#FFF9EF]/80">
                <li>
                  <button type="button" onClick={() => setActivePolicy("consent")} className="hover:text-[#FFC857]">
                    Parental Consent
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActivePolicy("privacy")} className="hover:text-[#FFC857]">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActivePolicy("terms")} className="hover:text-[#FFC857]">
                    Terms of Service
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActivePolicy("refund")} className="hover:text-[#FFC857]">
                    Refund Policy
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#FFF9EF]/12 pt-6 text-xs font-semibold text-[#FFF9EF]/60">
            <p>© 2026 Moonleaf Press. Built for families in India.</p>
            <p>Accessibility: Keyboard ready · Reduced motion · 2D fallback · Mute default</p>
          </div>
        </div>
      </footer>

      {/* BOOK PEEK MODAL */}
      {peekBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="peek-book-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1E4F]/60 p-4 backdrop-blur-sm"
          onClick={() => setPeekBook(null)}
        >
          <div
            className="clay-card relative grid max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] p-6 sm:p-8 md:grid-cols-12 md:gap-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPeekBook(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#2B2A6B]/8 text-[#2B2A6B] hover:bg-[#2B2A6B]/16"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="md:col-span-5">
              <img
                src={peekBook.coverImage}
                alt={peekBook.title}
                className="aspect-[3/4] w-full rounded-2xl object-cover shadow-md"
              />
            </div>

            <div className="mt-5 flex flex-col md:col-span-7 md:mt-0">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF7A6B]">
                Ages {peekBook.ageGroup} · {peekBook.language} · {peekBook.pages} pages
              </p>
              <h3 id="peek-book-title" className="font-display mt-1 text-3xl font-extrabold text-[#2B2A6B]">
                {peekBook.title}
              </h3>
              <p className="text-sm font-bold text-[#2B2A6B]/65">by {peekBook.author}</p>
              <p className="mt-3 text-sm font-semibold leading-relaxed text-[#2B2A6B]/82">
                {peekBook.summary}
              </p>

              {/* Sample Spread Preview */}
              <div className="mt-5 rounded-2xl border border-[#2B2A6B]/10 bg-[#FFFDF8] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2B2A6B]/60">
                    Sample Spread · {peekBook.spreads[peekSpreadIdx]?.rightNumber}
                  </span>
                  {peekBook.spreads.length > 1 && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          playPageTurn(soundEnabled);
                          setPeekSpreadIdx(
                            (prev) => (prev - 1 + peekBook.spreads.length) % peekBook.spreads.length,
                          );
                        }}
                        aria-label="Previous sample spread"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F4EBDD]"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playPageTurn(soundEnabled);
                          setPeekSpreadIdx((prev) => (prev + 1) % peekBook.spreads.length);
                        }}
                        aria-label="Next sample spread"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFC857]"
                      >
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="font-display mt-2 text-lg font-extrabold text-[#2B2A6B]">
                  {peekBook.spreads[peekSpreadIdx]?.leftTitle}
                </p>
                <p className="mt-1 text-sm font-semibold leading-relaxed text-[#2B2A6B]/80">
                  {peekBook.spreads[peekSpreadIdx]?.leftBody}
                </p>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                <div>
                  <span className="font-display text-3xl font-extrabold text-[#2B2A6B]">
                    {formatInr(peekBook.priceInr)}
                  </span>
                  <span className="ml-2 text-xs font-bold text-[#2B2A6B]/60">
                    Incl. GST invoice
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    showToast("Cart & Razorpay checkout will be wired after you approve the home page!")
                  }
                  className="clay-button-gold rounded-full px-6 py-2.5 text-sm font-extrabold"
                >
                  Add to Parent Cart (Next Step)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COURSE SYLLABUS MODAL */}
      {activeCourse && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1E4F]/60 p-4 backdrop-blur-sm"
          onClick={() => setActiveCourse(null)}
        >
          <div
            className="clay-card relative w-full max-w-lg rounded-[2rem] p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveCourse(null)}
              aria-label="Close syllabus"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#2B2A6B]/8"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF7A6B]">
              Ages {activeCourse.ageGroup} · {activeCourse.lessons} lessons · {activeCourse.duration}
            </p>
            <h3 id="course-modal-title" className="font-display mt-1 text-2xl font-extrabold text-[#2B2A6B]">
              {activeCourse.title}
            </h3>
            <p className="text-xs font-bold text-[#2B2A6B]/65">{activeCourse.instructor}</p>
            <ul className="mt-5 space-y-2.5">
              {activeCourse.modules.map((mod, idx) => (
                <li
                  key={mod}
                  className="flex items-center gap-3 rounded-2xl bg-[#FFFDF8] px-4 py-3 text-sm font-bold text-[#2B2A6B]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFC857] text-xs font-extrabold text-[#1F1E4F]">
                    {idx + 1}
                  </span>
                  {mod}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-between">
              <span className="font-display text-2xl font-extrabold text-[#2B2A6B]">
                {formatInr(activeCourse.priceInr)}
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveCourse(null);
                  showToast("Course enrollment & video player will be built in the next step.");
                }}
                className="clay-button-gold rounded-full px-5 py-2.5 text-sm font-extrabold"
              >
                Enroll as Parent
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PARENT ACCOUNT & CHILD MODE PREVIEW MODAL */}
      {parentModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="parent-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1E4F]/60 p-4 backdrop-blur-sm"
          onClick={() => setParentModalOpen(false)}
        >
          <div
            className="clay-card relative w-full max-w-md rounded-[2rem] p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setParentModalOpen(false)}
              aria-label="Close parent info"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#2B2A6B]/8"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2B2A6B] text-[#FFC857]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 id="parent-modal-title" className="font-display mt-4 text-2xl font-extrabold text-[#2B2A6B]">
              Parent Accounts &amp; Child Mode
            </h3>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-[#2B2A6B]/80">
              In the next step after you approve this home page, we’ll wire up:
            </p>
            <ul className="mt-4 space-y-2 text-sm font-bold text-[#2B2A6B]/88">
              <li>• Supabase parent sign-in &amp; verified parental consent</li>
              <li>• Shop filters, Razorpay checkout, coupons &amp; GST invoices</li>
              <li>• My Library, video lessons, quizzes, badges &amp; certificates</li>
              <li>• Child Mode locked with your parent exit PIN</li>
              <li>• Private single-owner Admin dashboard with 2FA &amp; server role checks</li>
            </ul>
            <button
              type="button"
              onClick={() => setParentModalOpen(false)}
              className="clay-button-gold mt-6 w-full rounded-full py-2.5 text-sm font-extrabold"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* POLICY MODAL */}
      {activePolicy && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="policy-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1E4F]/60 p-4 backdrop-blur-sm"
          onClick={() => setActivePolicy(null)}
        >
          <div
            className="clay-card relative w-full max-w-lg rounded-[2rem] p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePolicy(null)}
              aria-label="Close policy"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#2B2A6B]/8"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <h3 id="policy-modal-title" className="font-display text-2xl font-extrabold text-[#2B2A6B]">
              {POLICY_COPY[activePolicy].title}
            </h3>
            <ul className="mt-4 space-y-3 text-sm font-semibold leading-relaxed text-[#2B2A6B]/82">
              {POLICY_COPY[activePolicy].points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A6B]" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs font-bold text-[#2B2A6B]/55">
              Full dedicated route will be added alongside Supabase &amp; Razorpay checkout.
            </p>
          </div>
        </div>
      )}

      {/* Gentle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 rounded-2xl bg-[#2B2A6B] px-5 py-3 text-sm font-bold text-[#FFF9EF] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
