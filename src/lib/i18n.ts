export type Locale = "en" | "fr";

export interface UiCopy {
  brandSub: string;
  announcement: string;
  nav: {
    shop: string;
    library: string;
    childMode: string;
    safety: string;
    parents: string;
    account: string;
    mode3D: string;
    mode2D: string;
  };
  hero: {
    title: string;
    subtitle: string;
    exploreShop: string;
    flyToCourse: string;
    hint: string;
    courseEyebrow: string;
    courseTitle: string;
    courseBody: string;
    browseCourses: string;
    backToBooks: string;
    bookIsland: string;
    courseIsland: string;
  };
  trustStrip: [string, string, string, string];
  shelf: {
    title: string;
    subtitle: string;
    selectHint: string;
    spread: string;
    close: string;
  };
  sections: {
    agesTitle: string;
    agesSubtitle: string;
    bestsellersTitle: string;
    bestsellersSubtitle: string;
    viewFullShop: string;
    peekInside: string;
    fromCourseIsland: string;
    coursesTitle: string;
    coursesBody: string;
    viewSyllabus: string;
    reviewsTitle: string;
    safetyEyebrow: string;
    safetyTitle: string;
    safetyBody: string;
    readConsent: string;
    tryChildMode: string;
    faqTitle: string;
  };
  shop: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    all: string;
    books: string;
    courses: string;
    allAges: string;
    clearFilters: string;
    showing: string;
    items: string;
    preview: string;
    add: string;
  };
  cart: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    visitShop: string;
    couponLabel: string;
    apply: string;
    summaryTitle: string;
    subtotal: string;
    tax: string;
    total: string;
    paymentMethod: string;
    stripeLabel: string;
    stripeHint: string;
    razorpayLabel: string;
    razorpayHint: string;
    billingHeading: string;
    payWithStripe: string;
    payWithRazorpay: string;
    verifying: string;
    serverVerified: string;
  };
  footer: {
    tagline: string;
    explore: string;
    parentTrust: string;
    copyright: string;
    a11y: string;
  };
}

export const UI_COPY: Record<Locale, UiCopy> = {
  en: {
    brandSub: "Ages 4–12 · Parent-Safe",
    announcement: "Holiday Reading Gift: Use code STORY10 for 10% off your family order.",
    nav: {
      shop: "Shop",
      library: "My Library",
      childMode: "Child Mode",
      safety: "Safety",
      parents: "Parents",
      account: "Account",
      mode3D: "3D On",
      mode2D: "2D Mode",
    },
    hero: {
      title: "Where little readers grow big imaginations.",
      subtitle:
        "Tactile illustrated books and calm video courses for ages 4–12. Designed like a living storybook—created for curious kids, purchased safely by parents.",
      exploreShop: "Explore Shop",
      flyToCourse: "Fly to Course Island",
      hint: "Move cursor to greet Ollie · Click a floating book · Scroll to fly",
      courseEyebrow: "Course Island",
      courseTitle: "Curious lessons, tiny quizzes & proud badges.",
      courseBody:
        "Step into our floating observatory classroom for story-led phonics, backyard astronomy, and origami geometry—paced calmly with printable certificates for parents to frame.",
      browseCourses: "Browse Courses",
      backToBooks: "Back to Book Island",
      bookIsland: "Book Island",
      courseIsland: "Course Island",
    },
    trustStrip: [
      "Zero ads or child tracking",
      "Parent-only accounts & PIN exit",
      "COPPA / UK GDPR / GDPR-K ready",
      "Stripe & Razorpay · PDF invoices",
    ],
    shelf: {
      title: "Tilt, open & turn real storybook pages",
      subtitle:
        "Hover over any clay hardcover to tilt it toward you. Click to open its hinged cover and flip through illustrated sample spreads.",
      selectHint: "Select a title above or click a 3D book to open",
      spread: "Spread",
      close: "Close",
    },
    sections: {
      agesTitle: "Curated for every stage from 4 to 12",
      agesSubtitle:
        "Reading levels, lesson length, and typography grow naturally alongside your child.",
      bestsellersTitle: "Bestselling Storybooks",
      bestsellersSubtitle:
        "Handcrafted matte-clay illustrations paired with warm, memorable storytelling.",
      viewFullShop: "View full shop",
      peekInside: "Peek inside",
      fromCourseIsland: "From Course Island",
      coursesTitle: "Joyful video courses that turn screen time into maker time",
      coursesBody:
        "Short animated episodes, gentle quizzes, hands-on paper projects, collectible badges, and printable certificates.",
      viewSyllabus: "View syllabus",
      reviewsTitle: "Loved by thoughtful parents in the US, UK & France",
      safetyEyebrow: "Our Safety Promise",
      safetyTitle: "Built like a quiet children’s library, never an ad machine.",
      safetyBody:
        "Children deserve calm, beautiful spaces online. Every decision in Moonleaf puts parent control and child privacy first.",
      readConsent: "Read Parental Consent Policy",
      tryChildMode: "Try Child Mode",
      faqTitle: "Questions parents ask",
    },
    shop: {
      title: "Storybook Shop",
      subtitle:
        "Browse illustrated books and calm video courses for ages 4–12. All prices in USD ($), purchased safely by parents.",
      searchPlaceholder: "Search stories, courses, authors...",
      all: "All",
      books: "Books",
      courses: "Courses",
      allAges: "All Ages",
      clearFilters: "Clear filters",
      showing: "Showing",
      items: "items",
      preview: "Preview",
      add: "Add",
    },
    cart: {
      title: "Parent Cart & Checkout",
      subtitle: "Verified adult checkout in USD ($) · Instant PDF invoice",
      emptyTitle: "Your cart is empty",
      emptyBody: "Explore illustrated books and bite-sized courses for ages 4–12.",
      visitShop: "Visit Shop",
      couponLabel: "Coupon Code",
      apply: "Apply",
      summaryTitle: "Order Summary",
      subtotal: "Subtotal",
      tax: "Estimated tax (8% on courses)",
      total: "Total Payable",
      paymentMethod: "Payment Method",
      stripeLabel: "Stripe (US / UK / France)",
      stripeHint: "Cards, Apple Pay & Google Pay",
      razorpayLabel: "Razorpay (USD)",
      razorpayHint: "International cards & wallets",
      billingHeading: "Parent Billing Details",
      payWithStripe: "with Stripe",
      payWithRazorpay: "with Razorpay",
      verifying: "Verifying Order...",
      serverVerified: "Server-verified totals · Sandbox preview if keys unset",
    },
    footer: {
      tagline:
        "Crafted for warm bedtime reading and calm independent discovery. No ads, no child tracking, and parent-verified checkout in USD ($).",
      explore: "Explore",
      parentTrust: "Parent Trust",
      copyright: "© 2026 Moonleaf Press. Made for families in the US, UK & France.",
      a11y: "Accessibility: Keyboard ready · Reduced motion · 2D fallback · Mute default",
    },
  },
  fr: {
    brandSub: "4–12 ans · Espace Parents",
    announcement:
      "Cadeau lecture : utilisez le code STORY10 pour -10 % sur votre commande familiale.",
    nav: {
      shop: "Boutique",
      library: "Ma Bibliothèque",
      childMode: "Mode Enfant",
      safety: "Sécurité",
      parents: "Parents",
      account: "Compte",
      mode3D: "3D Active",
      mode2D: "Mode 2D",
    },
    hero: {
      title: "Là où les petits lecteurs font grandir leur imagination.",
      subtitle:
        "Des livres illustrés en argile mate et des cours vidéo apaisants pour les 4–12 ans. Conçus comme un conte animé—achetés en toute sécurité par les parents.",
      exploreShop: "Explorer la boutique",
      flyToCourse: "Voler vers l'Île des Cours",
      hint: "Bougez la souris pour saluer Ollie · Cliquez sur un livre · Défilez pour voler",
      courseEyebrow: "Île des Cours",
      courseTitle: "Leçons curieuses, petits quiz & badges à collectionner.",
      courseBody:
        "Entrez dans notre observatoire flottant pour la lecture, l'astronomie et la géométrie en origami—à un rythme calme, avec certificats imprimables.",
      browseCourses: "Voir les cours",
      backToBooks: "Retour à l'Île aux Livres",
      bookIsland: "Île aux Livres",
      courseIsland: "Île des Cours",
    },
    trustStrip: [
      "Zéro publicité ni pistage enfant",
      "Comptes parents & sortie par PIN",
      "Conforme COPPA / UK GDPR / RGPD-K",
      "Stripe & Razorpay · Factures PDF",
    ],
    shelf: {
      title: "Inclinez, ouvrez et tournez de vraies pages",
      subtitle:
        "Survolez un album relié pour l'incliner. Cliquez pour ouvrir sa couverture articulée et feuilleter les doubles pages illustrées.",
      selectHint: "Choisissez un titre ci-dessus ou cliquez sur un livre 3D",
      spread: "Double page",
      close: "Fermer",
    },
    sections: {
      agesTitle: "Pensé pour chaque étape de 4 à 12 ans",
      agesSubtitle:
        "Le niveau de lecture, la durée des leçons et la typographie grandissent avec votre enfant.",
      bestsellersTitle: "Nos livres préférés",
      bestsellersSubtitle:
        "Des illustrations artisanales en pâte à modeler et des histoires tendres et inoubliables.",
      viewFullShop: "Toute la boutique",
      peekInside: "Aperçu",
      fromCourseIsland: "Depuis l'Île des Cours",
      coursesTitle: "Des cours vidéo joyeux qui transforment l'écran en atelier",
      coursesBody:
        "De courts épisodes animés, des quiz bienveillants, des créations papier, des badges et des certificats imprimables.",
      viewSyllabus: "Programme",
      reviewsTitle: "Apprécié des parents aux États-Unis, au Royaume-Uni et en France",
      safetyEyebrow: "Notre promesse sécurité",
      safetyTitle: "Une bibliothèque paisible pour enfants, jamais une machine à pubs.",
      safetyBody:
        "Les enfants méritent un espace numérique doux et magnifique. Chaque choix de Moonleaf donne la priorité aux parents.",
      readConsent: "Lire le consentement parental",
      tryChildMode: "Tester le Mode Enfant",
      faqTitle: "Questions fréquentes des parents",
    },
    shop: {
      title: "Boutique Moonleaf",
      subtitle:
        "Livres illustrés et cours vidéo calmes pour les 4–12 ans. Prix en USD ($), achat réservé aux parents.",
      searchPlaceholder: "Rechercher une histoire, un cours, un auteur...",
      all: "Tout",
      books: "Livres",
      courses: "Cours",
      allAges: "Tous âges",
      clearFilters: "Réinitialiser",
      showing: "Affichage de",
      items: "articles",
      preview: "Aperçu",
      add: "Ajouter",
    },
    cart: {
      title: "Panier Parents & Paiement",
      subtitle: "Paiement adulte vérifié en USD ($) · Facture PDF instantanée",
      emptyTitle: "Votre panier est vide",
      emptyBody: "Découvrez nos albums illustrés et nos mini-cours pour les 4–12 ans.",
      visitShop: "Visiter la boutique",
      couponLabel: "Code promo",
      apply: "Appliquer",
      summaryTitle: "Récapitulatif",
      subtotal: "Sous-total",
      tax: "Taxe estimée (8 % sur les cours)",
      total: "Total à payer",
      paymentMethod: "Moyen de paiement",
      stripeLabel: "Stripe (US / UK / France)",
      stripeHint: "Cartes, Apple Pay & Google Pay",
      razorpayLabel: "Razorpay (USD)",
      razorpayHint: "Cartes internationales & portefeuilles",
      billingHeading: "Coordonnées du parent",
      payWithStripe: "avec Stripe",
      payWithRazorpay: "avec Razorpay",
      verifying: "Vérification en cours...",
      serverVerified: "Totaux vérifiés côté serveur · Mode démo sans clés",
    },
    footer: {
      tagline:
        "Imaginé pour les lectures du soir et les découvertes sereines. Zéro pub, zéro pistage, paiement parent en USD ($).",
      explore: "Explorer",
      parentTrust: "Confiance Parents",
      copyright: "© 2026 Moonleaf Press. Conçu pour les familles aux US, UK & France.",
      a11y: "Accessibilité : Clavier · Mouvement réduit · Repli 2D · Son coupé par défaut",
    },
  },
};
