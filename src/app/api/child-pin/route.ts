import { NextResponse } from "next/server";
import { hashParentPin, verifyParentPin } from "@/lib/auth/pin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * POST /api/child-pin
 *   { action: "set", pin: "1234" } -> hashes PIN with scrypt and stores profiles.child_pin_hash
 *   { action: "verify", pin: "1234", hash?: "<salt>:<hex>" } -> constant-time check
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: "set" | "verify";
      pin?: string;
      storedHash?: string;
    };

    if (!body.pin || !/^\d{4}$/.test(body.pin)) {
      return NextResponse.json({ ok: false, error: "PIN must be exactly 4 digits." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();

    if (body.action === "set") {
      const hashed = hashParentPin(body.pin);

      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          return NextResponse.json({ ok: false, error: "Sign in required to update PIN." }, { status: 401 });
        }
        const { error } = await supabase
          .from("profiles")
          .update({ child_pin_hash: hashed, updated_at: new Date().toISOString() })
          .eq("id", user.id);
        if (error) {
          return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
        }
        return NextResponse.json({ ok: true, mode: "supabase" });
      }

      // Preview mode (Supabase not configured): return hashed value only, never echo plaintext
      return NextResponse.json({ ok: true, mode: "preview", hashed });
    }

    if (body.action === "verify") {
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
        }
        const { data: profile } = await supabase
          .from("profiles")
          .select("child_pin_hash")
          .eq("id", user.id)
          .maybeSingle();
        if (!profile?.child_pin_hash) {
          return NextResponse.json({ ok: false, verified: false, error: "No PIN configured." }, { status: 404 });
        }
        const verified = verifyParentPin(body.pin, profile.child_pin_hash);
        return NextResponse.json({ ok: true, verified, mode: "supabase" }, { status: verified ? 200 : 403 });
      }

      if (!body.storedHash) {
        return NextResponse.json({ ok: false, verified: false, error: "Missing stored hash." }, { status: 400 });
      }
      const verified = verifyParentPin(body.pin, body.storedHash);
      return NextResponse.json({ ok: true, verified, mode: "preview" }, { status: verified ? 200 : 403 });
    }

    return NextResponse.json({ ok: false, error: "Invalid action." }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid PIN request." }, { status: 400 });
  }
}
