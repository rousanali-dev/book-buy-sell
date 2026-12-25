"use client";

import Link from "next/link";
import React from "react";
import { ArrowLeft, Printer, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useApp } from "@/components/AppProvider";
import { MoonleafCrest } from "@/components/MoonleafCrest";
import { formatUsd } from "@/lib/pricing";

export function InvoiceClient({ orderId }: { orderId: string }) {
  const { orders } = useApp();
  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-5 py-20 text-center">
          <h1 className="font-display text-3xl font-extrabold">Invoice not found</h1>
          <Link
            href="/account"
            className="clay-button-gold mt-6 inline-block rounded-full px-6 py-2.5 text-sm font-extrabold"
          >
            Go to Parent Account
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <div className="print:hidden">
        <SiteHeader />
      </div>

      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#2B2A6B]/80 hover:text-[#FF7A6B]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Open My Library
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="clay-button-gold inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-extrabold"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Save PDF
          </button>
        </div>

        <article className="clay-card rounded-[2rem] bg-white p-8 sm:p-10 print:border-0 print:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#2B2A6B]/12 pb-6">
            <div className="flex items-center gap-3">
              <MoonleafCrest className="h-11 w-11" />
              <div>
                <h1 className="font-display text-2xl font-extrabold">Moonleaf Press</h1>
                <p className="text-xs font-bold text-[#2B2A6B]/65">
                  Invoice · Children&apos;s Books &amp; Courses
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-display text-lg font-extrabold">{order.invoiceNumber}</p>
              <p className="text-xs font-bold text-[#2B2A6B]/65">
                {new Date(order.createdAt).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <span className="mt-1 inline-block rounded-full bg-[#DCFCE7] px-3 py-0.5 text-[11px] font-extrabold text-[#166534]">
                PAID (
                {order.mode === "stripe_live"
                  ? "Stripe"
                  : order.mode === "razorpay_live"
                    ? "Razorpay"
                    : `${order.paymentProvider === "stripe" ? "Stripe" : "Razorpay"} Sandbox Preview`}
                )
              </span>
            </div>
          </div>

          <div className="mt-6 grid gap-4 text-sm font-semibold sm:grid-cols-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#2B2A6B]/55">
                Billed To (Parent)
              </p>
              <p className="mt-1 font-extrabold text-[#2B2A6B]">{order.parentName}</p>
              <p className="text-[#2B2A6B]/75">{order.parentEmail}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#2B2A6B]/55">
                Payment Reference
              </p>
              <p className="mt-1 text-xs font-bold text-[#2B2A6B]/80">
                Order: {order.razorpayOrderId}
              </p>
              <p className="text-xs font-bold text-[#2B2A6B]/80">
                Payment: {order.razorpayPaymentId}
              </p>
            </div>
          </div>

          <table className="mt-8 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#2B2A6B]/12 text-xs font-extrabold uppercase text-[#2B2A6B]/60">
                <th className="py-2">Item</th>
                <th className="py-2">Type</th>
                <th className="py-2 text-center">Qty</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B2A6B]/8 font-bold">
              {order.items.map((item) => (
                <tr key={item.productId}>
                  <td className="py-3">{item.title}</td>
                  <td className="py-3 text-xs capitalize text-[#2B2A6B]/70">{item.type}</td>
                  <td className="py-3 text-center">{item.quantity}</td>
                  <td className="py-3 text-right">
                    {formatUsd(item.unitPriceUsd * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <dl className="mt-6 ml-auto max-w-xs space-y-2 border-t border-[#2B2A6B]/12 pt-4 text-sm font-bold">
            <div className="flex justify-between">
              <dt className="text-[#2B2A6B]/70">Subtotal</dt>
              <dd>{formatUsd(order.subtotalUsd)}</dd>
            </div>
            {order.discountUsd > 0 && (
              <div className="flex justify-between text-[#166534]">
                <dt>Discount ({order.couponCode})</dt>
                <dd>- {formatUsd(order.discountUsd)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#2B2A6B]/70">Estimated tax (Courses 8%, Books 0%)</dt>
              <dd>{formatUsd(order.taxUsd)}</dd>
            </div>
            <div className="flex justify-between border-t border-[#2B2A6B]/15 pt-2 text-lg font-extrabold">
              <dt>Total Paid</dt>
              <dd>{formatUsd(order.totalUsd)}</dd>
            </div>
          </dl>

          <p className="mt-8 flex items-center gap-1.5 border-t border-[#2B2A6B]/10 pt-4 text-xs font-bold text-[#2B2A6B]/60">
            <ShieldCheck className="h-4 w-4 text-[#FF7A6B]" aria-hidden="true" />
            Digital items are unlocked immediately inside your family&apos;s My Library &amp; Child Mode.
          </p>
        </article>
      </main>

      <div className="print:hidden">
        <SiteFooter />
      </div>
    </div>
  );
}
