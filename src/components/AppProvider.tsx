"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  type CatalogProduct,
  type ProductReview,
  type StoredOrder,
} from "@/lib/catalog";
import { DEFAULT_COUPONS, type CouponRule } from "@/lib/pricing";
import { canUseWebGL } from "@/components/scene/WebGLBoundary";
import type { Locale } from "@/lib/i18n";

export interface CartEntry {
  productId: string;
  quantity: number;
}

export interface ParentAccount {
  id: string;
  fullName: string;
  email: string;
  childNickname: string;
  consentAcceptedAt: string;
  parentPin: string;
  mode: "supabase" | "local_preview";
}

export interface HomepageBannerConfig {
  announcement: string;
  heroTitle: string;
  heroSubtitle: string;
  active: boolean;
}

interface AppContextValue {
  // Preferences
  use3D: boolean;
  setUse3D: (v: boolean) => void;
  webglReady: boolean;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  locale: Locale;
  setLocale: (loc: Locale) => void;

  // Parent Auth & Child Mode
  parent: ParentAccount | null;
  signInParent: (account: Omit<ParentAccount, "id">) => void;
  signOutParent: () => void;
  updateParentPin: (newPin: string) => void;
  updateChildNickname: (name: string) => void;
  childModeActive: boolean;
  enterChildMode: () => void;
  exitChildMode: (pinAttempt: string) => boolean;

  // Shopping State
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  cart: CartEntry[];
  addToCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  appliedCoupon: string;
  setAppliedCoupon: (code: string) => void;

  // Orders & Unlocked Library
  orders: StoredOrder[];
  recordOrder: (order: StoredOrder) => void;
  unlockedProductIds: string[];

  // Course Progress, Quizzes & Badges
  completedLessons: Record<string, string[]>;
  toggleLessonComplete: (courseId: string, lessonId: string) => void;
  quizScores: Record<string, number>;
  saveQuizScore: (courseId: string, score: number) => void;

  // Catalog, Reviews, Coupons & Banners (Admin-managed in preview)
  products: CatalogProduct[];
  upsertProduct: (product: CatalogProduct) => void;
  reviews: ProductReview[];
  submitReview: (review: Omit<ProductReview, "id" | "date" | "approved">) => void;
  moderateReview: (id: string, approved: boolean | "delete") => void;
  coupons: CouponRule[];
  upsertCoupon: (coupon: CouponRule) => void;
  toggleCoupon: (code: string) => void;
  banner: HomepageBannerConfig;
  setBanner: (banner: HomepageBannerConfig) => void;

  // Toast feedback
  toast: string | null;
  showToast: (msg: string) => void;
}

const STORAGE_KEY = "moonleaf_state_v2";

const DEFAULT_BANNER: HomepageBannerConfig = {
  announcement: "Holiday Reading Gift: Use code STORY10 for 10% off your family order.",
  heroTitle: "Where little readers grow big imaginations.",
  heroSubtitle:
    "Tactile illustrated books and calm video courses for ages 4–12. Designed like a living storybook—created for curious kids, purchased safely by parents.",
  active: true,
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [use3D, setUse3D] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [locale, setLocale] = useState<Locale>("en");

  const [parent, setParent] = useState<ParentAccount | null>(null);
  const [childModeActive, setChildModeActive] = useState(false);

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState("");

  const [orders, setOrders] = useState<StoredOrder[]>(INITIAL_ORDERS);
  // Give first-time visitors one starter book and one starter course unlocked in My Library
  const [unlockedProductIds, setUnlockedProductIds] = useState<string[]>([
    "lantern-keeper",
    "space-explorers",
  ]);
  const [completedLessons, setCompletedLessons] = useState<Record<string, string[]>>({
    "space-explorers": ["se-1"],
  });
  const [quizScores, setQuizScores] = useState<Record<string, number>>({});

  const [products, setProducts] = useState<CatalogProduct[]>(INITIAL_PRODUCTS);
  const [reviews, setReviews] = useState<ProductReview[]>(INITIAL_REVIEWS);
  const [coupons, setCoupons] = useState<CouponRule[]>(DEFAULT_COUPONS);
  const [banner, setBanner] = useState<HomepageBannerConfig>(DEFAULT_BANNER);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    let cancelled = false;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener("change", onChange);

    queueMicrotask(() => {
      if (cancelled) return;
      const supported = canUseWebGL();
      setWebglReady(supported);
      if (!supported) setUse3D(false);
      setReducedMotion(media.matches);

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.locale === "fr" || parsed.locale === "en") setLocale(parsed.locale);
          if (Array.isArray(parsed.wishlist)) setWishlist(parsed.wishlist);
          if (Array.isArray(parsed.cart)) setCart(parsed.cart);
          if (Array.isArray(parsed.unlockedProductIds)) setUnlockedProductIds(parsed.unlockedProductIds);
          if (Array.isArray(parsed.orders)) setOrders(parsed.orders);
          if (parsed.completedLessons) setCompletedLessons(parsed.completedLessons);
          if (parsed.quizScores) setQuizScores(parsed.quizScores);
          if (parsed.parent) setParent(parsed.parent);
          if (parsed.childModeActive) setChildModeActive(Boolean(parsed.childModeActive));
          if (Array.isArray(parsed.reviews)) setReviews(parsed.reviews);
          if (Array.isArray(parsed.coupons)) setCoupons(parsed.coupons);
          if (parsed.banner) setBanner(parsed.banner);
        }
      } catch {
        // Ignore corrupt localStorage entries gracefully.
      }

      setHydrated(true);
    });

    return () => {
      cancelled = true;
      media.removeEventListener("change", onChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          locale,
          wishlist,
          cart,
          unlockedProductIds,
          orders,
          completedLessons,
          quizScores,
          parent,
          childModeActive,
          reviews,
          coupons,
          banner,
        }),
      );
    } catch {
      // Ignore storage quota errors gracefully.
    }
  }, [
    hydrated,
    locale,
    wishlist,
    cart,
    unlockedProductIds,
    orders,
    completedLessons,
    quizScores,
    parent,
    childModeActive,
    reviews,
    coupons,
    banner,
  ]);

  const signInParent = (account: Omit<ParentAccount, "id">) => {
    setParent({
      id: `parent-${Date.now()}`,
      ...account,
    });
    showToast(`Welcome, ${account.fullName}!`);
  };

  const signOutParent = () => {
    setParent(null);
    setChildModeActive(false);
    showToast("Signed out of parent account");
  };

  const updateParentPin = (newPin: string) => {
    if (!/^\d{4}$/.test(newPin)) return;
    setParent((prev) =>
      prev
        ? { ...prev, parentPin: newPin }
        : {
            id: "parent-local",
            fullName: "Parent Account",
            email: "parent@moonleaf.example",
            childNickname: "Little Reader",
            consentAcceptedAt: new Date().toISOString(),
            parentPin: newPin,
            mode: "local_preview",
          },
    );
    showToast("Parent exit PIN updated");
  };

  const updateChildNickname = (name: string) => {
    setParent((prev) => (prev ? { ...prev, childNickname: name.trim() || "Little Reader" } : prev));
  };

  const enterChildMode = () => {
    setChildModeActive(true);
    showToast("Child Mode active — Parent PIN required to exit");
  };

  const exitChildMode = (pinAttempt: string) => {
    const activePin = parent?.parentPin ?? "2468";
    if (pinAttempt === activePin) {
      setChildModeActive(false);
      showToast("Exited Child Mode");
      return true;
    }
    return false;
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? "Removed from wishlist" : "Saved to wishlist");
      return next;
    });
  };

  const addToCart = (productId: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
    showToast("Added to Parent Cart");
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity: qty } : item)),
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon("");
  };

  const recordOrder = (order: StoredOrder) => {
    setOrders((prev) => [order, ...prev]);
    const boughtIds = order.items.map((item) => item.productId);
    setUnlockedProductIds((prev) => Array.from(new Set([...prev, ...boughtIds])));
  };

  const toggleLessonComplete = (courseId: string, lessonId: string) => {
    setCompletedLessons((prev) => {
      const current = prev[courseId] ?? [];
      const next = current.includes(lessonId)
        ? current.filter((id) => id !== lessonId)
        : [...current, lessonId];
      return { ...prev, [courseId]: next };
    });
  };

  const saveQuizScore = (courseId: string, score: number) => {
    setQuizScores((prev) => ({ ...prev, [courseId]: Math.max(prev[courseId] ?? 0, score) }));
    showToast(`Quiz saved: ${score}%!`);
  };

  const upsertProduct = (product: CatalogProduct) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      return exists ? prev.map((p) => (p.id === product.id ? product : p)) : [product, ...prev];
    });
    showToast(`Saved "${product.title}"`);
  };

  const submitReview = (review: Omit<ProductReview, "id" | "date" | "approved">) => {
    const entry: ProductReview = {
      ...review,
      id: `pr-${Date.now()}`,
      date: new Date().toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      approved: false,
    };
    setReviews((prev) => [entry, ...prev]);
    showToast("Review submitted! It will appear after owner approval.");
  };

  const moderateReview = (id: string, action: boolean | "delete") => {
    if (action === "delete") {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      showToast("Review removed");
      return;
    }
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, approved: action } : r)));
    showToast(action ? "Review approved" : "Review moved back to pending");
  };

  const upsertCoupon = (coupon: CouponRule) => {
    setCoupons((prev) => {
      const exists = prev.some((c) => c.code === coupon.code);
      return exists ? prev.map((c) => (c.code === coupon.code ? coupon : c)) : [coupon, ...prev];
    });
    showToast(`Coupon ${coupon.code} saved`);
  };

  const toggleCoupon = (code: string) => {
    setCoupons((prev) => prev.map((c) => (c.code === code ? { ...c, active: !c.active } : c)));
  };

  return (
    <AppContext.Provider
      value={{
        use3D,
        setUse3D,
        webglReady,
        reducedMotion,
        setReducedMotion,
        soundEnabled,
        setSoundEnabled,
        locale,
        setLocale,
        parent,
        signInParent,
        signOutParent,
        updateParentPin,
        updateChildNickname,
        childModeActive,
        enterChildMode,
        exitChildMode,
        wishlist,
        toggleWishlist,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        appliedCoupon,
        setAppliedCoupon,
        orders,
        recordOrder,
        unlockedProductIds,
        completedLessons,
        toggleLessonComplete,
        quizScores,
        saveQuizScore,
        products,
        upsertProduct,
        reviews,
        submitReview,
        moderateReview,
        coupons,
        upsertCoupon,
        toggleCoupon,
        banner,
        setBanner,
        toast,
        showToast,
      }}
    >
      <div className={reducedMotion ? "reduce-motion" : ""}>{children}</div>
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[80] rounded-2xl bg-[#2B2A6B] px-5 py-3 text-sm font-bold text-[#FFF9EF] shadow-xl"
        >
          {toast}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
