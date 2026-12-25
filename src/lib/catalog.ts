import { BOOKS, COURSES, type BookItem, type CourseItem } from "@/lib/data";

export interface LessonItem {
  id: string;
  title: string;
  duration: string;
  summary: string;
  storyPrompt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseDetails extends CourseItem {
  language: string;
  coverImage: string;
  lessonItems: LessonItem[];
  quiz: QuizQuestion[];
}

export interface ProductReview {
  id: string;
  productId: string;
  parentName: string;
  city: string;
  rating: number;
  comment: string;
  date: string;
  approved: boolean;
}

export interface StoredOrder {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  parentName: string;
  parentEmail: string;
  items: Array<{
    productId: string;
    type: "book" | "course";
    title: string;
    unitPriceUsd: number;
    quantity: number;
  }>;
  subtotalUsd: number;
  discountUsd: number;
  taxUsd: number;
  totalUsd: number;
  couponCode?: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  paymentProvider?: "stripe" | "razorpay";
  status: "paid" | "refunded";
  mode: "stripe_live" | "razorpay_live" | "sandbox_preview";
}

export interface CatalogProduct {
  id: string;
  type: "book" | "course";
  title: string;
  authorOrInstructor: string;
  ageGroup: "4–6" | "7–9" | "10–12";
  subject: string;
  language: string;
  priceUsd: number;
  originalPriceUsd?: number;
  rating: number;
  reviewsCount: number;
  coverImage: string;
  summary: string;
  badgeLabel: string;
  active: boolean;
}

export const COURSE_DETAILS: CourseDetails[] = COURSES.map((course) => {
  if (course.id === "phonics-storytelling") {
    return {
      ...course,
      language: "English & French",
      coverImage: "/images/course-island-scene.jpg",
      lessonItems: [
        {
          id: "ps-1",
          title: "Meeting Vowel Friends in Cloud Town",
          duration: "8 min",
          summary: "Sing gentle short-vowel rhymes with Ollie inside the floating library.",
          storyPrompt: "Say A-E-I-O-U softly like sleepy clouds drifting past the moon.",
        },
        {
          id: "ps-2",
          title: "Rhythm, Rhymes & Sound Hopscotch",
          duration: "9 min",
          summary: "Clap syllables together and spot rhyming pairs hidden in bedtime fables.",
          storyPrompt: "Which word rhymes with lantern? No rush—listen for the ending hum.",
        },
        {
          id: "ps-3",
          title: "Building Your First Three-Scene Story",
          duration: "10 min",
          summary: "Choose a curious hero, a cozy problem, and a kind ending.",
          storyPrompt: "Draw a tiny paper door for your character's home.",
        },
        {
          id: "ps-4",
          title: "Reading Aloud with Expression",
          duration: "7 min",
          summary: "Use whisper voices, brave voices, and calm pauses to bring stories alive.",
          storyPrompt: "Read two sentences to a parent or favorite soft toy!",
        },
      ],
      quiz: [
        {
          id: "ps-q1",
          question: "Which pair of words ends with the same rhyming sound?",
          options: ["Moon & Spoon", "Cloud & Book", "Star & Hill"],
          correctIndex: 0,
          explanation: "Moon and Spoon both end with the cozy -oon sound!",
        },
        {
          id: "ps-q2",
          question: "What are the three simple parts of a gentle story?",
          options: [
            "Beginning, Middle, and Ending",
            "Title, Price, and Sticker",
            "Page 1, Page 1, and Page 1",
          ],
          correctIndex: 0,
          explanation: "Every great adventure has a beginning, middle, and happy ending.",
        },
      ],
    };
  }
  if (course.id === "space-explorers") {
    return {
      ...course,
      language: "English",
      coverImage: "/images/book-origami-rocket.jpg",
      lessonItems: [
        {
          id: "se-1",
          title: "Why the Moon Changes Faces",
          duration: "9 min",
          summary: "Use an orange and a torch at home to watch crescent, half, and full moons appear.",
          storyPrompt: "Notice the moon's shape tonight from your balcony or window.",
        },
        {
          id: "se-2",
          title: "Paper Rockets & Gentle Gravity",
          duration: "11 min",
          summary: "Fold a steady paper cone and test how angled fins help it soar.",
          storyPrompt: "Compare a wide fin with a narrow fin—which flies straighter?",
        },
        {
          id: "se-3",
          title: "Rings, Moons & Giant Storms",
          duration: "10 min",
          summary: "Tour Saturn's icy rings and Jupiter's swirling clouds in calm storybook pacing.",
          storyPrompt: "Count how many planets sit farther from the Sun than Earth.",
        },
        {
          id: "se-4",
          title: "Backyard Stargazing Logbook",
          duration: "8 min",
          summary: "Spot Orion's belt and connect constellations using gold stickers.",
          storyPrompt: "Sketch your own imaginary constellation and give it a name.",
        },
      ],
      quiz: [
        {
          id: "se-q1",
          question: "Why does the Moon look brighter some nights and thin like a smile on others?",
          options: [
            "Because we see different sunlit parts as it orbits Earth",
            "Because clouds paint it yellow",
            "Because it shrinks every Tuesday",
          ],
          correctIndex: 0,
          explanation: "The Moon reflects sunlight, and its angle around Earth creates each phase!",
        },
        {
          id: "se-q2",
          question: "Which planet is famous for its bright icy rings?",
          options: ["Mars", "Saturn", "Mercury"],
          correctIndex: 1,
          explanation: "Saturn is surrounded by dazzling rings made of ice and rock pebbles.",
        },
      ],
    };
  }
  return {
    ...course,
    language: "English & French",
    coverImage: "/images/book-clockwork-atlas.jpg",
    lessonItems: [
      {
        id: "om-1",
        title: "Hidden Angles Inside a Single Square",
        duration: "10 min",
        summary: "Fold a square sheet diagonally to spot 45° and 90° corners with your fingertips.",
        storyPrompt: "Trace two right angles hiding inside your study desk.",
      },
      {
        id: "om-2",
        title: "Symmetry, Tessellations & Rose Window Grids",
        duration: "12 min",
        summary: "Connect classic European rose windows and parquet tiles with mirror symmetry and polygons.",
        storyPrompt: "Fold a paper rose-window star with four equal lines of symmetry.",
      },
      {
        id: "om-3",
        title: "Fractions You Can Hold in Your Hands",
        duration: "9 min",
        summary: "Turn halves, quarters, and eighths into visual crease maps instead of memorizing rules.",
        storyPrompt: "Fold a strip into thirds and shade two equal sections.",
      },
      {
        id: "om-4",
        title: "Modular Polyhedra Capstone Quest",
        duration: "11 min",
        summary: "Link six colorful paper units into a sturdy geometric lantern cube.",
        storyPrompt: "Count faces, edges, and vertices on your finished cube!",
      },
    ],
    quiz: [
      {
        id: "om-q1",
        question: "When you fold a square paper perfectly in half along one diagonal, what angle forms in the two smaller corners?",
        options: ["45 degrees", "120 degrees", "10 degrees"],
        correctIndex: 0,
        explanation: "A square's 90° corner splits cleanly into two equal 45° angles.",
      },
      {
        id: "om-q2",
        question: "If you fold a paper strip into 8 equal boxes and color 2 boxes, what fraction is colored?",
        options: ["One quarter (1/4)", "One half (1/2)", "Three quarters (3/4)"],
        correctIndex: 0,
        explanation: "2 out of 8 simplifies neatly to 1/4!",
      },
    ],
  };
});

export const INITIAL_PRODUCTS: CatalogProduct[] = [
  ...BOOKS.map((b: BookItem) => ({
    id: b.id,
    type: "book" as const,
    title: b.title,
    authorOrInstructor: b.author,
    ageGroup: b.ageGroup,
    subject: b.subject,
    language: b.language,
    priceUsd: b.priceUsd,
    originalPriceUsd: b.originalPriceUsd,
    rating: b.rating,
    reviewsCount: b.reviewsCount,
    coverImage: b.coverImage,
    summary: b.summary,
    badgeLabel: `${b.pages} pages`,
    active: true,
  })),
  ...COURSE_DETAILS.map((c: CourseDetails) => ({
    id: c.id,
    type: "course" as const,
    title: c.title,
    authorOrInstructor: c.instructor,
    ageGroup: c.ageGroup,
    subject: c.subject,
    language: c.language,
    priceUsd: c.priceUsd,
    rating: c.rating,
    reviewsCount: 86,
    coverImage: c.coverImage,
    summary: c.summary,
    badgeLabel: `${c.lessons} lessons`,
    active: true,
  })),
];

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: "pr-1",
    productId: "lantern-keeper",
    parentName: "Emily Carter",
    city: "Austin, US",
    rating: 5,
    comment: "Our calmest bedtime ritual all year. The clay lantern art feels truly magical.",
    date: "Dec 12, 2026",
    approved: true,
  },
  {
    id: "pr-2",
    productId: "whispering-river",
    parentName: "Hannah Brooks",
    city: "Boston, US",
    rating: 5,
    comment: "My 8-year-old folded three paper boats the very afternoon we finished reading.",
    date: "Dec 14, 2026",
    approved: true,
  },
  {
    id: "pr-3",
    productId: "clockwork-atlas",
    parentName: "Camille Laurent",
    city: "Lyon, France",
    rating: 5,
    comment: "Sparked a whole family dinner conversation about Greenwich meridians and Atlantic wind maps.",
    date: "Dec 18, 2026",
    approved: true,
  },
  {
    id: "pr-4",
    productId: "space-explorers",
    parentName: "Oliver Bennett",
    city: "Bristol, UK",
    rating: 5,
    comment: "Leo loved the calm pacing and proudly printed his Star Navigator certificate!",
    date: "Dec 20, 2026",
    approved: true,
  },
  {
    id: "pr-5",
    productId: "origami-rocket",
    parentName: "Sophie Moreau",
    city: "Paris, France",
    rating: 4,
    comment: "Awaiting moderation: Super sweet craft book, my twins read it together twice.",
    date: "Dec 24, 2026",
    approved: false,
  },
];

export const INITIAL_ORDERS: StoredOrder[] = [
  {
    id: "ord-demo-101",
    invoiceNumber: "ML-2026-1001",
    createdAt: "2026-12-19T14:20:00Z",
    parentName: "Emily Carter",
    parentEmail: "emily.carter@example.com",
    items: [
      {
        productId: "lantern-keeper",
        type: "book",
        title: "The Little Lantern Keeper",
        unitPriceUsd: 9,
        quantity: 1,
      },
      {
        productId: "space-explorers",
        type: "course",
        title: "Space Explorers Lab",
        unitPriceUsd: 24,
        quantity: 1,
      },
    ],
    subtotalUsd: 33,
    discountUsd: 5,
    taxUsd: 2,
    totalUsd: 30,
    couponCode: "MOONLEAF5",
    razorpayOrderId: "order_MLDemo1001",
    razorpayPaymentId: "pay_MLDemo1001",
    status: "paid",
    mode: "sandbox_preview",
  },
  {
    id: "ord-demo-102",
    invoiceNumber: "ML-2026-1002",
    createdAt: "2026-12-22T09:10:00Z",
    parentName: "Camille Laurent",
    parentEmail: "camille.laurent@example.com",
    items: [
      {
        productId: "clockwork-atlas",
        type: "book",
        title: "Clockwork Atlas of the World",
        unitPriceUsd: 14,
        quantity: 1,
      },
    ],
    subtotalUsd: 14,
    discountUsd: 0,
    taxUsd: 0,
    totalUsd: 14,
    razorpayOrderId: "order_MLDemo1002",
    razorpayPaymentId: "pay_MLDemo1002",
    status: "paid",
    mode: "sandbox_preview",
  },
];

export const ADMIN_SALES_SERIES = [
  { label: "Jul", revenueUsd: 1450 },
  { label: "Aug", revenueUsd: 1920 },
  { label: "Sep", revenueUsd: 1680 },
  { label: "Oct", revenueUsd: 2490 },
  { label: "Nov", revenueUsd: 3180 },
  { label: "Dec", revenueUsd: 3740 },
];

export function getBookById(id: string): BookItem | undefined {
  return BOOKS.find((b) => b.id === id);
}

export function getCourseById(id: string): CourseDetails | undefined {
  return COURSE_DETAILS.find((c) => c.id === id);
}

export function getProductById(id: string): CatalogProduct | undefined {
  return INITIAL_PRODUCTS.find((p) => p.id === id);
}
