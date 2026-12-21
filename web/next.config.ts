import type { NextConfig } from "next";

// STATIC_PREVIEW=1 builds a shareable static copy (no API, no redirects).
const preview = process.env.STATIC_PREVIEW === "1";

// Address of the Flask API. Read at build time, so rebuild after changing it.
const api = process.env.API_URL || "http://127.0.0.1:5005";

const nextConfig: NextConfig = {
  trailingSlash: true,
  pageExtensions: ["tsx"],
  env: { NEXT_PUBLIC_STATIC_PREVIEW: preview ? "1" : "" },
  images: preview ? { unoptimized: true } : { formats: ["image/avif", "image/webp"], qualities: [75, 85] },
  turbopack: {
    root: process.cwd(),
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  ...(preview
    ? { output: "export" as const }
    : {
        // The browser only talks to this site. Next.js passes /api/* on to Flask.
        async rewrites() {
          return [
            { source: "/favicon.ico", destination: "/images/brand/stigix-logo.svg" },
            { source: "/api/:path*", destination: `${api}/api/:path*` },
          ];
        },
        async redirects() {
          const go = (source: string, destination: string) => ({ source, destination, permanent: true });
          return [
            go("/home-2/", "/"),
            go("/privacy/", "/privacy-policy/"),
            go("/terms/", "/terms-conditions/"),
            go("/2016/02/16/1/", "/"),
            go("/products/", "/shop/"),
            go("/collections/", "/shop/"),
            go("/sports/", "/shop/"),
            go("/sports/:sport/", "/product-category/:sport/"),
            go("/performance/", "/product-category/performance/"),
            go("/customization/", "/teamwear/design/"),
            go("/craftsmanship/", "/fabric-colors/"),
            go("/account/", "/my-account/"),
            go("/product-category/:path*/page/:n(\\d+)/", "/product-category/:path*/"),
          ];
        },
        async headers() {
          return [
            {
              source: "/:path*",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "X-Frame-Options", value: "SAMEORIGIN" },
                { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
