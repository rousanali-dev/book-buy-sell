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

export const PRODUCTS_FR: Record<
  string,
  { title: string; subject: string; language: string; summary: string }
> = {
  "lantern-keeper": {
    title: "La Petite Gardienne de Lanterne",
    subject: "Soir & Bienveillance",
    language: "Anglais & Français",
    summary:
      "Lorsque les nuages cachent les étoiles, la petite Tara porte sa lanterne dorée le long de la colline pour guider les lucioles.",
  },
  "whispering-river": {
    title: "Riya et la Rivière qui Murmure",
    subject: "Nature & Mystère",
    language: "Anglais",
    summary:
      "À bord de son bateau en papier corail, Riya suit des loutres espiègles entre les nénuphars pour découvrir pourquoi le ruisseau chante.",
  },
  "clockwork-atlas": {
    title: "Atlas Mécanique du Monde",
    subject: "Histoire & Cartes",
    language: "Anglais & Français",
    summary:
      "Tournez la boussole en laiton de l'observatoire de Greenwich aux ballons parisiens et aux cartes atlantiques pleines d'énigmes.",
  },
  "origami-rocket": {
    title: "Le Club de la Fusée en Origami",
    subject: "Espace & Bricolage",
    language: "Anglais",
    summary:
      "Milo le chat astronaute et trois constructeurs transforment des pliages en papier en surprises sur la gravité et l'entraide.",
  },
  "phonics-storytelling": {
    title: "Aventure Lecture & Contes",
    subject: "Lecture & Expression",
    language: "Anglais & Français",
    summary:
      "Jeux de sons ludiques, marionnettes et histoires apaisantes pour aider les jeunes lecteurs à prendre confiance.",
  },
  "space-explorers": {
    title: "Laboratoire des Explorateurs de l'Espace",
    subject: "Espace & Sciences",
    language: "Anglais",
    summary:
      "Explorez les constellations aux États-Unis, au Royaume-Uni et en France, fabriquez un spectroscope et gagnez votre badge.",
  },
  "origami-math": {
    title: "Maths par l'Origami & les Casse-têtes",
    subject: "Géométrie & Logique",
    language: "Anglais & Français",
    summary:
      "Découvrez fractions, angles et symétrie simplement en pliant des grues, étoiles modulaires et boîtes géométriques.",
  },
};

export const REVIEWS_FR: Record<string, { childAge: string; quote: string }> = {
  "rev-1": {
    childAge: "Maman de Maya (6 ans)",
    quote:
      "On retrouve enfin le plaisir d'un vrai album illustré plutôt qu'une appli bruyante. Le Mode Enfant avec mon PIN me rassure totalement.",
  },
  "rev-2": {
    childAge: "Papa de Léo (9 ans)",
    quote:
      "Léo a terminé le Laboratoire de l'Espace en deux week-ends calmes et a affiché fièrement son badge. Zéro pub, zéro distraction.",
  },
  "rev-3": {
    childAge: "Maman de Chloé (11 ans)",
    quote:
      "L'Atlas Mécanique a lancé toute une discussion en famille sur Greenwich et les vents de l'Atlantique. Un vrai coup de cœur.",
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

export function getProductText(
  locale: Locale,
  id: string,
  fallback: { title: string; subject: string; language: string; summary: string },
) {
  if (locale === "fr" && PRODUCTS_FR[id]) {
    return PRODUCTS_FR[id];
  }
  return fallback;
}
