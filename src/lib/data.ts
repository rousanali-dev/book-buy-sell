export interface BookSpread {
  leftTitle: string;
  leftBody: string;
  leftTag: string;
  rightTitle: string;
  rightBody: string;
  rightNumber: string;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  ageGroup: "4–6" | "7–9" | "10–12";
  subject: string;
  language: string;
  priceUsd: number;
  originalPriceUsd?: number;
  rating: number;
  reviewsCount: number;
  coverImage: string;
  coverColor: string;
  accentColor: string;
  pages: number;
  summary: string;
  spreads: BookSpread[];
}

export interface CourseItem {
  id: string;
  title: string;
  instructor: string;
  ageGroup: "4–6" | "7–9" | "10–12";
  subject: string;
  lessons: number;
  duration: string;
  badgeName: string;
  priceUsd: number;
  rating: number;
  accent: "coral" | "sky" | "gold";
  summary: string;
  modules: string[];
}

export interface AgeGroupCard {
  id: string;
  range: string;
  label: string;
  description: string;
  booksCount: number;
  coursesCount: number;
  accentColor: string;
  softBg: string;
  highlights: string[];
}

export interface ReviewItem {
  id: string;
  parentName: string;
  city: string;
  childAge: string;
  quote: string;
  item: string;
  rating: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const BOOKS: BookItem[] = [
  {
    id: "lantern-keeper",
    title: "The Little Lantern Keeper",
    author: "Meera Kulkarni",
    ageGroup: "4–6",
    subject: "Bedtime & Kindness",
    language: "English & French",
    priceUsd: 9,
    originalPriceUsd: 12,
    rating: 4.9,
    reviewsCount: 184,
    coverImage: "/images/book-lantern-keeper.jpg",
    coverColor: "#2B2A6B",
    accentColor: "#FFC857",
    pages: 32,
    summary:
      "When the sky clouds hide the stars, little Tara carries her warm paper lantern along the sleepy hill to guide fireflies home.",
    spreads: [
      {
        leftTag: "Chapter One",
        leftTitle: "The Sleepy Lighthouse",
        leftBody:
          "At the edge of Cream Hill stood a tiny lantern house that blinked once for every star that woke up. Tara loved brushing its golden glass before tea.",
        rightTitle: "A Quiet Flutter",
        rightBody:
          "“My wings are tangled in fog,” whispered a little firefly. Tara smiled, tucked her coral hood tight, and raised her warm paper lantern high.",
        rightNumber: "2 — 3",
      },
      {
        leftTag: "Chapter Two",
        leftTitle: "Clouds Like Pillows",
        leftBody:
          "Over mossy pebbles they tiptoed, counting gentle puffs of blue cloud. One, two, three—each cloud parted just enough to show a shy gold spark.",
        rightTitle: "The Firefly Song",
        rightBody:
          "Soon twelve tiny lanterns danced in a circle above the daisy patch, humming a lullaby soft enough for even the moon to yawn.",
        rightNumber: "4 — 5",
      },
      {
        leftTag: "Chapter Three",
        leftTitle: "Safe & Bright",
        leftBody:
          "Back on the porch, Tara hung her lantern beside the brass bell. Every night since, the hill glows gently to say: you are never lost.",
        rightTitle: "Ask Together",
        rightBody:
          "Who helped someone feel safe today? Draw your own glowing paper lantern and name three small things that bring you calm at bedtime.",
        rightNumber: "6 — 7",
      },
    ],
  },
  {
    id: "whispering-river",
    title: "Riya & the Whispering River",
    author: "Arjun Nair",
    ageGroup: "7–9",
    subject: "Nature & Mystery",
    language: "English",
    priceUsd: 11,
    originalPriceUsd: 14,
    rating: 4.8,
    reviewsCount: 142,
    coverImage: "/images/book-whispering-river.jpg",
    coverColor: "#3D6C8A",
    accentColor: "#FF7A6B",
    pages: 48,
    summary:
      "Aboard her folded coral paper boat, Riya follows giggling river otters past lotus bends to discover why the valley's brook began singing.",
    spreads: [
      {
        leftTag: "Page One",
        leftTitle: "The Folded Boat",
        leftBody:
          "Everyone said a boat made from chart paper would sink in seconds. Riya waxed its creases with beeswax and named it Lotus Runner.",
        rightTitle: "Three Splashy Guides",
        rightBody:
          "Just beneath the stone bridge, three sleek otters popped up blinking. They tapped the bow twice as if to say: follow the ripples!",
        rightNumber: "8 — 9",
      },
      {
        leftTag: "Page Two",
        leftTitle: "The River’s Secret",
        leftBody:
          "Past drooping willow lanterns, the current slowed into a glassy bend where smooth pebbles chimed whenever rainwater rushed across them.",
        rightTitle: "A Map in Ripples",
        rightBody:
          "Riya sketched every twist, heron nest, and lotus cluster in her pocket notebook—learning how rivers keep whole valleys watered and singing.",
        rightNumber: "10 — 11",
      },
      {
        leftTag: "Page Three",
        leftTitle: "Home by Sunset",
        leftBody:
          "When golden dusk brushed the hills, Lotus Runner drifted safely ashore. Riya tucked a single pressed petal inside her journal.",
        rightTitle: "Try This Outside",
        rightBody:
          "Fold a tiny paper boat with a parent and see how many dry peas it can carry in a bowl of water before leaning to one side.",
        rightNumber: "12 — 13",
      },
    ],
  },
  {
    id: "clockwork-atlas",
    title: "Clockwork Atlas of the World",
    author: "Devika Rao",
    ageGroup: "10–12",
    subject: "History & Maps",
    language: "English & French",
    priceUsd: 14,
    originalPriceUsd: 18,
    rating: 4.9,
    reviewsCount: 219,
    coverImage: "/images/book-clockwork-atlas.jpg",
    coverColor: "#262559",
    accentColor: "#6EC6FF",
    pages: 64,
    summary:
      "Wind the brass compass to travel from Greenwich’s star observatory to Paris rooftop balloons and Atlantic harbor maps filled with clever puzzles.",
    spreads: [
      {
        leftTag: "Longitude 75°E",
        leftTitle: "Shadows Tell Time",
        leftBody:
          "Before wristwatches, brass sundials and London’s meridian line tracked exact time across bright morning skies using nothing but sunlight and geometry.",
        rightTitle: "The Brass Compass",
        rightBody:
          "Turn the dial three clicks west to uncover Atlantic winds that carried letters, spices, and clever sailing tales between France, Britain, and America.",
        rightNumber: "14 — 15",
      },
      {
        leftTag: "Altitude 3,500m",
        leftTitle: "Balloon Above the Passes",
        leftBody:
          "As thin alpine clouds drift past painted courtyards, ancient stone markers point travelers along curving silk trails toward high-altitude lakes.",
        rightTitle: "Decode the Scroll",
        rightBody:
          "Match the three constellation stamps along the margin to reveal the longitude of the lost monsoon map tucked beneath the globe.",
        rightNumber: "16 — 17",
      },
      {
        leftTag: "Explorer Log",
        leftTitle: "Chart Your Own Town",
        leftBody:
          "Every great atlas started with one curious observer. Mark your home library, favorite tree, and the direction the sun rises.",
        rightTitle: "Field Note Challenge",
        rightBody:
          "At noon, measure the shadow of a pencil standing upright in sunlight. Check again at 3 PM—how far did Earth gently spin?",
        rightNumber: "18 — 19",
      },
    ],
  },
  {
    id: "origami-rocket",
    title: "The Origami Rocket Club",
    author: "Rohan Deshmukh",
    ageGroup: "7–9",
    subject: "Space & Crafts",
    language: "English",
    priceUsd: 10,
    rating: 4.8,
    reviewsCount: 98,
    coverImage: "/images/book-origami-rocket.jpg",
    coverColor: "#35337A",
    accentColor: "#FF7A6B",
    pages: 44,
    summary:
      "Milo the cat astronaut and three cardboard-box builders turn weekend paper folds into surprising lessons about gravity, thrust, and teamwork.",
    spreads: [
      {
        leftTag: "Countdown 3",
        leftTitle: "A Desk Becomes a Pad",
        leftBody:
          "With two paper clips, a ruler ramp, and steady folds, the hallway study table transformed into Launchpad Zero.",
        rightTitle: "Next Stop: Saturn",
        rightBody:
          "Every crooked fin taught a real flight secret. On try number seven, the folded nose cone soared clear past the bookshelf moon!",
        rightNumber: "4 — 5",
      },
    ],
  },
];

export const AGE_GROUPS: AgeGroupCard[] = [
  {
    id: "ages-4-6",
    range: "Ages 4–6",
    label: "Little Dreamers",
    description:
      "Read-aloud bedtime fables, gentle phonics songs, and tactile picture books built for warm evening routines.",
    booksCount: 28,
    coursesCount: 6,
    accentColor: "#FF7A6B",
    softBg: "#FFF0EC",
    highlights: ["Big friendly typography", "Read-along audio cues", "5-minute calm lessons"],
  },
  {
    id: "ages-7-9",
    range: "Ages 7–9",
    label: "Curious Explorers",
    description:
      "Illustrated chapter adventures, hands-on craft science, and playful quizzes that reward genuine curiosity.",
    booksCount: 36,
    coursesCount: 9,
    accentColor: "#6EC6FF",
    softBg: "#EDF7FF",
    highlights: ["Chapter mysteries & maps", "Printable origami sheets", "Earn explorer badges"],
  },
  {
    id: "ages-10-12",
    range: "Ages 10–12",
    label: "Young Builders",
    description:
      "Rich history atlases, creative writing studios, and bite-sized STEM quests designed without noisy distractions.",
    booksCount: 24,
    coursesCount: 8,
    accentColor: "#FFC857",
    softBg: "#FFF7E0",
    highlights: ["Project-based challenges", "Verified certificates", "Independent Child Mode"],
  },
];

export const COURSES: CourseItem[] = [
  {
    id: "phonics-storytelling",
    title: "Phonics & Storytelling Adventure",
    instructor: "Ananya Iyer · Early Reading Lead",
    ageGroup: "4–6",
    subject: "Reading & Expression",
    lessons: 18,
    duration: "3 hrs 20 min",
    badgeName: "Lantern Reader",
    priceUsd: 19,
    rating: 4.9,
    accent: "coral",
    summary:
      "Playful sound games, puppet-led story building, and calm bedtime reading prompts that turn shy beginners into proud storytellers.",
    modules: [
      "Meeting Vowel Friends in Cloud Town",
      "Rhythm, Rhymes & Sound Hopscotch",
      "Building Your First Three-Scene Story",
      "Reading Aloud with Expression",
    ],
  },
  {
    id: "space-explorers",
    title: "Space Explorers Lab",
    instructor: "Dr. Vikram Joshi · Astrophysicist & Educator",
    ageGroup: "7–9",
    subject: "Space & Science",
    lessons: 22,
    duration: "4 hrs 15 min",
    badgeName: "Star Navigator",
    priceUsd: 24,
    rating: 4.9,
    accent: "sky",
    summary:
      "Explore constellations across US, UK, and French night skies, build a cereal-box spectrometer, and answer Ollie's gentle planet quizzes after each episode.",
    modules: [
      "Why the Moon Changes Faces",
      "Paper Rockets & Gentle Gravity",
      "Rings, Moons & Giant Storms",
      "Backyard Stargazing Logbook",
    ],
  },
  {
    id: "origami-math",
    title: "Math Through Origami & Puzzles",
    instructor: "Kavita Menon · Visual Math Coach",
    ageGroup: "10–12",
    subject: "Geometry & Logic",
    lessons: 24,
    duration: "5 hrs 05 min",
    badgeName: "Fold Master",
    priceUsd: 29,
    rating: 4.8,
    accent: "gold",
    summary:
      "Discover fractions, angles, symmetry, and spatial reasoning purely by folding paper cranes, modular stars, and clever puzzle boxes.",
    modules: [
      "Hidden Angles Inside a Single Square",
      "Symmetry, Tessellations & Rose Window Grids",
      "Fractions You Can Hold in Your Hands",
      "Modular Polyhedra Capstone Quest",
    ],
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    parentName: "Emily Carter",
    city: "Austin, US",
    childAge: "Mom of Maya (6)",
    quote:
      "It finally feels like opening a real picture book instead of handing over a noisy app. Child Mode with my PIN gives me total peace of mind.",
    item: "The Little Lantern Keeper",
    rating: 5,
  },
  {
    id: "rev-2",
    parentName: "Oliver Bennett",
    city: "Bristol, UK",
    childAge: "Dad of Leo (9)",
    quote:
      "Leo finished Space Explorers Lab over two calm weekends and proudly hung his printed badge beside his desk. Zero ads, zero weird recommendations.",
    item: "Space Explorers Lab",
    rating: 5,
  },
  {
    id: "rev-3",
    parentName: "Camille Laurent",
    city: "Lyon, France",
    childAge: "Mom of Chloé (11)",
    quote:
      "The Clockwork Atlas sparked a whole family dinner conversation about Greenwich time and Atlantic trade winds. Worth every single penny.",
    item: "Clockwork Atlas of the World",
    rating: 5,
  },
];

export const FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "Who creates the account and handles payments?",
    answer:
      "Only parents or guardians can create an account, verify consent, and purchase books or courses. Checkout uses Razorpay with instant PDF invoices sent to the parent's email.",
  },
  {
    id: "faq-2",
    question: "How does Child Mode keep my child safe?",
    answer:
      "When you switch into Child Mode, your child sees only the books and courses you unlocked in My Library. There are no ads, no third-party tracking, no public chat, and no outside links. Exiting Child Mode requires your parent PIN.",
  },
  {
    id: "faq-3",
    question: "Are the books physical, digital, or both?",
    answer:
      "Titles are available in hardcover print and interactive digital editions with smooth page turning inside your family library. Tracked delivery across the US, UK, and France is configured during checkout.",
  },
  {
    id: "faq-4",
    question: "What languages are supported?",
    answer:
      "Many picture books and early readers include bilingual English and French editions (EN / FR) tailored for families in the US, UK, and France.",
  },
  {
    id: "faq-5",
    question: "What if a device is older or WebGL isn't available?",
    answer:
      "Moonleaf automatically falls back to our illustrated 2D matte-clay storybook scenes on older browsers or low-power devices, and parents can toggle between 3D and 2D mode, reduced motion, and sound at any time.",
  },
  {
    id: "faq-6",
    question: "What is your refund and privacy policy?",
    answer:
      "We follow a verified parental consent model with zero child behavioral tracking or ads. Full Privacy Policy, Terms of Service, and a transparent 7-day refund policy page will accompany checkout in the next phase.",
  },
];
