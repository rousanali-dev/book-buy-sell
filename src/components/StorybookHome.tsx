"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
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
  Lock,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { AGE_GROUPS, BOOKS, COURSES, FAQS, REVIEWS, type BookItem, type CourseItem } from "@/lib/data";
import { playPageTurn, playSoftChime } from "@/lib/audio";
import { formatUsd } from "@/lib/pricing";
import { useApp } from "@/components/AppProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WebGLBoundary } from "@/components/scene/WebGLBoundary";
import { UI_COPY } from "@/lib/i18n";
import { AGE_GROUPS_FR, FAQS_FR, REVIEWS_FR, getProductText, getSafetyLabel } from "@/lib/i18n-content";

const StorybookWorld3D = dynamic(
  () => import("@/components/scene/StorybookWorld3D").then((m) => m.StorybookWorld3D),
  { ssr: false },
);

const InteractiveBookShelf3D = dynamic(
  () => import("@/components/scene/InteractiveBook3D").then((m) => m.InteractiveBookShelf3D),
  { ssr: false },
);

export function StorybookHome() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  const {
    use3D,
    webglReady,
    reducedMotion,
    soundEnabled,
    locale,
    wishlist,
    toggleWishlist,
    addToCart,
    banner,
  } = useApp();

  const t = UI_COPY[locale];

  const [activeIsland, setActiveIsland] = useState<"book" | "course">("book");
  const [shelfBookId, setShelfBookId] = useState<string | null>(null);
  const [shelfSpread, setShelfSpread] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0]?.id ?? "");
  const [peekBook, setPeekBook] = useState<BookItem | null>(null);
  const [peekSpreadIdx, setPeekSpreadIdx] = useState(0);
  const [activeCourse, setActiveCourse] = useState<CourseItem | null>(null);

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
  }, [shelfBookId, peekBook, activeCourse, soundEnabled]);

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

  const renderWorldFallback = (mode: "book" | "course" = activeIsland) => (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#6EC6FF] via-[#9AD7FF] to-[#FFF9EF]">
      <img
        src={mode === "book" ? "/images/hero-storybook-world.jpg" : "/images/course-island-scene.jpg"}
        alt={
          mode === "book"
            ? "Illustrated matte clay diorama of Book Island with Moonleaf library and waving owl"
            : "Illustrated matte clay diorama of Course Island observatory classroom"
        }
        className="h-full w-full object-cover object-center transition-opacity duration-500"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFF9EF]/70 via-[#FFF9EF]/25 to-transparent" />
    </div>
  );

  const canRender3D = use3D && webglReady;

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <SiteHeader />

      <main id="top">
        {/* SCROLL-DRIVEN 3D STORYBOOK WORLD: Book Island → Course Island */}
        <section
          ref={scrollContainerRef}
          aria-label="Floating storybook world"
          className="relative h-[205vh] w-full"
        >
          <div className="sticky top-[60px] h-[calc(100vh-60px)] w-full overflow-hidden bg-gradient-to-b from-[#2B2A6B] via-[#6EC6FF] to-[#D7EEFF]">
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
              <div className="clay-card max-w-[465px] rounded-[2rem] p-6 sm:p-8">
                <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-[#2B2A6B] sm:text-[2.95rem]">
                  {locale === "fr" ? t.hero.title : banner.heroTitle}
                </h1>
                <p className="mt-3.5 text-sm font-semibold leading-relaxed text-[#2B2A6B]/84 sm:text-base">
                  {locale === "fr" ? t.hero.subtitle : banner.heroSubtitle}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/shop"
                    className="clay-button-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    {t.hero.exploreShop}
                  </Link>
                  <button
                    type="button"
                    onClick={() => flyToIsland("course")}
                    className="clay-button-cream inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
                  >
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    {t.hero.flyToCourse}
                  </button>
                </div>

                <p className="mt-5 flex items-center gap-1.5 text-xs font-bold text-[#2B2A6B]/75">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FF7A6B]" aria-hidden="true" />
                  {t.hero.hint}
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
                  {t.hero.courseTitle}
                </h2>
                <p className="mt-3 text-sm font-semibold leading-relaxed text-[#2B2A6B]/80 sm:text-base">
                  {t.hero.courseBody}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/shop"
                    className="clay-button-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
                  >
                    {t.hero.browseCourses}
                  </Link>
                  <button
                    type="button"
                    onClick={() => flyToIsland("book")}
                    className="clay-button-cream inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-extrabold"
                  >
                    {t.hero.backToBooks}
                  </button>
                </div>
              </div>
            </div>

            {/* Subtle Island Switcher */}
            <div
              role="group"
              aria-label="Choose floating island view"
              className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#2B2A6B]/12 bg-[#FFF9EF]/92 p-1 shadow-md backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() => flyToIsland("book")}
                className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                  activeIsland === "book" ? "bg-[#2B2A6B] text-[#FFF9EF]" : "text-[#2B2A6B]/75"
                }`}
              >
                {t.hero.bookIsland}
              </button>
              <button
                type="button"
                onClick={() => flyToIsland("course")}
                className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                  activeIsland === "course" ? "bg-[#2B2A6B] text-[#FFF9EF]" : "text-[#2B2A6B]/75"
                }`}
              >
                {t.hero.courseIsland}
              </button>
            </div>
          </div>
        </section>

        {/* Parent-Safe Promise Strip */}
        <section className="border-y border-[#2B2A6B]/10 bg-[#FFFDF8]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 py-5 sm:px-8 lg:grid-cols-4">
            {[
              { icon: EyeOff, text: t.trustStrip[0] },
              { icon: Lock, text: t.trustStrip[1] },
              { icon: ShieldCheck, text: t.trustStrip[2] },
              { icon: FileCheck2, text: t.trustStrip[3] },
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
        <section id="storybook-shelf" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t.shelf.title}
            </h2>
            <p className="mt-3 text-base font-semibold text-[#2B2A6B]/78">
              {t.shelf.subtitle}
            </p>
          </div>

          <div className="clay-card relative mt-10 overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#EDF7FF] via-[#FFF9EF] to-[#F7ECE0]">
            {canRender3D ? (
              <div className="h-[420px] w-full sm:h-[490px]">
                <WebGLBoundary
                  fallback={
                    <div className="grid h-full grid-cols-1 items-center gap-6 p-8 md:grid-cols-3">
                      {BOOKS.slice(0, 3).map((b) => (
                        <Link
                          key={b.id}
                          href={`/product/${b.id}`}
                          className="clay-card group overflow-hidden rounded-3xl p-3 text-left transition hover:-translate-y-1"
                        >
                          <img
                            src={b.coverImage}
                            alt={b.title}
                            className="aspect-[3/4] w-full rounded-2xl object-cover"
                          />
                          <p className="font-display mt-3 text-lg font-bold">{b.title}</p>
                        </Link>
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
                  <span className="min-w-[78px] text-center text-xs font-extrabold">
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
                  {t.shelf.selectHint}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* AGE GROUPS */}
        <section id="ages" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-16 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t.sections.agesTitle}
            </h2>
            <p className="mt-2.5 text-base font-semibold text-[#2B2A6B]/78">
              {t.sections.agesSubtitle}
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {AGE_GROUPS.map((group) => {
              const fr = locale === "fr" ? AGE_GROUPS_FR[group.id] : undefined;
              return (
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
                <h3 className="font-display mt-5 text-2xl font-extrabold">{fr ? fr.label : group.label}</h3>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-[#2B2A6B]/80">
                  {fr ? fr.description : group.description}
                </p>
                <ul className="mt-5 space-y-2 border-t border-[#2B2A6B]/8 pt-4 text-sm font-bold text-[#2B2A6B]/88">
                  {(fr ? fr.highlights : group.highlights).map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Star className="h-3.5 w-3.5 shrink-0 fill-[#FFC857] text-[#FFC857]" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
              );
            })}
          </div>
        </section>

        {/* BESTSELLERS */}
        <section id="bestsellers" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-16 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t.sections.bestsellersTitle}
              </h2>
              <p className="mt-2 text-base font-semibold text-[#2B2A6B]/78">
                {t.sections.bestsellersSubtitle}
              </p>
            </div>
            <Link href="/shop" className="clay-button-cream rounded-full px-5 py-2.5 text-sm font-extrabold">
              {t.sections.viewFullShop}
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BOOKS.map((book) => {
              const saved = wishlist.includes(book.id);
              const bt = getProductText(locale, book.id, book);
              return (
                <article
                  key={book.id}
                  className="clay-card group flex flex-col overflow-hidden rounded-[1.85rem] p-3.5 transition duration-300 hover:-translate-y-1.5"
                >
                  <div className="relative overflow-hidden rounded-[1.35rem]">
                    <Link href={`/product/${book.id}`}>
                      <img
                        src={book.coverImage}
                        alt={book.title}
                        className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </Link>
                    <span className="absolute left-3 top-3 rounded-full bg-[#FFF9EF]/94 px-3 py-1 text-xs font-extrabold text-[#2B2A6B] shadow-sm">
                      Ages {book.ageGroup}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(book.id)}
                      aria-label={saved ? `Remove ${book.title} from wishlist` : `Save ${book.title} to wishlist`}
                      aria-pressed={saved}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF9EF]/94 shadow-sm"
                    >
                      <Heart
                        className={`h-4 w-4 ${saved ? "fill-[#FF7A6B] text-[#FF7A6B]" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
                    <p className="text-xs font-bold text-[#2B2A6B]/65">
                      {bt.subject} · {bt.language}
                    </p>
                    <Link href={`/product/${book.id}`}>
                      <h3 className="font-display mt-1 text-xl font-extrabold leading-snug hover:text-[#FF7A6B]">
                        {bt.title}
                      </h3>
                    </Link>
                    <p className="mt-0.5 text-xs font-bold text-[#2B2A6B]/65">by {book.author}</p>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                      <span className="font-display text-xl font-extrabold">
                        {formatUsd(book.priceUsd)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setPeekBook(book);
                          setPeekSpreadIdx(0);
                          playSoftChime(soundEnabled, 523.25);
                        }}
                        className="clay-button-gold rounded-full px-4 py-2 text-xs font-extrabold"
                      >
                        {t.sections.peekInside}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* FEATURED COURSES */}
        <section
          id="courses"
          className="scroll-mt-20 bg-gradient-to-b from-[#FFF9EF] via-[#EDF7FF] to-[#FFF9EF] py-20"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="clay-card grid overflow-hidden rounded-[2.2rem] lg:grid-cols-12">
              <div className="relative min-h-[260px] lg:col-span-6">
                <img
                  src="/images/course-island-scene.jpg"
                  alt="Course Island floating observatory classroom"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6">
                <span className="font-display text-sm font-extrabold text-[#FF7A6B]">
                  {t.sections.fromCourseIsland}
                </span>
                <h2 className="font-display mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">
                  {t.sections.coursesTitle}
                </h2>
                <p className="mt-3 text-base font-semibold leading-relaxed text-[#2B2A6B]/80">
                  {t.sections.coursesBody}
                </p>
              </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {COURSES.map((course) => {
                const ct = getProductText(locale, course.id, { title: course.title, subject: course.subject, language: "EN/FR", summary: course.summary });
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

                    <Link href={`/product/${course.id}`}>
                      <h3 className="font-display mt-4 text-2xl font-extrabold leading-snug hover:text-[#FF7A6B]">
                        {ct.title}
                      </h3>
                    </Link>
                    <p className="mt-1 text-xs font-bold text-[#2B2A6B]/65">{course.instructor}</p>
                    <p className="mt-3 text-sm font-semibold leading-relaxed text-[#2B2A6B]/80">
                      {ct.summary}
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
                      <span className="font-display text-2xl font-extrabold">
                        {formatUsd(course.priceUsd)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCourse(course);
                          playSoftChime(soundEnabled, 659.25);
                        }}
                        className="clay-button-indigo rounded-full px-4 py-2 text-xs font-extrabold"
                      >
                        {t.sections.viewSyllabus}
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
              {t.sections.reviewsTitle}
            </h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((rev) => {
              const rfr = locale === "fr" ? REVIEWS_FR[rev.id] : undefined;
              return (
              <article key={rev.id} className="clay-card flex flex-col rounded-[1.9rem] p-7">
                <div className="flex gap-1">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-[#FFC857] text-[#FFC857]" aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-base font-semibold leading-relaxed text-[#2B2A6B]/88">
                  “{rfr ? rfr.quote : rev.quote}”
                </blockquote>
                <div className="mt-6 border-t border-[#2B2A6B]/8 pt-4">
                  <p className="font-display text-lg font-extrabold">{rev.parentName}</p>
                  <p className="text-xs font-bold text-[#2B2A6B]/65">
                    {rfr ? rfr.childAge : rev.childAge} · {rev.city} · {locale === "fr" ? "Achat vérifié" : "Verified buyer"}
                  </p>
                </div>
              </article>
              );
            })}
          </div>
        </section>

        {/* SAFETY PROMISE */}
        <section id="safety" className="scroll-mt-20 bg-[#2B2A6B] py-20 text-[#FFF9EF]">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="font-display text-sm font-extrabold text-[#FFC857]">
                  {t.sections.safetyEyebrow}
                </span>
                <h2 className="font-display mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
                  {t.sections.safetyTitle}
                </h2>
                <p className="mt-4 text-base font-semibold leading-relaxed text-[#FFF9EF]/82">
                  {t.sections.safetyBody}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href="/parental-consent" className="clay-button-gold rounded-full px-5 py-2.5 text-sm font-extrabold">
                    {t.sections.readConsent}
                  </Link>
                  <Link href="/child" className="rounded-full border border-[#FFF9EF]/30 px-5 py-2.5 text-sm font-extrabold text-[#FFF9EF] hover:bg-[#FFF9EF]/10">
                    {t.sections.tryChildMode}
                  </Link>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {[
                  { icon: Lock, title: "Child Mode + Parent PIN", desc: "Only unlocked stories and lessons appear. Leaving Child Mode requires your 4-digit PIN." },
                  { icon: EyeOff, title: "Zero Ads & Tracking", desc: "No ads, no behavioral trackers, no autoplay rabbit holes, and no surprise upsells." },
                  { icon: ShieldCheck, title: "No Public Chat or Outside Links", desc: "A completely enclosed reading garden with zero outbound links in Child Mode." },
                  { icon: FileCheck2, title: "Parent-Only Purchases", desc: "Verified parental consent required. Payments run via Stripe & Razorpay with instant PDF invoices." },
                ].map(({ icon: Icon, title, desc }, idx) => {
                  const localized = getSafetyLabel(locale, idx, title, desc);
                  return (
                  <div key={title} className="rounded-3xl border border-[#FFF9EF]/14 bg-[#36357D] p-6">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFC857] text-[#1F1E4F]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="font-display mt-4 text-xl font-extrabold">{localized.title}</h3>
                    <p className="mt-2 text-sm font-semibold leading-relaxed text-[#FFF9EF]/78">{localized.desc}</p>
                  </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-4xl scroll-mt-20 px-5 py-20 sm:px-8">
          <h2 className="font-display text-center text-3xl font-extrabold sm:text-4xl">
            {t.sections.faqTitle}
          </h2>
          <div className="mt-10 space-y-3">
            {FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              const faqFr = locale === "fr" ? FAQS_FR[faq.id] : undefined;
              return (
                <div key={faq.id} className="clay-card overflow-hidden rounded-3xl">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-display text-lg font-extrabold sm:text-xl">
                      {faqFr ? faqFr.question : faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm font-semibold leading-relaxed text-[#2B2A6B]/82 sm:text-base">
                      {faqFr ? faqFr.answer : faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* BOOK PEEK MODAL */}
      {peekBook && (
        <div
          role="dialog"
          aria-modal="true"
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
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#2B2A6B]/8"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="md:col-span-5">
              <img src={peekBook.coverImage} alt={peekBook.title} className="aspect-[3/4] w-full rounded-2xl object-cover shadow-md" />
            </div>
            <div className="mt-5 flex flex-col md:col-span-7 md:mt-0">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF7A6B]">
                Ages {peekBook.ageGroup} · {peekBook.language} · {peekBook.pages} pages
              </p>
              <h3 className="font-display mt-1 text-3xl font-extrabold">{peekBook.title}</h3>
              <p className="mt-3 text-sm font-semibold leading-relaxed text-[#2B2A6B]/82">{peekBook.summary}</p>
              <div className="mt-5 rounded-2xl border border-[#2B2A6B]/10 bg-[#FFFDF8] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2B2A6B]/60">
                    Spread {peekBook.spreads[peekSpreadIdx]?.rightNumber}
                  </span>
                  {peekBook.spreads.length > 1 && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          playPageTurn(soundEnabled);
                          setPeekSpreadIdx((prev) => (prev - 1 + peekBook.spreads.length) % peekBook.spreads.length);
                        }}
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
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFC857]"
                      >
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="font-display mt-2 text-lg font-extrabold">{peekBook.spreads[peekSpreadIdx]?.leftTitle}</p>
                <p className="mt-1 text-sm font-semibold text-[#2B2A6B]/80">{peekBook.spreads[peekSpreadIdx]?.leftBody}</p>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                <span className="font-display text-3xl font-extrabold">{formatUsd(peekBook.priceUsd)}</span>
                <div className="flex gap-2">
                  <Link href={`/product/${peekBook.id}`} className="clay-button-cream rounded-full px-4 py-2.5 text-sm font-extrabold">
                    Full Page
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(peekBook.id);
                      setPeekBook(null);
                    }}
                    className="clay-button-gold rounded-full px-5 py-2.5 text-sm font-extrabold"
                  >
                    Add to Cart
                  </button>
                </div>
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1E4F]/60 p-4 backdrop-blur-sm"
          onClick={() => setActiveCourse(null)}
        >
          <div className="clay-card relative w-full max-w-lg rounded-[2rem] p-7" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setActiveCourse(null)}
              aria-label="Close syllabus"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#2B2A6B]/8"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <h3 className="font-display text-2xl font-extrabold">{activeCourse.title}</h3>
            <ul className="mt-5 space-y-2.5">
              {activeCourse.modules.map((mod, idx) => (
                <li key={mod} className="flex items-center gap-3 rounded-2xl bg-[#FFFDF8] px-4 py-3 text-sm font-bold">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFC857] text-xs font-extrabold text-[#1F1E4F]">
                    {idx + 1}
                  </span>
                  {mod}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-between">
              <span className="font-display text-2xl font-extrabold">{formatUsd(activeCourse.priceUsd)}</span>
              <div className="flex gap-2">
                <Link href={`/product/${activeCourse.id}`} className="clay-button-cream rounded-full px-4 py-2 text-xs font-extrabold">
                  Preview
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeCourse.id);
                    setActiveCourse(null);
                  }}
                  className="clay-button-gold rounded-full px-5 py-2 text-xs font-extrabold"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
