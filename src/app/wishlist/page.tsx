"use client";

import Link from "next/link";
import React from "react";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useApp } from "@/components/AppProvider";
import { formatUsd } from "@/lib/pricing";

export default function WishlistPage() {
  const { wishlist, products, toggleWishlist, addToCart } = useApp();
  const savedItems = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFD0C9] text-[#2B2A6B]">
            <Heart className="h-5 w-5 fill-[#FF7A6B] text-[#FF7A6B]" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Parent Wishlist</h1>
            <p className="text-sm font-semibold text-[#2B2A6B]/70">
              {savedItems.length} saved stories &amp; courses
            </p>
          </div>
        </div>

        {savedItems.length === 0 ? (
          <div className="clay-card mt-8 rounded-[2rem] p-12 text-center">
            <p className="font-display text-2xl font-extrabold">Your wishlist is empty</p>
            <p className="mt-2 text-sm font-semibold text-[#2B2A6B]/70">
              Tap the heart icon on any book or course to save it for later.
            </p>
            <Link
              href="/shop"
              className="clay-button-gold mt-6 inline-block rounded-full px-6 py-3 text-sm font-extrabold"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedItems.map((item) => (
              <article key={item.id} className="clay-card flex flex-col rounded-[2rem] p-4">
                <Link href={`/product/${item.id}`}>
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="aspect-[4/3] w-full rounded-2xl object-cover"
                  />
                </Link>
                <p className="mt-3 text-xs font-bold text-[#2B2A6B]/60">
                  Ages {item.ageGroup} · {item.subject}
                </p>
                <Link href={`/product/${item.id}`}>
                  <h2 className="font-display mt-1 text-xl font-extrabold">{item.title}</h2>
                </Link>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <span className="font-display text-xl font-extrabold">
                    {formatUsd(item.priceUsd)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => toggleWishlist(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="clay-button-cream flex h-9 w-9 items-center justify-center rounded-full"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => addToCart(item.id)}
                      className="clay-button-gold inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-extrabold"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      Move to Cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
