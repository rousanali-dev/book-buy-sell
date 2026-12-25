import Link from "next/link";
import React from "react";
import { MoonleafCrest } from "@/components/MoonleafCrest";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#FFF9EF]/10 bg-[#212054] text-[#FFF9EF]">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <MoonleafCrest className="h-10 w-10" />
              <div>
                <p className="font-display text-2xl font-extrabold leading-none">Moonleaf</p>
                <p className="mt-1 text-xs font-bold text-[#FFF9EF]/65">
                  Illustrated Books &amp; Courses · Ages 4–12
                </p>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm font-semibold leading-relaxed text-[#FFF9EF]/75">
              Crafted for warm bedtime reading and calm independent discovery. No ads, no
              child tracking, and parent-verified checkout in USD ($).
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-extrabold text-[#FFC857]">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm font-semibold text-[#FFF9EF]/80">
              <li><Link href="/shop" className="hover:text-[#FFC857]">Shop Books &amp; Courses</Link></li>
              <li><Link href="/library" className="hover:text-[#FFC857]">My Library</Link></li>
              <li><Link href="/child" className="hover:text-[#FFC857]">Child Mode (PIN)</Link></li>
              <li><Link href="/admin" className="hover:text-[#FFC857]">Owner Admin</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-extrabold text-[#FFC857]">Parent Trust</h3>
            <ul className="mt-3 space-y-2 text-sm font-semibold text-[#FFF9EF]/80">
              <li><Link href="/parental-consent" className="hover:text-[#FFC857]">Parental Consent</Link></li>
              <li><Link href="/privacy" className="hover:text-[#FFC857]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#FFC857]">Terms of Service</Link></li>
              <li><Link href="/refund-policy" className="hover:text-[#FFC857]">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#FFF9EF]/12 pt-6 text-xs font-semibold text-[#FFF9EF]/60">
          <p>© 2026 Moonleaf Press. Made for families in the US, UK & France.</p>
          <p>Accessibility: Keyboard ready · Reduced motion · 2D fallback · Mute default</p>
        </div>
      </div>
    </footer>
  );
}
