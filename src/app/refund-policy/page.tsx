import { LegalPageShell } from "@/components/LegalPageShell";

export const metadata = {
  title: "Refund Policy — Moonleaf",
};

export default function RefundPolicyPage() {
  return (
    <LegalPageShell
      eyebrow="Fair & Simple"
      title="Refund & Cancellation Policy"
      updated="December 2026"
      sections={[
        {
          heading: "1. Print Books",
          body: [
            "Physical book orders can be cancelled before dispatch for a 100% refund back to the original Razorpay payment method.",
            "If a print edition arrives damaged, we ship a free replacement within 5–7 business days across the US, UK, and France.",
          ],
        },
        {
          heading: "2. Digital Books & Courses",
          body: [
            "Digital courses and interactive editions include a calm 7-day satisfaction refund if fewer than 20% of lessons have been opened.",
            "Approved refunds are initiated within 48 hours and typically reflect within 5–7 banking days via Razorpay.",
          ],
        },
      ]}
    />
  );
}
