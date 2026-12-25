"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  PlayCircle,
  ShoppingBag,
  Star,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useApp } from "@/components/AppProvider";
import { getBookById, getCourseById } from "@/lib/catalog";
import { formatUsd } from "@/lib/pricing";
import { playPageTurn, playSoftChime } from "@/lib/audio";
import { WebGLBoundary } from "@/components/scene/WebGLBoundary";
import { INNER_COPY } from "@/lib/i18n-inner";
import { getProductText } from "@/lib/i18n-content";

const InteractiveBookShelf3D = dynamic(
  () => import("@/components/scene/InteractiveBook3D").then((m) => m.InteractiveBookShelf3D),
  { ssr: false },
);

export function ProductDetailClient({ id }: { id: string }) {
  const {
    locale,
    products,
    use3D,
    webglReady,
    reducedMotion,
    soundEnabled,
    wishlist,
    toggleWishlist,
    addToCart,
    reviews,
    submitReview,
    unlockedProductIds,
  } = useApp();

  const ti = INNER_COPY[locale].product;
  const product = products.find((p) => p.id === id);
  const bookData = getBookById(id);
  const courseData = getCourseById(id);

  const [spreadIdx, setSpreadIdx] = useState(0);
  const [bookOpen, setBookOpen] = useState(true);
  const [previewPlaying, setPreviewPlaying] = useState(false);

  // Parent review submission form
  const [parentName, setParentName] = useState("");
  const [city, setCity] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.productId === id && r.approved),
    [reviews, id],
  );

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
        <SiteHeader />
        <main className="mx-auto max-w-4xl px-5 py-24 text-center">
          <h1 className="font-display text-4xl font-extrabold">Story not found</h1>
          <Link href="/shop" className="clay-button-gold mt-6 inline-block rounded-full px-6 py-3 text-sm font-extrabold">
            Back to Shop
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const saved = wishlist.includes(product.id);
  const owned = unlockedProductIds.includes(product.id);
  const canRender3D = use3D && webglReady && Boolean(bookData);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || !comment.trim()) return;
    submitReview({
      productId: product.id,
      parentName: parentName.trim(),
      city: city.trim() || "US / UK / France",
      rating,
      comment: comment.trim(),
    });
    setParentName("");
    setCity("");
    setRating(5);
    setComment("");
  };

  const singleBookList = bookData ? [bookData] : [];

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#2B2A6B]/75 hover:text-[#FF7A6B]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {ti.backToShop}
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          {/* Interactive 3D Book Preview or Course Sample Video Stage */}
          <div className="lg:col-span-7">
            <div className="clay-card overflow-hidden rounded-[2.2rem] bg-gradient-to-b from-[#EDF7FF] via-[#FFF9EF] to-[#F7ECE0]">
              {bookData ? (
                <>
                  {canRender3D ? (
                    <div className="h-[420px] w-full sm:h-[470px]">
                      <WebGLBoundary
                        fallback={
                          <img
                            src={bookData.coverImage}
                            alt={bookData.title}
                            className="h-full w-full object-cover"
                          />
                        }
                      >
                        <InteractiveBookShelf3D
                          books={singleBookList}
                          activeBookId={bookOpen ? bookData.id : null}
                          spreadIndex={spreadIdx}
                          reducedMotion={reducedMotion}
                          soundEnabled={soundEnabled}
                          onSelectBook={() => setBookOpen(true)}
                          onSpreadChange={setSpreadIdx}
                        />
                      </WebGLBoundary>
                    </div>
                  ) : (
                    <div className="grid gap-5 p-6 sm:grid-cols-2">
                      <img
                        src={bookData.coverImage}
                        alt={bookData.title}
                        className="aspect-[3/4] w-full rounded-2xl object-cover shadow-md"
                      />
                      <div className="flex flex-col justify-center rounded-2xl bg-[#FFFDF8] p-5">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF7A6B]">
                          {bookData.spreads[spreadIdx]?.leftTag}
                        </span>
                        <h3 className="font-display mt-1 text-2xl font-extrabold">
                          {bookData.spreads[spreadIdx]?.leftTitle}
                        </h3>
                        <p className="mt-2 text-sm font-semibold leading-relaxed text-[#2B2A6B]/82">
                          {bookData.spreads[spreadIdx]?.leftBody}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2B2A6B]/10 bg-[#FFFDF8] px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => {
                        setBookOpen((prev) => !prev);
                        playSoftChime(soundEnabled, 523.25);
                      }}
                      className="rounded-full bg-[#2B2A6B] px-4 py-1.5 text-xs font-extrabold text-[#FFF9EF]"
                    >
                      {bookOpen ? ti.closeCover : ti.open3D}
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playPageTurn(soundEnabled);
                          setSpreadIdx(
                            (prev) =>
                              (prev - 1 + bookData.spreads.length) % bookData.spreads.length,
                          );
                        }}
                        aria-label="Previous spread"
                        className="clay-button-cream flex h-8 w-8 items-center justify-center rounded-full"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="text-xs font-extrabold">
                        Spread {spreadIdx + 1} / {bookData.spreads.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playPageTurn(soundEnabled);
                          setSpreadIdx((prev) => (prev + 1) % bookData.spreads.length);
                        }}
                        aria-label="Next spread"
                        className="clay-button-gold flex h-8 w-8 items-center justify-center rounded-full"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                /* Course Sample Video Stage */
                <div className="relative">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#2B2A6B]">
                    <img
                      src={product.coverImage}
                      alt={product.title}
                      className={`h-full w-full object-cover transition duration-700 ${
                        previewPlaying ? "scale-105 opacity-75" : "opacity-90"
                      }`}
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#2B2A6B]/30 p-6 text-center text-[#FFF9EF]">
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewPlaying((p) => !p);
                          playSoftChime(soundEnabled, 659.25);
                        }}
                        className="clay-button-gold flex h-16 w-16 items-center justify-center rounded-full"
                        aria-label={previewPlaying ? "Pause sample lesson" : "Play sample lesson"}
                      >
                        <PlayCircle className="h-8 w-8" aria-hidden="true" />
                      </button>
                      <p className="font-display mt-4 text-2xl font-extrabold drop-shadow">
                        {previewPlaying
                          ? `Playing Sample: ${courseData?.lessonItems[0]?.title}`
                          : "Watch Free 2-Minute Sample Lesson"}
                      </p>
                      <p className="mt-1 max-w-md text-xs font-bold text-[#FFF9EF]/90">
                        {previewPlaying
                          ? courseData?.lessonItems[0]?.storyPrompt
                          : "Calm narration · Zero ads · Printable quiz & certificate included"}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Product Details & Buy Box */}
          <div className="lg:col-span-5">
            <div className="clay-card rounded-[2.2rem] p-7">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF7A6B]">
                {product.type === "book" ? "Illustrated Book" : "Video Course"} · Ages{" "}
                {product.ageGroup} · {product.language}
              </p>
              <h1 className="font-display mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
                {getProductText(locale, product.id, product).title}
              </h1>
              <p className="mt-1 text-sm font-bold text-[#2B2A6B]/65">
                by {product.authorOrInstructor}
              </p>

              <div className="mt-3 flex items-center gap-1.5 text-sm font-extrabold">
                <Star className="h-4 w-4 fill-[#FFC857] text-[#FFC857]" aria-hidden="true" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-[#2B2A6B]/55">
                  ({approvedReviews.length} approved parent reviews)
                </span>
              </div>

              <p className="mt-4 text-base font-semibold leading-relaxed text-[#2B2A6B]/84">
                {getProductText(locale, product.id, product).summary}
              </p>

              <div className="mt-6 flex items-baseline gap-2 border-t border-[#2B2A6B]/10 pt-5">
                <span className="font-display text-4xl font-extrabold">
                  {formatUsd(product.priceUsd)}
                </span>
                {product.originalPriceUsd && (
                  <span className="text-sm font-bold text-[#2B2A6B]/45 line-through">
                    {formatUsd(product.originalPriceUsd)}
                  </span>
                )}
                <span className="ml-auto rounded-full bg-[#EDF7FF] px-3 py-1 text-[11px] font-extrabold text-[#2B2A6B]">
                  {product.type === "book" ? "$0 est. tax (Books)" : "+8% est. tax at checkout"}
                </span>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {owned ? (
                  <Link
                    href="/library"
                    className="clay-button-gold flex-1 rounded-full px-6 py-3 text-center text-sm font-extrabold"
                  >
                    {ti.openLibrary}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => addToCart(product.id)}
                    className="clay-button-gold inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    {ti.addToCart}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                  className="clay-button-cream flex h-12 w-12 items-center justify-center rounded-full"
                >
                  <Heart
                    className={`h-5 w-5 ${saved ? "fill-[#FF7A6B] text-[#FF7A6B]" : ""}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="mt-5 rounded-2xl bg-[#FFFDF8] p-4 text-xs font-bold text-[#2B2A6B]/75">
                Parent-only purchase via Razorpay · PDF invoice · Instant access in My
                Library &amp; Child Mode.
              </div>

              {courseData && (
                <div className="mt-6 border-t border-[#2B2A6B]/10 pt-5">
                  <h2 className="font-display text-lg font-extrabold">{ti.includedLessons}</h2>
                  <ul className="mt-3 space-y-2 text-sm font-bold text-[#2B2A6B]/85">
                    {courseData.lessonItems.map((lesson, idx) => (
                      <li key={lesson.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#FFFDF8] px-3 py-2">
                        <span>
                          {idx + 1}. {lesson.title}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-[#2B2A6B]/60">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {lesson.duration}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-extrabold text-[#2B2A6B]">
                    <Award className="h-4 w-4 text-[#D99100]" aria-hidden="true" />
                    Unlocks badge: {courseData.badgeName} + printable certificate
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Parent Reviews + Moderated Submission */}
        <section className="mt-16 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-extrabold">{ti.parentReviews}</h2>
            <div className="mt-5 space-y-4">
              {approvedReviews.length === 0 ? (
                <p className="clay-card rounded-3xl p-6 text-sm font-semibold text-[#2B2A6B]/75">
                  No approved reviews yet—be the first parent to share your experience!
                </p>
              ) : (
                approvedReviews.map((rev) => (
                  <article key={rev.id} className="clay-card rounded-3xl p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-4 w-4 fill-[#FFC857] text-[#FFC857]"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-[#2B2A6B]/55">{rev.date}</span>
                    </div>
                    <p className="mt-3 text-sm font-semibold leading-relaxed text-[#2B2A6B]/85">
                      “{rev.comment}”
                    </p>
                    <p className="mt-2 text-xs font-extrabold text-[#2B2A6B]">
                      {rev.parentName} · {rev.city}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleReviewSubmit} className="clay-card rounded-[2rem] p-6">
              <h3 className="font-display text-2xl font-extrabold">{ti.writeReview}</h3>
              <p className="mt-1 text-xs font-semibold text-[#2B2A6B]/65">
                All reviews go to our Owner Admin approval queue before appearing publicly.
              </p>

              <div className="mt-4 space-y-3">
                <input
                  required
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
                />
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City (optional)"
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
                />
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold">Rating:</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className="p-1"
                      aria-label={`Rate ${n} stars`}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          n <= rating ? "fill-[#FFC857] text-[#FFC857]" : "text-[#2B2A6B]/25"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how your child enjoyed this book or course..."
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
                />
                <button
                  type="submit"
                  className="clay-button-indigo w-full rounded-full py-2.5 text-sm font-extrabold"
                >
                  {ti.submitApproval}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
