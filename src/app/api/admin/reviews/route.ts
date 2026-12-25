import { NextResponse } from "next/server";
import { requireOwnerAdmin } from "@/lib/auth/admin-guard";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH(request: Request) {
  const guard = await requireOwnerAdmin();
  if (!guard.allowed) {
    return NextResponse.json(
      { error: "Owner admin access with verified 2FA (AAL2) is required.", reason: guard.reason },
      { status: guard.reason === "unauthenticated" ? 401 : 403 },
    );
  }

  try {
    const body = (await request.json()) as { id?: string; action?: "approve" | "reject" | "delete" };
    if (!body.id || !body.action || !["approve", "reject", "delete"].includes(body.action)) {
      return NextResponse.json({ error: "Invalid review moderation payload" }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase unavailable" }, { status: 503 });
    }

    if (body.action === "delete") {
      const { error } = await supabase.from("reviews").delete().eq("id", body.id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ ok: true, id: body.id, action: "deleted" });
    }

    const approved = body.action === "approve";
    const { error } = await supabase.from("reviews").update({ approved }).eq("id", body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, id: body.id, approved });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
