import type { Locale } from "@/lib/i18n";

export const AGE_GROUPS_FR: Record<
  string,
  { label: string; description: string; highlights: string[] }
> = {
  "ages-4-6": {
    label: "Petits Rêveurs",
    description:
      "Contes du soir à lire à voix haute, jeux de sons et albums tactiles pensés pour des rituels tout doux.",
    highlights: ["Typographie grande et lisible", "Repères audio de lecture", "Leçons calmes de 5 min"],
  },
  "ages-7-9": {
    label: "Explorateurs Curieux",
    description:
      "Aventures illustrées, sciences créatives et petits quiz qui récompensent la vraie curiosité.",
    highlights: ["Mystères & cartes illustrées", "Origamis à imprimer", "Badges d'explorateur"],
  },
  "ages-10-12": {
    label: "Jeunes Bâtisseurs",
    description:
      "Atlas historiques, ateliers d'écriture et défis STEM sans aucune distraction bruyante.",
    highlights: ["Défis par projet", "Certificats imprimables", "Mode Enfant autonome"],
  },
};

export const SAFETY_CARDS_FR = [
  {
    title: "Mode Enfant + PIN Parent",
    desc: "Seules les histoires et leçons débloquées apparaissent. Votre PIN à 4 chiffres est requis pour quitter.",
  },
  {
    title: "Zéro pub ni pistage",
    desc: "Aucune bannière, aucun traceur comportemental, aucune lecture automatique ni achat surprise.",
  },
  {
    title: "Pas de chat ni liens externes",
    desc: "Un jardin de lecture entièrement fermé, sans inconnus ni liens sortants en Mode Enfant.",
  },
  {
    title: "Achats réservés aux parents",
    desc: "Consentement parental vérifié requis. Paiements sécurisés via Stripe & Razorpay avec factures PDF.",
  },
];

export const FAQS_FR: Record<string, { question: string; answer: string }> = {
  "faq-1": {
    question: "Qui crée le compte et effectue les paiements ?",
    answer:
      "Seuls les parents ou tuteurs légaux créent un compte, confirment leur consentement et achètent des livres ou des cours. Les paiements passent par Stripe ou Razorpay avec facture PDF.",
  },
  "faq-2": {
    question: "Comment le Mode Enfant protège-t-il mon enfant ?",
    answer:
      "En Mode Enfant, votre enfant ne voit que les contenus débloqués dans Ma Bibliothèque. Aucune publicité, aucun pistage, aucun chat public, et votre PIN parent est obligatoire pour sortir.",
  },
  "faq-3": {
    question: "Les livres sont-ils imprimés, numériques, ou les deux ?",
    answer:
      "Les titres existent en édition cartonnée et en version numérique interactive. La livraison suivie aux États-Unis, au Royaume-Uni et en France est configurée au paiement.",
  },
  "faq-4": {
    question: "Quelles langues sont disponibles ?",
    answer:
      "De nombreux albums incluent des éditions bilingues anglais et français (EN / FR) pour les familles aux États-Unis, au Royaume-Uni et en France.",
  },
  "faq-5": {
    question: "Que faire si un appareil ancien ne gère pas la 3D ?",
    answer:
      "Moonleaf bascule automatiquement vers nos illustrations 2D en argile mate. Les parents peuvent aussi basculer entre 3D/2D, mouvement réduit et son coupé à tout moment.",
  },
  "faq-6": {
    question: "Quelle est votre politique de remboursement et de confidentialité ?",
    answer:
      "Nous respectons les principes COPPA (US), UK GDPR / Children's Code et RGPD-K / CNIL (France & UE), avec remboursement sous 7 jours pour les contenus numériques peu consultés.",
  },
};

export function getSafetyLabel(locale: Locale, idx: number, fallbackTitle: string, fallbackDesc: string) {
  if (locale === "fr" && SAFETY_CARDS_FR[idx]) {
    return SAFETY_CARDS_FR[idx];
  }
  return { title: fallbackTitle, desc: fallbackDesc };
}
