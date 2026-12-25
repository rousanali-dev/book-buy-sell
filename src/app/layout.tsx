import type { Metadata } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import { AppProvider } from "@/components/AppProvider";
import "./globals.css";

const baloo2 = Baloo_2({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-baloo-2",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Moonleaf — Illustrated Books & Courses for Children (Ages 4–12)",
  description:
    "A magical, ad-free storybook library and learning platform for children ages 4 to 12. Illustrated books and bite-sized courses purchased safely by parents.",
  openGraph: {
    title: "Moonleaf — Illustrated Books & Courses for Children",
    description:
      "Handcrafted matte-clay storybook worlds, illustrated books, and joyful video courses for curious kids ages 4–12.",
    images: ["/images/hero-storybook-world.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${baloo2.variable} ${nunito.variable}`}>
      <body className="antialiased selection:bg-[#FFC857] selection:text-[#1F1E4F]">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
