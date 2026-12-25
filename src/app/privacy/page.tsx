import { LegalPageShell } from "@/components/LegalPageShell";

export const metadata = {
  title: "Privacy Policy — Moonleaf",
};

export default function PrivacyPage() {
  return (
    <LegalPageShell
      eyebrow="Parent-First Privacy"
      title="Privacy Policy"
      updated="December 2026"
      sections={[
        {
          heading: "1. Who Holds the Account",
          body: [
            "Moonleaf accounts are strictly for parents and legal guardians. Children never create accounts, enter emails, or make purchases.",
            "We ask only for a parent name, parent email, and an optional child nickname (such as 'Aanya' or 'Little Reader') to personalize printed certificates.",
          ],
        },
        {
          heading: "2. Zero Ads & Zero Child Tracking",
          body: [
            "We never run advertising networks, behavioral tracking pixels, social media SDKs, or cross-site analytics anywhere inside Moonleaf or Child Mode.",
            "Reading progress, completed lessons, quiz scores, and earned badges remain strictly inside the parent's private family account.",
          ],
        },
        {
          heading: "3. Data Storage, Export & Deletion",
          body: [
            "When Supabase is configured, data is protected with Postgres Row-Level Security (RLS) so each family can access only its own records.",
            "Aligned with COPPA (US), UK GDPR / Children's Code (UK), and GDPR (France/EU), parents may request a complete export or permanent deletion of their family account and learning history at any time.",
          ],
        },
      ]}
    />
  );
}
