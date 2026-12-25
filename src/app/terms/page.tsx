import { LegalPageShell } from "@/components/LegalPageShell";

export const metadata = {
  title: "Terms of Service — Moonleaf",
};

export default function TermsPage() {
  return (
    <LegalPageShell
      eyebrow="Clear Terms"
      title="Terms of Service"
      updated="December 2026"
      sections={[
        {
          heading: "1. Adult Purchases & Pricing",
          body: [
            "All prices are listed in US Dollars ($) for families across the US, UK, and France. Printed books carry 0% estimated tax here; digital courses include 8% estimated tax (VAT/sales tax may vary at final live checkout).",
            "Payments are processed exclusively by Razorpay with server-side signature verification and printable PDF invoices.",
          ],
        },
        {
          heading: "2. Private Family License",
          body: [
            "Digital books, video lessons, quizzes, and printable certificates are licensed for private non-commercial reading within your family household.",
          ],
        },
        {
          heading: "3. Enclosed Child Mode",
          body: [
            "Child Mode limits navigation to unlocked books and courses only, with zero external links, zero public chat, and a parent PIN required to exit.",
          ],
        },
      ]}
    />
  );
}
