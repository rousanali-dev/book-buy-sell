"use client";

import Link from "next/link";
import React from "react";
import { MoonleafCrest } from "@/components/MoonleafCrest";
import { useApp } from "@/components/AppProvider";
import { UI_COPY } from "@/lib/i18n";

export function SiteFooter() {
  const { locale } = useApp();
  const t = UI_COPY[locale];

  return (
    <footer className="border-t border-[#FFF9EF]/10 bg-[#212054] text-[#FFF9EF]">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <MoonleafCrest className="h-10 w-10" />
              <div>
                <p className="font-display text-2xl font-extrabold leading-none">Moonleaf</p>
                <p className="mt-1 text-xs font-bold text-[#FFF9EF]/65">{t.brandSub}</p>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm font-semibold leading-relaxed text-[#FFF9EF]/75">
              {t.footer.tagline}
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-extrabold text-[#FFC857]">
              {t.footer.explore}
            </h3>
            <ul className="mt-3 space-y-2 text-sm font-semibold text-[#FFF9EF]/80">
              <li><Link href="/shop" className="hover:text-[#FFC857]">{t.nav.shop}</Link></li>
              <li><Link href="/library" className="hover:text-[#FFC857]">{t.nav.library}</Link></li>
              <li><Link href="/child" className="hover:text-[#FFC857]">{t.nav.childMode}</Link></li>
              <li><Link href="/admin" className="hover:text-[#FFC857]">Owner Admin</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-extrabold text-[#FFC857]">
              {t.footer.parentTrust}
            </h3>
            <ul className="mt-3 space-y-2 text-sm font-semibold text-[#FFF9EF]/80">
              <li><Link href="/parental-consent" className="hover:text-[#FFC857]">Parental Consent</Link></li>
              <li><Link href="/privacy" className="hover:text-[#FFC857]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#FFC857]">Terms of Service</Link></li>
              <li><Link href="/refund-policy" className="hover:text-[#FFC857]">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#FFF9EF]/12 pt-6 text-xs font-semibold text-[#FFF9EF]/60">
          <p>{t.footer.copyright}</p>
          <p>{t.footer.a11y}</p>
        </div>
      </div>
    </footer>
  );
}
