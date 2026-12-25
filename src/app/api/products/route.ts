import { NextResponse } from "next/server";
import { INITIAL_PRODUCTS, type CatalogProduct } from "@/lib/catalog";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ source: "catalog_fallback", products: INITIAL_PRODUCTS });
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) {
    return NextResponse.json({ source: "catalog_fallback", products: INITIAL_PRODUCTS });
  }

  const mapped: CatalogProduct[] = data.map((row) => ({
    id: String(row.id),
    type: row.type === "course" ? "course" : "book",
    title: String(row.title),
    authorOrInstructor: String(row.author_or_instructor),
    ageGroup:
      row.age_group === "4–6" || row.age_group === "7–9" || row.age_group === "10–12"
        ? row.age_group
        : "4–6",
    subject: String(row.subject),
    language: String(row.language),
    priceUsd: Number(row.price_usd) || 0,
    originalPriceUsd: row.original_price_usd ? Number(row.original_price_usd) : undefined,
    rating: 4.9,
    reviewsCount: 0,
    coverImage: String(row.cover_image),
    summary: String(row.summary),
    badgeLabel: row.type === "course" ? "Course" : "Illustrated",
    active: Boolean(row.active),
  }));

  return NextResponse.json({ source: "supabase", products: mapped });
}
