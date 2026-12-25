"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { FileText, KeyRound, Lock, LogOut, ShieldCheck, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useApp } from "@/components/AppProvider";
import { formatUsd } from "@/lib/pricing";
import { INNER_COPY } from "@/lib/i18n-inner";

export default function AccountPage() {
  const router = useRouter();
  const {
    locale,
    parent,
    signOutParent,
    updateParentPin,
    updateChildNickname,
    enterChildMode,
    orders,
    unlockedProductIds,
    showToast,
  } = useApp();

  const ti = INNER_COPY[locale].account;
  const [pinInput, setPinInput] = useState(parent?.parentPin ?? "2468");
  const [nickname, setNickname] = useState(parent?.childNickname ?? "Little Reader");

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pinInput)) {
      showToast("PIN must be exactly 4 digits.");
      return;
    }
    updateParentPin(pinInput);
    updateChildNickname(nickname);
    showToast("Child Mode settings saved!");
  };

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
              {ti.title}
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#2B2A6B]/75">
              {parent ? `Signed in as ${parent.email}` : "Guest preview session — sign in to save permanently"}
            </p>
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                enterChildMode();
                router.push("/child");
              }}
              className="clay-button-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {ti.launchChild}
            </button>
            {parent ? (
              <button
                type="button"
                onClick={signOutParent}
                className="clay-button-cream inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-extrabold"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {ti.signOut}
              </button>
            ) : (
              <Link
                href="/auth"
                className="clay-button-indigo inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-extrabold"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                {ti.signIn}
              </Link>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Child Mode PIN & Consent Controls */}
          <form onSubmit={handleSaveSettings} className="clay-card rounded-[2rem] p-7 lg:col-span-5">
            <h2 className="font-display flex items-center gap-2 text-2xl font-extrabold">
              <KeyRound className="h-5 w-5 text-[#FF7A6B]" aria-hidden="true" />
              {ti.childControls}
            </h2>
            <p className="mt-2 text-xs font-bold leading-relaxed text-[#2B2A6B]/70">
              Children see only the {unlockedProductIds.length} unlocked items inside My Library.
              This 4-digit PIN is required to leave Child Mode.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-extrabold">Child Nickname (Certificates)</label>
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold">
                  Parent Exit PIN (Default: 2468)
                </label>
                <input
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-base font-extrabold tracking-[0.4em]"
                />
              </div>
              <button type="submit" className="clay-button-indigo w-full rounded-full py-2.5 text-sm font-extrabold">
                {ti.saveSettings}
              </button>
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-2xl bg-[#EDF7FF] p-3.5 text-xs font-bold text-[#2B2A6B]/85">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2B2A6B]" aria-hidden="true" />
              <span>
                Consent verified:{" "}
                {parent?.consentAcceptedAt
                  ? new Date(parent.consentAcceptedAt).toLocaleDateString("en-US")
                  : "Confirm during sign-up or checkout"}
              </span>
            </div>
          </form>

          {/* Order History & Invoices */}
          <div className="clay-card rounded-[2rem] p-7 lg:col-span-7">
            <h2 className="font-display text-2xl font-extrabold">{ti.ordersTitle}</h2>
            <div className="mt-5 space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2B2A6B]/10 bg-[#FFFDF8] p-4"
                >
                  <div>
                    <p className="font-display text-lg font-extrabold">{order.invoiceNumber}</p>
                    <p className="text-xs font-bold text-[#2B2A6B]/65">
                      {order.items.map((i) => i.title).join(", ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-display text-lg font-extrabold">
                      {formatUsd(order.totalUsd)}
                    </span>
                    <Link
                      href={`/invoices/${order.id}`}
                      className="clay-button-cream inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-extrabold"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      {ti.invoice}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
