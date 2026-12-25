"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useApp } from "@/components/AppProvider";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function AuthPage() {
  const router = useRouter();
  const { signInParent, showToast } = useApp();
  const supabaseReady = isSupabaseConfigured();

  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [childNickname, setChildNickname] = useState("Little Reader");
  const [parentPin, setParentPin] = useState("2468");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "signup" && !consent) {
      showToast("Verified parental consent is required before creating an account.");
      return;
    }
    if (!/^\d{4}$/.test(parentPin)) {
      showToast("Choose a 4-digit Parent PIN for Child Mode.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (supabase && supabaseReady) {
        if (mode === "signup") {
          const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { full_name: fullName, role: "parent" },
            },
          });
          if (error) throw error;
        } else {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) throw error;
        }
      }

      signInParent({
        fullName: fullName.trim() || "Parent",
        email: email.trim(),
        childNickname: childNickname.trim() || "Little Reader",
        consentAcceptedAt: new Date().toISOString(),
        parentPin,
        mode: supabaseReady ? "supabase" : "local_preview",
      });
      router.push("/account");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unable to authenticate");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <SiteHeader />
      <main className="mx-auto flex max-w-lg flex-col px-5 py-14 sm:px-8">
        <div className="clay-card rounded-[2.2rem] p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2B2A6B] text-[#FFC857]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-extrabold">
            {mode === "signup" ? "Create Parent Account" : "Parent Sign In"}
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#2B2A6B]/72">
            Only parents &amp; guardians hold accounts. There is no public admin sign-up.
          </p>

          <div className="mt-5 inline-flex rounded-full bg-[#F4EBDD] p-1">
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`rounded-full px-4 py-1.5 text-xs font-extrabold ${
                mode === "signup" ? "bg-[#2B2A6B] text-[#FFF9EF]" : "text-[#2B2A6B]"
              }`}
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => setMode("signin")}
              className={`rounded-full px-4 py-1.5 text-xs font-extrabold ${
                mode === "signin" ? "bg-[#2B2A6B] text-[#FFF9EF]" : "text-[#2B2A6B]"
              }`}
            >
              Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
            {mode === "signup" && (
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Parent full name"
                className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
              />
            )}
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Parent email address"
              className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
            />
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 8 characters)"
              minLength={6}
              className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
            />

            {mode === "signup" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-extrabold text-[#2B2A6B]/70">
                      Child Nickname (for badges)
                    </label>
                    <input
                      value={childNickname}
                      onChange={(e) => setChildNickname(e.target.value)}
                      className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-3 py-2 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-extrabold text-[#2B2A6B]/70">
                      4-Digit Exit PIN
                    </label>
                    <input
                      maxLength={4}
                      value={parentPin}
                      onChange={(e) => setParentPin(e.target.value.replace(/\D/g, ""))}
                      className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-3 py-2 text-sm font-extrabold tracking-widest"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 pt-1 text-xs font-bold leading-snug text-[#2B2A6B]/82">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#2B2A6B]"
                  />
                  <span>
                    I verify I am a parent/guardian and consent to the{" "}
                    <Link href="/parental-consent" className="underline">
                      Parental Consent Policy
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="clay-button-gold mt-2 w-full rounded-full py-3 text-sm font-extrabold disabled:opacity-60"
            >
              {submitting
                ? "Please wait..."
                : mode === "signup"
                  ? "Create Verified Parent Account"
                  : "Sign In as Parent"}
            </button>
          </form>

          <p className="mt-5 flex items-center gap-1.5 rounded-2xl bg-[#EDF7FF] p-3 text-[11px] font-bold text-[#2B2A6B]/80">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#2B2A6B]" aria-hidden="true" />
            {supabaseReady
              ? "Connected to Supabase Auth."
              : "Preview mode: Supabase env vars not configured yet. Sign in creates a local browser parent session."}
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
