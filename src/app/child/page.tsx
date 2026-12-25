"use client";

import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import { BookOpen, Lock, PlayCircle, Sparkles, X } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { MoonleafCrest } from "@/components/MoonleafCrest";
import { getBookById, getCourseById } from "@/lib/catalog";
import { INNER_COPY } from "@/lib/i18n-inner";

/**
 * Enclosed Child Mode:
 * - Zero ads, zero tracking, zero public chat, zero outside links, zero prices/cart.
 * - Shows ONLY parent-unlocked books and courses.
 * - Requires the 4-digit Parent PIN to exit.
 */
export default function ChildModePage() {
  const router = useRouter();
  const { locale, products, unlockedProductIds, exitChildMode, parent } = useApp();
  const ti = INNER_COPY[locale].child;

  const unlocked = useMemo(
    () => products.filter((p) => unlockedProductIds.includes(p.id)),
    [products, unlockedProductIds],
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pinOpen, setPinOpen] = useState(false);
  const [pinDigits, setPinDigits] = useState("");
  const [pinError, setPinError] = useState(false);

  const selectedBook = selectedId ? getBookById(selectedId) : null;
  const selectedCourse = selectedId ? getCourseById(selectedId) : null;

  const submitPin = () => {
    const ok = exitChildMode(pinDigits);
    if (ok) {
      setPinOpen(false);
      router.push("/library");
    } else {
      setPinError(true);
      setPinDigits("");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#CBEBFF] via-[#FFF9EF] to-[#FFEFC7] text-[#2B2A6B]">
      {/* Enclosed Top Bar — NO store links, NO prices, NO outside links */}
      <header className="border-b border-[#2B2A6B]/10 bg-[#FFF9EF]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <MoonleafCrest className="h-10 w-10" />
            <div>
              <p className="font-display text-2xl font-extrabold leading-none">
                {parent?.childNickname ?? "Little Reader"}{ti.nookSuffix}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs font-bold text-[#2B2A6B]/65">
                <Sparkles className="h-3.5 w-3.5 text-[#FF7A6B]" aria-hidden="true" />
                {ti.calmLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setPinOpen(true);
              setPinError(false);
              setPinDigits("");
            }}
            className="clay-button-indigo inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            {ti.parentExit}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12">
        <h1 className="font-display text-center text-3xl font-extrabold sm:text-4xl">
          {ti.pickHeading}
        </h1>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {unlocked.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className="clay-card group overflow-hidden rounded-[2rem] p-4 text-left transition hover:-translate-y-1.5"
            >
              <img
                src={item.coverImage}
                alt={item.title}
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#EDF7FF] px-3 py-1 text-xs font-extrabold">
                {item.type === "book" ? (
                  <BookOpen className="h-3.5 w-3.5 text-[#FF7A6B]" aria-hidden="true" />
                ) : (
                  <PlayCircle className="h-3.5 w-3.5 text-[#2B2A6B]" aria-hidden="true" />
                )}
                {item.type === "book" ? ti.readStory : ti.watchLesson}
              </p>
              <h2 className="font-display mt-2 text-2xl font-extrabold">{item.title}</h2>
            </button>
          ))}
        </div>

        {/* Simple Safe Reader Overlay */}
        {(selectedBook || selectedCourse) && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1F1E4F]/55 p-4 backdrop-blur-sm">
            <div className="clay-card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2.2rem] p-7">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#2B2A6B]/10"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>

              {selectedBook && (
                <div>
                  <h2 className="font-display text-3xl font-extrabold">{selectedBook.title}</h2>
                  <p className="mt-4 text-lg font-semibold leading-relaxed text-[#2B2A6B]/88">
                    {selectedBook.spreads[0]?.leftBody}
                  </p>
                  <p className="mt-4 text-lg font-semibold leading-relaxed text-[#2B2A6B]/88">
                    {selectedBook.spreads[0]?.rightBody}
                  </p>
                </div>
              )}

              {selectedCourse && (
                <div>
                  <h2 className="font-display text-3xl font-extrabold">{selectedCourse.title}</h2>
                  <ul className="mt-5 space-y-3">
                    {selectedCourse.lessonItems.map((lesson, idx) => (
                      <li key={lesson.id} className="rounded-2xl bg-[#FFFDF8] p-4">
                        <p className="font-display text-lg font-extrabold">
                          {idx + 1}. {lesson.title}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#2B2A6B]/80">
                          {lesson.storyPrompt}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Parent PIN Exit Pad */}
      {pinOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enter Parent PIN to exit Child Mode"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1E4F]/70 p-4 backdrop-blur-sm"
        >
          <div className="clay-card relative w-full max-w-xs rounded-[2rem] p-7 text-center">
            <button
              type="button"
              onClick={() => setPinOpen(false)}
              aria-label="Cancel"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#2B2A6B]/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <Lock className="mx-auto h-7 w-7 text-[#2B2A6B]" aria-hidden="true" />
            <h2 className="font-display mt-2 text-2xl font-extrabold">{ti.enterPin}</h2>
            <p className="mt-1 text-xs font-bold text-[#2B2A6B]/65">
              {ti.pinSub}
            </p>

            <div className="mt-4 flex justify-center gap-2.5">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`h-4 w-4 rounded-full border-2 border-[#2B2A6B] ${
                    pinDigits.length > i ? "bg-[#2B2A6B]" : "bg-transparent"
                  }`}
                />
              ))}
            </div>
            {pinError && (
              <p className="mt-2 text-xs font-extrabold text-[#B91C1C]">
                {ti.wrongPin}
              </p>
            )}

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "Clear", "0", "OK"].map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setPinError(false);
                    if (key === "Clear") {
                      setPinDigits("");
                    } else if (key === "OK") {
                      submitPin();
                    } else if (pinDigits.length < 4) {
                      setPinDigits((prev) => prev + key);
                    }
                  }}
                  className={`rounded-2xl py-3 text-sm font-extrabold ${
                    key === "OK"
                      ? "clay-button-gold"
                      : "clay-button-cream"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
