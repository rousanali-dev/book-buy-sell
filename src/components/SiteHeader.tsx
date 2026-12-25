"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import {
  Globe,
  Heart,
  Layers,
  Lock,
  ShoppingBag,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { MoonleafCrest } from "@/components/MoonleafCrest";
import { playSoftChime } from "@/lib/audio";
import { UI_COPY } from "@/lib/i18n";

export function SiteHeader() {
  const pathname = usePathname();
  const {
    use3D,
    setUse3D,
    webglReady,
    reducedMotion,
    setReducedMotion,
    soundEnabled,
    setSoundEnabled,
    locale,
    setLocale,
    wishlist,
    cart,
    parent,
    banner,
  } = useApp();

  const t = UI_COPY[locale];
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const canRender3D = use3D && webglReady;

  const navLinks = [
    { href: "/shop", label: t.nav.shop },
    { href: "/library", label: t.nav.library },
    { href: "/child", label: t.nav.childMode },
    { href: "/parental-consent", label: t.nav.safety },
  ];

  const announcementText = locale === "fr" ? t.announcement : banner.announcement;

  return (
    <div className="sticky top-0 z-50">
      {banner.active && announcementText && pathname === "/" && (
        <div className="bg-[#2B2A6B] px-4 py-1.5 text-center text-xs font-bold text-[#FFF9EF]">
          <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-[#FFC857]" aria-hidden="true" />
          {announcementText}
        </div>
      )}
      <header className="border-b border-[#2B2A6B]/10 bg-[#FFF9EF]/92 backdrop-blur-md">
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-8"
        >
          <Link href="/" className="flex items-center gap-2.5 text-[#2B2A6B]">
            <MoonleafCrest className="h-9 w-9 shrink-0" />
            <div className="leading-tight">
              <span className="font-display block text-xl font-extrabold tracking-tight">
                Moonleaf
              </span>
              <span className="hidden text-[11px] font-bold tracking-wide text-[#2B2A6B]/65 sm:block">
                {t.brandSub}
              </span>
            </div>
          </Link>

          <div className="hidden items-center gap-6 text-sm font-bold text-[#2B2A6B]/85 md:flex">
            {navLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition hover:text-[#FF7A6B] ${
                    active ? "text-[#FF7A6B]" : ""
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* EN / FR Language Switcher */}
            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "fr" : "en")}
              aria-label={`Switch language (current: ${locale.toUpperCase()})`}
              title="Switch English / Français"
              className="clay-button-cream flex h-9 items-center gap-1 rounded-full px-2.5 text-xs font-extrabold"
            >
              <Globe className="h-3.5 w-3.5 text-[#FF7A6B]" aria-hidden="true" />
              <span>{locale === "en" ? "EN" : "FR"}</span>
            </button>

            {/* 3D / 2D Toggle */}
            <button
              type="button"
              onClick={() => setUse3D(!use3D)}
              disabled={!webglReady}
              aria-pressed={canRender3D}
              title={webglReady ? "Toggle 3D or 2D fallback mode" : "2D fallback active"}
              className="clay-button-cream flex h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-extrabold disabled:opacity-60 sm:px-3"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">{canRender3D ? t.nav.mode3D : t.nav.mode2D}</span>
            </button>

            {/* Reduced Motion */}
            <button
              type="button"
              onClick={() => setReducedMotion(!reducedMotion)}
              aria-pressed={reducedMotion}
              aria-label={reducedMotion ? "Enable animations" : "Reduce motion"}
              title={reducedMotion ? "Animations paused" : "Reduce motion"}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                reducedMotion
                  ? "border-[#2B2A6B] bg-[#2B2A6B] text-[#FFF9EF]"
                  : "border-[#2B2A6B]/15 bg-[#FFFDF8] text-[#2B2A6B] hover:border-[#2B2A6B]/30"
              }`}
            >
              <Wind className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Mute / Unmute */}
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playSoftChime(true, 587.33);
              }}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? "Mute gentle sounds" : "Enable gentle sounds"}
              title={soundEnabled ? "Sound on" : "Sound muted"}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                soundEnabled
                  ? "border-[#FFC857] bg-[#FFC857] text-[#1F1E4F]"
                  : "border-[#2B2A6B]/15 bg-[#FFFDF8] text-[#2B2A6B] hover:border-[#2B2A6B]/30"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlist.length} items)`}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#2B2A6B]/15 bg-[#FFFDF8] text-[#2B2A6B] transition hover:border-[#FF7A6B]"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              {wishlist.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF7A6B] px-1 text-[10px] font-extrabold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              aria-label={`Cart (${cartCount} items)`}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#2B2A6B]/15 bg-[#FFFDF8] text-[#2B2A6B] transition hover:border-[#FFC857]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FFC857] px-1 text-[10px] font-extrabold text-[#1F1E4F]">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Parent Account */}
            <Link
              href={parent ? "/account" : "/auth"}
              className="clay-button-indigo hidden h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold sm:flex"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              {parent ? t.nav.account : t.nav.parents}
            </Link>
          </div>
        </nav>

        {/* Compact mobile link strip */}
        <div className="flex items-center justify-center gap-4 border-t border-[#2B2A6B]/6 px-4 py-1.5 text-xs font-extrabold text-[#2B2A6B]/80 md:hidden">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-[#FF7A6B]">
              {link.label}
            </Link>
          ))}
          <Link href={parent ? "/account" : "/auth"} className="hover:text-[#FF7A6B]">
            {parent ? t.nav.account : t.nav.parents}
          </Link>
        </div>
      </header>
    </div>
  );
}
