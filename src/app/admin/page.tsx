import Link from "next/link";
import { Lock } from "lucide-react";
import { requireOwnerAdmin } from "@/lib/auth/admin-guard";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const guard = await requireOwnerAdmin();

  if (guard.allowed) {
    return <AdminDashboardClient mode="verified_live" adminEmail={guard.email} />;
  }

  // When Supabase isn't configured yet, allow owner to preview the studio layout
  if (guard.reason === "supabase_not_configured") {
    return <AdminDashboardClient mode="local_preview" />;
  }

  // Strictly block unauthorized access in production (NO admin sign-up!)
  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <SiteHeader />
      <main className="mx-auto max-w-lg px-5 py-24 text-center">
        <div className="clay-card rounded-[2.2rem] p-9">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2B2A6B] text-[#FFC857]">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display mt-5 text-3xl font-extrabold">Owner Access Required</h1>
          <p className="mt-3 text-sm font-semibold leading-relaxed text-[#2B2A6B]/80">
            This studio is locked to a single owner account with two-step verification (2FA).
            There is no public admin sign-up.
          </p>
          <p className="mt-3 rounded-2xl bg-[#FFF0EC] px-4 py-2 text-xs font-extrabold text-[#991B1B]">
            Server check: {guard.reason}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/auth" className="clay-button-gold rounded-full px-5 py-2.5 text-sm font-extrabold">
              Sign In
            </Link>
            <Link href="/" className="clay-button-cream rounded-full px-5 py-2.5 text-sm font-extrabold">
              Back Home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
