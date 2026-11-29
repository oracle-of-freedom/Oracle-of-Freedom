import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["web-push"],
  images: {
    formats: ["image/avif", "image/webp"],
    // Cap hero srcset: about 1200 on mobile viewports, 2048 on desktop.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  async rewrites() {
    return {
      afterFiles: [
        {
          // A root filename such as /palm-fronds-sunset-silhouette-wide.jpg is not a file in public/.
          // Public files are checked before this rewrite; dynamic routes such
          // as app/[locale] are checked after it. Without the rewrite, the
          // filename matches [locale], the proxy skips it (it contains a dot),
          // and next-intl reads request headers on a static page, which 500s.
          // The photographs live in public/images/portfolio/.
          source: "/:file.:ext(jpg|jpeg|png|webp|avif|gif)",
          destination: "/images/portfolio/:file.:ext",
        },
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/p/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
