"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import { BookOpen, Heart, PlayCircle, Search, ShoppingBag, Star } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useApp } from "@/components/AppProvider";
import { formatUsd } from "@/lib/pricing";
import { UI_COPY } from "@/lib/i18n";
import { getProductText } from "@/lib/i18n-content";

export default function ShopPage() {
  const { locale, products, wishlist, toggleWishlist, addToCart } = useApp();
  const t = UI_COPY[locale];

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "book" | "course">("all");
  const [ageFilter, setAgeFilter] = useState<"all" | "4–6" | "7–9" | "10–12">("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [priceFilter, setPriceFilter] = useState<"all" | "under400" | "400to900" | "900plus">("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");

  const subjects = useMemo(
    () => ["all", ...Array.from(new Set(products.map((p) => p.subject)))],
    [products],
  );
  const languages = useMemo(
    () => ["all", ...Array.from(new Set(products.map((p) => p.language)))],
    [products],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => p.active)
      .filter((p) => (typeFilter === "all" ? true : p.type === typeFilter))
      .filter((p) => (ageFilter === "all" ? true : p.ageGroup === ageFilter))
      .filter((p) => (subjectFilter === "all" ? true : p.subject === subjectFilter))
      .filter((p) => (languageFilter === "all" ? true : p.language === languageFilter))
      .filter((p) => {
        if (priceFilter === "under400") return p.priceUsd < 12;
        if (priceFilter === "400to900") return p.priceUsd >= 12 && p.priceUsd <= 22;
        if (priceFilter === "900plus") return p.priceUsd > 22;
        return true;
      })
      .filter((p) => {
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.authorOrInstructor.toLowerCase().includes(q) ||
          p.subject.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.priceUsd - b.priceUsd;
        if (sortBy === "price-desc") return b.priceUsd - a.priceUsd;
        if (sortBy === "rating") return b.rating - a.rating;
        return 0;
      });
  }, [products, query, typeFilter, ageFilter, subjectFilter, priceFilter, languageFilter, sortBy]);

  const resetFilters = () => {
    setQuery("");
    setTypeFilter("all");
    setAgeFilter("all");
    setSubjectFilter("all");
    setPriceFilter("all");
    setLanguageFilter("all");
    setSortBy("featured");
  };

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            {t.shop.title}
          </h1>
          <p className="mt-2.5 text-base font-semibold text-[#2B2A6B]/80">
            {t.shop.subtitle}
          </p>
        </div>

        {/* Search & Filters */}
        <section
          aria-label="Shop search and filters"
          className="clay-card mt-8 rounded-[2rem] p-5 sm:p-6"
        >
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2B2A6B]/50"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.shop.searchPlaceholder}
                className="w-full rounded-full border border-[#2B2A6B]/15 bg-[#FFFDF8] py-2.5 pl-11 pr-4 text-sm font-semibold text-[#2B2A6B] placeholder:text-[#2B2A6B]/45 focus:border-[#FFC857] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2 md:col-span-7 md:justify-end">
              {(["all", "book", "course"] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setTypeFilter(kind)}
                  className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    typeFilter === kind
                      ? "bg-[#2B2A6B] text-[#FFF9EF]"
                      : "bg-[#F4EBDD] text-[#2B2A6B] hover:bg-[#FFC857]/60"
                  }`}
                >
                  {kind === "all" ? t.shop.all : kind === "book" ? t.shop.books : t.shop.courses}
                </button>
              ))}
              {(["all", "4–6", "7–9", "10–12"] as const).map((age) => (
                <button
                  key={age}
                  type="button"
                  onClick={() => setAgeFilter(age)}
                  className={`rounded-full px-3.5 py-2 text-xs font-extrabold transition ${
                    ageFilter === age
                      ? "bg-[#FF7A6B] text-white"
                      : "bg-[#FFF0EC] text-[#2B2A6B] hover:bg-[#FFD0C9]"
                  }`}
                >
                  {age === "all" ? t.shop.allAges : `${age}`}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-3 border-t border-[#2B2A6B]/8 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <select
              aria-label="Filter by subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-3.5 py-2 text-xs font-extrabold text-[#2B2A6B]"
            >
              {subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub === "all" ? "Subject: All" : sub}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by price"
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value as typeof priceFilter)}
              className="rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-3.5 py-2 text-xs font-extrabold text-[#2B2A6B]"
            >
              <option value="all">Price: Any ($)</option>
              <option value="under400">Under $12</option>
              <option value="400to900">$12 – $22</option>
              <option value="900plus">Above $22</option>
            </select>

            <select
              aria-label="Filter by language"
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-3.5 py-2 text-xs font-extrabold text-[#2B2A6B]"
            >
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === "all" ? "Language: All" : lang}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort results"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-3.5 py-2 text-xs font-extrabold text-[#2B2A6B]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </section>

        <div className="mt-6 flex items-center justify-between text-xs font-bold text-[#2B2A6B]/70">
          <span>{t.shop.showing} {filtered.length} {t.shop.items}</span>
          <button
            type="button"
            onClick={resetFilters}
            className="underline underline-offset-2 hover:text-[#FF7A6B]"
          >
            {t.shop.clearFilters}
          </button>
        </div>

        {/* Results Grid */}
        {filtered.length === 0 ? (
          <div className="clay-card mt-6 rounded-[2rem] p-12 text-center">
            <p className="font-display text-2xl font-extrabold">No matches found</p>
            <p className="mt-2 text-sm font-semibold text-[#2B2A6B]/70">
              Try clearing a filter or searching for another topic.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="clay-button-gold mt-5 rounded-full px-5 py-2.5 text-sm font-extrabold"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const saved = wishlist.includes(item.id);
              const pt = getProductText(locale, item.id, item);
              return (
                <article
                  key={item.id}
                  className="clay-card group flex flex-col overflow-hidden rounded-[2rem] p-3.5 transition duration-300 hover:-translate-y-1.5"
                >
                  <div className="relative overflow-hidden rounded-[1.4rem]">
                    <Link href={`/product/${item.id}`}>
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </Link>
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#FFF9EF]/95 px-3 py-1 text-xs font-extrabold text-[#2B2A6B] shadow-sm">
                      {item.type === "book" ? (
                        <BookOpen className="h-3 w-3 text-[#FF7A6B]" aria-hidden="true" />
                      ) : (
                        <PlayCircle className="h-3 w-3 text-[#2B2A6B]" aria-hidden="true" />
                      )}
                      {item.type === "book" ? "Book" : "Course"} · {item.ageGroup}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(item.id)}
                      aria-label={saved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF9EF]/95 shadow-sm transition hover:scale-105"
                    >
                      <Heart
                        className={`h-4 w-4 ${saved ? "fill-[#FF7A6B] text-[#FF7A6B]" : "text-[#2B2A6B]"}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col px-2 pb-1.5 pt-4">
                    <p className="text-xs font-bold text-[#2B2A6B]/65">
                      {pt.subject} · {pt.language}
                    </p>
                    <Link href={`/product/${item.id}`}>
                      <h2 className="font-display mt-1 text-2xl font-extrabold leading-snug text-[#2B2A6B] hover:text-[#FF7A6B]">
                        {pt.title}
                      </h2>
                    </Link>
                    <p className="mt-1 text-sm font-semibold leading-relaxed text-[#2B2A6B]/78">
                      {pt.summary}
                    </p>

                    <div className="mt-3 flex items-center gap-2 text-xs font-extrabold text-[#2B2A6B]">
                      <Star className="h-3.5 w-3.5 fill-[#FFC857] text-[#FFC857]" aria-hidden="true" />
                      {item.rating.toFixed(1)} · {item.badgeLabel}
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-5">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-2xl font-extrabold">
                          {formatUsd(item.priceUsd)}
                        </span>
                        {item.originalPriceUsd && (
                          <span className="text-xs font-bold text-[#2B2A6B]/45 line-through">
                            {formatUsd(item.originalPriceUsd)}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Link
                          href={`/product/${item.id}`}
                          className="clay-button-cream rounded-full px-3.5 py-2 text-xs font-extrabold"
                        >
                          {t.shop.preview}
                        </Link>
                        <button
                          type="button"
                          onClick={() => addToCart(item.id)}
                          className="clay-button-gold inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-extrabold"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.shop.add}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
