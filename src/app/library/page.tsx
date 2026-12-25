"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  PlayCircle,
  Printer,
  Sparkles,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useApp } from "@/components/AppProvider";
import { MoonleafCrest } from "@/components/MoonleafCrest";
import { getBookById, getCourseById } from "@/lib/catalog";
import { playPageTurn, playSoftChime } from "@/lib/audio";
import { INNER_COPY } from "@/lib/i18n-inner";

export default function LibraryPage() {
  const {
    locale,
    products,
    unlockedProductIds,
    completedLessons,
    toggleLessonComplete,
    quizScores,
    saveQuizScore,
    parent,
    soundEnabled,
    enterChildMode,
  } = useApp();

  const ti = INNER_COPY[locale].library;

  const unlocked = useMemo(
    () => products.filter((p) => unlockedProductIds.includes(p.id)),
    [products, unlockedProductIds],
  );

  const [activeId, setActiveId] = useState<string>(unlocked[0]?.id ?? "lantern-keeper");
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [showCertificate, setShowCertificate] = useState(false);

  const activeBook = getBookById(activeId);
  const activeCourse = getCourseById(activeId);

  const earnedBadges = useMemo(() => {
    const badges: Array<{ name: string; desc: string }> = [
      { name: "First Storyteller", desc: "Opened your family library" },
    ];
    Object.entries(completedLessons).forEach(([courseId, list]) => {
      if (list.length >= 2) {
        const c = getCourseById(courseId);
        if (c) badges.push({ name: c.badgeName, desc: `Completed ${list.length} lessons` });
      }
    });
    Object.entries(quizScores).forEach(([courseId, score]) => {
      if (score >= 50) {
        const c = getCourseById(courseId);
        if (c) badges.push({ name: `${c.subject} Star`, desc: `Scored ${score}% on quiz` });
      }
    });
    return badges;
  }, [completedLessons, quizScores]);

  const handleGradeQuiz = () => {
    if (!activeCourse) return;
    const correct = activeCourse.quiz.filter(
      (q) => quizAnswers[q.id] === q.correctIndex,
    ).length;
    const pct = Math.round((correct / activeCourse.quiz.length) * 100);
    saveQuizScore(activeCourse.id, pct);
    playSoftChime(soundEnabled, pct >= 50 ? 659.25 : 440);
  };

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <div className="print:hidden">
        <SiteHeader />
      </div>

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{ti.title}</h1>
            <p className="mt-1 text-sm font-semibold text-[#2B2A6B]/75">
              {ti.subtitle}
            </p>
          </div>
          <Link
            href="/child"
            onClick={() => enterChildMode()}
            className="clay-button-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {ti.switchChild}
          </Link>
        </div>

        {/* Unlocked Bookshelf Selector */}
        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
          {unlocked.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveId(item.id);
                setSpreadIdx(0);
                setActiveLessonIdx(0);
                setShowCertificate(false);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                activeId === item.id
                  ? "bg-[#2B2A6B] text-[#FFF9EF]"
                  : "clay-button-cream text-[#2B2A6B]"
              }`}
            >
              {item.type === "book" ? (
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {item.title}
            </button>
          ))}
        </div>

        {/* Reader or Course Workspace */}
        {activeBook && (
          <section className="clay-card mt-6 grid overflow-hidden rounded-[2.2rem] md:grid-cols-12 print:hidden">
            <div className="relative md:col-span-5">
              <img
                src={activeBook.coverImage}
                alt={activeBook.title}
                className="h-full min-h-[280px] w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between p-7 sm:p-10 md:col-span-7">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF7A6B]">
                  {activeBook.spreads[spreadIdx]?.leftTag}
                </span>
                <h2 className="font-display mt-2 text-3xl font-extrabold">
                  {activeBook.spreads[spreadIdx]?.leftTitle}
                </h2>
                <p className="mt-3 text-base font-semibold leading-relaxed text-[#2B2A6B]/85">
                  {activeBook.spreads[spreadIdx]?.leftBody}
                </p>

                <div className="mt-6 rounded-2xl bg-[#FFFDF8] p-5">
                  <h3 className="font-display text-xl font-extrabold">
                    {activeBook.spreads[spreadIdx]?.rightTitle}
                  </h3>
                  <p className="mt-2 text-sm font-semibold leading-relaxed text-[#2B2A6B]/80">
                    {activeBook.spreads[spreadIdx]?.rightBody}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#2B2A6B]/10 pt-4">
                <span className="text-xs font-bold text-[#2B2A6B]/60">
                  Pages {activeBook.spreads[spreadIdx]?.rightNumber}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playPageTurn(soundEnabled);
                      setSpreadIdx(
                        (p) => (p - 1 + activeBook.spreads.length) % activeBook.spreads.length,
                      );
                    }}
                    className="clay-button-cream flex h-9 w-9 items-center justify-center rounded-full"
                    aria-label="Previous spread"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playPageTurn(soundEnabled);
                      setSpreadIdx((p) => (p + 1) % activeBook.spreads.length);
                    }}
                    className="clay-button-gold flex h-9 w-9 items-center justify-center rounded-full"
                    aria-label="Next spread"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeCourse && (() => {
          const doneList = completedLessons[activeCourse.id] ?? [];
          const pct = Math.round((doneList.length / activeCourse.lessonItems.length) * 100);
          const currentLesson =
            activeCourse.lessonItems[activeLessonIdx] ?? activeCourse.lessonItems[0];
          const isDone = doneList.includes(currentLesson.id);

          return (
            <section className="mt-6 space-y-8 print:hidden">
              <div className="clay-card grid overflow-hidden rounded-[2.2rem] lg:grid-cols-12">
                {/* Animated Lesson Stage */}
                <div className="p-6 lg:col-span-7">
                  <div className="relative overflow-hidden rounded-3xl bg-[#2B2A6B]">
                    <img
                      src={activeCourse.coverImage}
                      alt={currentLesson.title}
                      className="aspect-[16/9] w-full object-cover opacity-55"
                    />
                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#1F1E4F]/90 via-[#1F1E4F]/30 to-transparent p-6 text-[#FFF9EF]">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#FFC857]">
                        Episode {activeLessonIdx + 1} · {currentLesson.duration}
                      </span>
                      <h2 className="font-display mt-1 text-2xl font-extrabold sm:text-3xl">
                        {currentLesson.title}
                      </h2>
                      <p className="mt-1.5 max-w-xl text-sm font-semibold text-[#FFF9EF]/85">
                        {currentLesson.summary}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFFDF8] p-4">
                    <p className="text-xs font-bold text-[#2B2A6B]/80">
                      Activity prompt: {currentLesson.storyPrompt}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        toggleLessonComplete(activeCourse.id, currentLesson.id);
                        playSoftChime(soundEnabled, 659.25);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold ${
                        isDone
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : "clay-button-gold text-[#1F1E4F]"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {isDone ? ti.completed : ti.markComplete}
                    </button>
                  </div>
                </div>

                {/* Module Progress List */}
                <div className="border-t border-[#2B2A6B]/10 p-6 lg:col-span-5 lg:border-l lg:border-t-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-extrabold">{ti.courseProgress}</h3>
                    <span className="text-xs font-extrabold text-[#FF7A6B]">{pct}%</span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#F4EBDD]">
                    <div
                      className="h-full rounded-full bg-[#FFC857] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <ul className="mt-5 space-y-2">
                    {activeCourse.lessonItems.map((lesson, idx) => {
                      const finished = doneList.includes(lesson.id);
                      return (
                        <li key={lesson.id}>
                          <button
                            type="button"
                            onClick={() => setActiveLessonIdx(idx)}
                            className={`flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left text-xs font-extrabold transition ${
                              idx === activeLessonIdx
                                ? "bg-[#2B2A6B] text-[#FFF9EF]"
                                : "bg-[#FFFDF8] text-[#2B2A6B] hover:bg-[#EDF7FF]"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <CheckCircle2
                                className={`h-4 w-4 shrink-0 ${
                                  finished ? "text-[#FFC857]" : "opacity-30"
                                }`}
                                aria-hidden="true"
                              />
                              {idx + 1}. {lesson.title}
                            </span>
                            <span className="opacity-70">{lesson.duration}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <button
                    type="button"
                    onClick={() => setShowCertificate(true)}
                    className="clay-button-indigo mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-extrabold"
                  >
                    <Award className="h-4 w-4 text-[#FFC857]" aria-hidden="true" />
                    {ti.previewCert}
                  </button>
                </div>
              </div>

              {/* Gentle Module Quiz */}
              <div className="clay-card rounded-[2rem] p-7">
                <h3 className="font-display text-2xl font-extrabold">
                  Mini Explorer Quiz · {activeCourse.title}
                </h3>
                <div className="mt-5 space-y-5">
                  {activeCourse.quiz.map((q) => (
                    <div key={q.id} className="rounded-2xl bg-[#FFFDF8] p-5">
                      <p className="text-sm font-extrabold text-[#2B2A6B]">{q.question}</p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-3">
                        {q.options.map((opt, optIdx) => {
                          const picked = quizAnswers[q.id] === optIdx;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                                picked
                                  ? "border-[#2B2A6B] bg-[#2B2A6B] text-[#FFF9EF]"
                                  : "border-[#2B2A6B]/15 bg-white text-[#2B2A6B]"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleGradeQuiz}
                    className="clay-button-gold rounded-full px-6 py-2.5 text-sm font-extrabold"
                  >
                    {ti.checkAnswers}
                  </button>
                  {quizScores[activeCourse.id] !== undefined && (
                    <span className="font-display text-lg font-extrabold text-[#166534]">
                      Best Score: {quizScores[activeCourse.id]}%
                    </span>
                  )}
                </div>
              </div>
            </section>
          );
        })()}

        {/* Printable Completion Certificate */}
        {showCertificate && activeCourse && (
          <section className="mt-8">
            <div className="mb-3 flex justify-end print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="clay-button-gold inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-extrabold"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                {ti.printCert}
              </button>
            </div>
            <div className="mx-auto max-w-3xl rounded-[2.2rem] border-8 border-[#FFC857] bg-[#FFFDF8] p-10 text-center shadow-lg">
              <MoonleafCrest className="mx-auto h-14 w-14" />
              <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.25em] text-[#FF7A6B]">
                Moonleaf Certificate of Wonder
              </p>
              <h2 className="font-display mt-3 text-4xl font-extrabold text-[#2B2A6B]">
                {parent?.childNickname ?? "Little Reader"}
              </h2>
              <p className="mt-3 text-base font-semibold text-[#2B2A6B]/80">
                has explored and earned the <strong>{activeCourse.badgeName}</strong> badge in
              </p>
              <p className="font-display mt-2 text-2xl font-extrabold text-[#2B2A6B]">
                {activeCourse.title}
              </p>
              <p className="mt-6 text-xs font-bold text-[#2B2A6B]/55">
                Awarded by Moonleaf Press · {new Date().toLocaleDateString("en-US")}
              </p>
            </div>
          </section>
        )}

        {/* Badges Shelf */}
        <section className="mt-10 print:hidden">
          <h2 className="font-display text-2xl font-extrabold">{ti.earnedBadges}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {earnedBadges.map((b) => (
              <div key={b.name} className="clay-card flex items-center gap-3 rounded-3xl p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFC857] text-[#1F1E4F]">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-base font-extrabold">{b.name}</p>
                  <p className="text-xs font-bold text-[#2B2A6B]/65">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <div className="print:hidden">
        <SiteFooter />
      </div>
    </div>
  );
}
