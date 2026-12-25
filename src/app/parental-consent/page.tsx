import { LegalPageShell } from "@/components/LegalPageShell";

export const metadata = {
  title: "Verified Parental Consent — Moonleaf",
};

export default function ParentalConsentPage() {
  return (
    <LegalPageShell
      eyebrow="Child Safety Standard"
      title="Verified Parental Consent"
      updated="December 2026"
      sections={[
        {
          heading: "1. Why We Require Consent",
          body: [
            "Designed for children ages 4 to 12 and aligned with COPPA (US), the UK Children's Code / UK GDPR (UK), and GDPR-K / CNIL guidelines (France & EU), Moonleaf keeps parents in full control before any learning profile is used.",
          ],
        },
        {
          heading: "2. What Parents Control",
          body: [
            "Verified parent email sign-up and explicit consent timestamp recorded on your profile.",
            "Optional 4-digit Parent PIN locking Child Mode so children stay inside unlocked stories and courses only.",
            "Full toggles for 3D vs 2D mode, reduced motion, and sound effects (muted by default).",
          ],
        },
        {
          heading: "3. What We Never Collect from Children",
          body: [
            "No child email addresses, no phone numbers, no photos, no location tracking, no public comments, and no private messaging.",
          ],
        },
      ]}
    />
  );
}
