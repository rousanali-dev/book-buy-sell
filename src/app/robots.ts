import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/shop", "/product/", "/privacy", "/terms", "/refund-policy", "/parental-consent"],
        disallow: ["/admin", "/api/", "/child", "/account", "/cart", "/wishlist", "/invoices/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
