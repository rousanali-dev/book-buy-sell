import Link from "next/link";
import React from "react";
import { ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export function LegalPageShell({
  eyebrow,
  title,
  updated,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  sections: Array<{ heading: string; body: string[] }>;
}) {
  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <div className="clay-card rounded-[2.2rem] p-8 sm:p-12">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FF7A6B]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {eyebrow}
          </span>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">{title}</h1>
          <p className="mt-2 text-xs font-bold text-[#2B2A6B]/60">Last updated: {updated}</p>

          <div className="mt-8 space-y-7">
            {sections.map((section) => (
              <section key={section.heading} className="border-t border-[#2B2A6B]/10 pt-6">
                <h2 className="font-display text-2xl font-extrabold text-[#2B2A6B]">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-2.5 text-sm font-semibold leading-relaxed text-[#2B2A6B]/84 sm:text-base">
                  {section.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3 border-t border-[#2B2A6B]/10 pt-6">
            <Link href="/shop" className="clay-button-gold rounded-full px-5 py-2.5 text-sm font-extrabold">
              Browse Books &amp; Courses
            </Link>
            <Link href="/" className="clay-button-cream rounded-full px-5 py-2.5 text-sm font-extrabold">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
