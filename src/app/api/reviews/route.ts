import { NextResponse } from "next/server";
import { INITIAL_REVIEWS } from "@/lib/catalog";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const filtered = INITIAL_REVIEWS.filter(
      (r) => r.approved && (!productId || r.productId === productId),
    );
    return NextResponse.json({ source: "fallback", reviews: filtered });
  }

  let query = supabase
    .from("reviews")
    .select("*")
    .eq("approved", true)
    .order("created_at", { ascending: false });

  if (productId) {
    query = query.eq("product_id", productId);
  }

  const { data, error } = await query;
  if (error || !data) {
    const filtered = INITIAL_REVIEWS.filter(
      (r) => r.approved && (!productId || r.productId === productId),
    );
    return NextResponse.json({ source: "fallback", reviews: filtered });
  }

  return NextResponse.json({ source: "supabase", reviews: data });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      productId?: string;
      parentName?: string;
      city?: string;
      rating?: number;
      comment?: string;
    };

    if (!body.productId || !body.parentName?.trim() || !body.comment?.trim()) {
      return NextResponse.json({ error: "Missing required review fields." }, { status: 400 });
    }

    const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 5)));
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        ok: true,
        mode: "preview",
        approved: false,
        message: "Queued for owner moderation.",
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Parent sign-in required to submit reviews." }, { status: 401 });
    }

    // Always force approved: false so every review goes through owner moderation
    const { data, error } = await supabase
      .from("reviews")
      .insert({
        product_id: body.productId,
        user_id: user.id,
        parent_name: body.parentName.trim().slice(0, 80),
        city: (body.city?.trim() || "US / UK / France").slice(0, 80),
        rating,
        comment: body.comment.trim().slice(0, 800),
        approved: false,
      })
      .select("id, approved")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, mode: "supabase", review: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid review request." }, { status: 400 });
  }
}
