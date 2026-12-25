import type { Locale } from "@/lib/i18n";

export const INNER_COPY: Record<
  Locale,
  {
    product: {
      backToShop: string;
      open3D: string;
      closeCover: string;
      addToCart: string;
      openLibrary: string;
      parentReviews: string;
      writeReview: string;
      submitApproval: string;
      includedLessons: string;
    };
    library: {
      title: string;
      subtitle: string;
      switchChild: string;
      courseProgress: string;
      markComplete: string;
      completed: string;
      previewCert: string;
      printCert: string;
      checkAnswers: string;
      earnedBadges: string;
    };
    auth: {
      createTitle: string;
      signInTitle: string;
      subtitle: string;
      signUp: string;
      signIn: string;
      childNickname: string;
      exitPin: string;
      submitCreate: string;
      submitSignIn: string;
    };
    account: {
      title: string;
      launchChild: string;
      signOut: string;
      signIn: string;
      childControls: string;
      saveSettings: string;
      ordersTitle: string;
      invoice: string;
    };
    child: {
      nookSuffix: string;
      calmLabel: string;
      parentExit: string;
      pickHeading: string;
      readStory: string;
      watchLesson: string;
      enterPin: string;
      pinSub: string;
      wrongPin: string;
    };
  }
> = {
  en: {
    product: {
      backToShop: "Back to Shop",
      open3D: "Open 3D Book",
      closeCover: "Close Cover",
      addToCart: "Add to Parent Cart",
      openLibrary: "Open in My Library",
      parentReviews: "Parent Reviews",
      writeReview: "Write a Parent Review",
      submitApproval: "Submit for Approval",
      includedLessons: "Included Lessons",
    },
    library: {
      title: "My Library",
      subtitle: "Read unlocked books, watch lessons, take gentle quizzes, and print certificates.",
      switchChild: "Switch to Child Mode",
      courseProgress: "Course Progress",
      markComplete: "Mark Lesson Complete",
      completed: "Completed!",
      previewCert: "Preview Certificate",
      printCert: "Print Certificate",
      checkAnswers: "Check Answers",
      earnedBadges: "Earned Badges",
    },
    auth: {
      createTitle: "Create Parent Account",
      signInTitle: "Parent Sign In",
      subtitle: "Only parents & guardians hold accounts. There is no public admin sign-up.",
      signUp: "Sign Up",
      signIn: "Sign In",
      childNickname: "Child Nickname (for badges)",
      exitPin: "4-Digit Exit PIN",
      submitCreate: "Create Verified Parent Account",
      submitSignIn: "Sign In as Parent",
    },
    account: {
      title: "Parent Dashboard",
      launchChild: "Launch Child Mode",
      signOut: "Sign Out",
      signIn: "Sign In",
      childControls: "Child Mode Controls",
      saveSettings: "Save Child Mode Settings",
      ordersTitle: "Orders & Invoices",
      invoice: "Invoice",
    },
    child: {
      nookSuffix: "'s Nook",
      calmLabel: "Calm Child Mode",
      parentExit: "Parent Exit",
      pickHeading: "Pick a story or adventure",
      readStory: "Read Story",
      watchLesson: "Watch Lesson",
      enterPin: "Enter Parent PIN",
      pinSub: "4 digits to leave Child Mode",
      wrongPin: "Incorrect PIN. Try again.",
    },
  },
  fr: {
    product: {
      backToShop: "Retour à la boutique",
      open3D: "Ouvrir le livre 3D",
      closeCover: "Fermer la couverture",
      addToCart: "Ajouter au panier parent",
      openLibrary: "Ouvrir Ma Bibliothèque",
      parentReviews: "Avis de parents",
      writeReview: "Laisser un avis parent",
      submitApproval: "Envoyer pour validation",
      includedLessons: "Leçons incluses",
    },
    library: {
      title: "Ma Bibliothèque",
      subtitle:
        "Lisez vos albums débloqués, regardez les leçons, faites les petits quiz et imprimez les certificats.",
      switchChild: "Passer en Mode Enfant",
      courseProgress: "Progression du cours",
      markComplete: "Marquer comme terminé",
      completed: "Terminé !",
      previewCert: "Aperçu du certificat",
      printCert: "Imprimer le certificat",
      checkAnswers: "Vérifier les réponses",
      earnedBadges: "Badges gagnés",
    },
    auth: {
      createTitle: "Créer un compte parent",
      signInTitle: "Connexion parent",
      subtitle: "Seuls les parents et tuteurs créent un compte. Aucune inscription admin publique.",
      signUp: "Inscription",
      signIn: "Connexion",
      childNickname: "Prénom / surnom enfant",
      exitPin: "Code PIN à 4 chiffres",
      submitCreate: "Créer le compte parent vérifié",
      submitSignIn: "Se connecter en tant que parent",
    },
    account: {
      title: "Tableau de bord parent",
      launchChild: "Lancer le Mode Enfant",
      signOut: "Déconnexion",
      signIn: "Connexion",
      childControls: "Réglages Mode Enfant",
      saveSettings: "Enregistrer les réglages",
      ordersTitle: "Commandes & factures",
      invoice: "Facture",
    },
    child: {
      nookSuffix: " · Coin lecture",
      calmLabel: "Mode Enfant apaisé",
      parentExit: "Sortie parent",
      pickHeading: "Choisis une histoire ou une aventure",
      readStory: "Lire l'histoire",
      watchLesson: "Voir la leçon",
      enterPin: "Entrez le PIN parent",
      pinSub: "4 chiffres pour quitter le Mode Enfant",
      wrongPin: "PIN incorrect. Réessayez.",
    },
  },
};
