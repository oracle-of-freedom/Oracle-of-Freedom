import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Old portfolio file names, renamed for SEO. Saved proposals and outside
// links may still use the old paths, so they redirect to the new files.
const renamedImages: [string, string][] = [
  ["/images/portfolio/about-work-01.jpg", "/images/portfolio/agota-bliss-burn-costa-rica.jpg"],
  ["/images/portfolio/about-work-02.jpg", "/images/portfolio/agota-green-top-blue-dreadlocks-camera-gathering.jpg"],
  ["/images/portfolio/portrait-01.jpg", "/images/portfolio/agota-laughing-stone-terrace-white-crochet.jpg"],
  ["/images/portfolio/about-portrait.jpg", "/images/portfolio/agota-reclining-truck-teal-jacket.jpg"],
  ["/images/portfolio/about-working.jpg", "/images/portfolio/agota-red-jacket-camera-at-eye.jpg"],
  ["/images/portfolio/about-work-03.jpg", "/images/portfolio/agota-red-jacket-camera-painted-mural.jpg"],
  ["/images/portfolio/home-about-dog.jpg", "/images/portfolio/agota-standing-with-dog-hills.jpg"],
  ["/images/portfolio/gathering-08.jpg", "/images/portfolio/bearded-man-river-golden-hour-arms-outstretched.jpg"],
  ["/images/portfolio/dj-08.jpg", "/images/portfolio/blonde-dj-crystalline-booth-teal-light.jpg"],
  ["/images/portfolio/experience-13.jpg", "/images/portfolio/blonde-dj-happiness-good-mood-jacket-pioneer.jpg"],
  ["/images/portfolio/experience-14.jpg", "/images/portfolio/blonde-dj-immortal-tee-pioneer-deck.jpg"],
  ["/images/portfolio/portrait-09.jpg", "/images/portfolio/blonde-lying-green-moss-olive-bodysuit.jpg"],
  ["/images/portfolio/portrait-08.jpg", "/images/portfolio/blonde-profile-mossy-forest-olive-bodysuit.jpg"],
  ["/images/portfolio/experience-04.jpg", "/images/portfolio/blonde-woman-dancing-fabric-canopies-patterned-fan.jpg"],
  ["/images/portfolio/experience-03.jpg", "/images/portfolio/blonde-woman-holographic-umbrella-tropical-festival.jpg"],
  ["/images/portfolio/experience-07.jpg", "/images/portfolio/clasped-hands-festival-wristbands-glitter-nails.jpg"],
  ["/images/portfolio/closing-wide.jpg", "/images/portfolio/community-nature-gathering-placeholder-01.jpg"],
  ["/images/portfolio/community-01.jpg", "/images/portfolio/community-nature-gathering-placeholder-02.jpg"],
  ["/images/portfolio/community-02.jpg", "/images/portfolio/community-nature-gathering-placeholder-03.jpg"],
  ["/images/portfolio/community-03.jpg", "/images/portfolio/community-nature-gathering-placeholder-04.jpg"],
  ["/images/portfolio/portrait-05.jpg", "/images/portfolio/couple-kissing-ocean-golden-hour.jpg"],
  ["/images/portfolio/elopement-01.jpg", "/images/portfolio/couple-waist-deep-waves-golden-hour.jpg"],
  ["/images/portfolio/gathering-05.jpg", "/images/portfolio/cupped-tattooed-hands-rocky-stream-turquoise-cuff.jpg"],
  ["/images/portfolio/dj-07.jpg", "/images/portfolio/dj-controller-hands-orange-pads-club-light.jpg"],
  ["/images/portfolio/experience-11.jpg", "/images/portfolio/dj-from-behind-arms-outstretched-tent-night.jpg"],
  ["/images/portfolio/community-04.jpg", "/images/portfolio/dj-set-placeholder-01.jpg"],
  ["/images/portfolio/concert-01.jpg", "/images/portfolio/dj-set-placeholder-02.jpg"],
  ["/images/portfolio/concert-02.jpg", "/images/portfolio/dj-set-placeholder-03.jpg"],
  ["/images/portfolio/concert-03.jpg", "/images/portfolio/dj-set-placeholder-04.jpg"],
  ["/images/portfolio/dj-01.jpg", "/images/portfolio/festival-placeholder-01.jpg"],
  ["/images/portfolio/dj-02.jpg", "/images/portfolio/festival-placeholder-02.jpg"],
  ["/images/portfolio/dj-03.jpg", "/images/portfolio/festival-placeholder-03.jpg"],
  ["/images/portfolio/dj-04.jpg", "/images/portfolio/festival-placeholder-04.jpg"],
  ["/images/portfolio/festival-01.jpg", "/images/portfolio/festival-placeholder-05.jpg"],
  ["/images/portfolio/fire-05.jpg", "/images/portfolio/fire-dancer-gold-chainmail-crescent-headdress.jpg"],
  ["/images/portfolio/fire-06.jpg", "/images/portfolio/fire-dancer-long-exposure-flame-streak.jpg"],
  ["/images/portfolio/festival-02.jpg", "/images/portfolio/fire-performance-night-placeholder-01.jpg"],
  ["/images/portfolio/festival-03.jpg", "/images/portfolio/fire-performance-night-placeholder-02.jpg"],
  ["/images/portfolio/festival-04.jpg", "/images/portfolio/fire-performance-night-placeholder-03.jpg"],
  ["/images/portfolio/fire-04.jpg", "/images/portfolio/fire-performer-gold-veil.jpg"],
  ["/images/portfolio/fire-07.jpg", "/images/portfolio/fire-performer-ornate-headpiece-teal-lights.jpg"],
  ["/images/portfolio/fire-08.jpg", "/images/portfolio/fire-performer-wire-headpiece-flaming-prop.jpg"],
  ["/images/portfolio/festival-05.jpg", "/images/portfolio/live-music-placeholder-01.jpg"],
  ["/images/portfolio/fire-01.jpg", "/images/portfolio/live-music-placeholder-02.jpg"],
  ["/images/portfolio/fire-02.jpg", "/images/portfolio/live-music-placeholder-03.jpg"],
  ["/images/portfolio/experience-16.jpg", "/images/portfolio/man-batman-tee-outdoor-dj-booth-rec-sign.jpg"],
  ["/images/portfolio/gathering-12.jpg", "/images/portfolio/man-grey-bucket-hat-orange-sunglasses-chest-deep-teal-water.jpg"],
  ["/images/portfolio/experience-06.jpg", "/images/portfolio/man-grey-felt-hat-orange-sunglasses-pink-fan-teal-water.jpg"],
  ["/images/portfolio/experience-08.jpg", "/images/portfolio/man-skull-headdress-red-bandana-firelit-performance.jpg"],
  ["/images/portfolio/festival-07.jpg", "/images/portfolio/man-straw-hat-booth-window-blue-moon-phases.jpg"],
  ["/images/portfolio/experience-05.jpg", "/images/portfolio/man-teal-towel-beach-sunset-crowd.jpg"],
  ["/images/portfolio/gathering-09.jpg", "/images/portfolio/musician-wooden-flute-djembe-smoke.jpg"],
  ["/images/portfolio/fire-03.jpg", "/images/portfolio/nature-gathering-placeholder-01.jpg"],
  ["/images/portfolio/gathering-01.jpg", "/images/portfolio/nature-gathering-placeholder-02.jpg"],
  ["/images/portfolio/gathering-02.jpg", "/images/portfolio/nature-gathering-placeholder-03.jpg"],
  ["/images/portfolio/gathering-03.jpg", "/images/portfolio/nature-gathering-placeholder-04.jpg"],
  ["/images/portfolio/gathering-04.jpg", "/images/portfolio/nature-gathering-placeholder-wide.jpg"],
  ["/images/portfolio/cover-wide.jpg", "/images/portfolio/palm-fronds-sunset-silhouette-wide.jpg"],
  ["/images/portfolio/experience-19.jpg", "/images/portfolio/person-grey-bucket-hat-wildflowers-misty-trees.jpg"],
  ["/images/portfolio/gathering-14.jpg", "/images/portfolio/person-meditating-ocean-rock-orange-bandana.jpg"],
  ["/images/portfolio/experience-15.jpg", "/images/portfolio/platinum-blonde-dj-cdjs-gods-favorite-tee-club-light.jpg"],
  ["/images/portfolio/portrait-02.jpg", "/images/portfolio/portrait-placeholder-02.jpg"],
  ["/images/portfolio/portrait-03.jpg", "/images/portfolio/portrait-placeholder-03.jpg"],
  ["/images/portfolio/portrait-04.jpg", "/images/portfolio/portrait-placeholder-04.jpg"],
  ["/images/portfolio/experience-18.jpg", "/images/portfolio/rewild-festival-group-wooden-sign.jpg"],
  ["/images/portfolio/about-work-04.jpg", "/images/portfolio/rewild-festival-ireland-crowd-stage.jpg"],
  ["/images/portfolio/places-01.jpg", "/images/portfolio/sage-green-range-rover-turquoise-shore-palms.jpg"],
  ["/images/portfolio/experience-02.jpg", "/images/portfolio/shirtless-man-brown-wrap-dancing-festival-crowd.jpg"],
  ["/images/portfolio/dj-06.jpg", "/images/portfolio/singer-microphone-dark-stage-purple-lettering.jpg"],
  ["/images/portfolio/experience-17.jpg", "/images/portfolio/smiling-man-mirrored-teal-sunglasses-cheek-glitter.jpg"],
  ["/images/portfolio/experience-09.jpg", "/images/portfolio/tattooed-arms-clear-shallow-water-river-rocks.jpg"],
  ["/images/portfolio/festival-08.jpg", "/images/portfolio/two-women-hay-bale-bunting-tent.jpg"],
  ["/images/portfolio/portrait-10.jpg", "/images/portfolio/woman-curly-hair-arms-raised-river-maroon-set.jpg"],
  ["/images/portfolio/portrait-07.jpg", "/images/portfolio/woman-dark-water-white-calla-lilies.jpg"],
  ["/images/portfolio/experience-12.jpg", "/images/portfolio/woman-dj-pioneer-deck-orange-red-lights.jpg"],
  ["/images/portfolio/gathering-10.jpg", "/images/portfolio/woman-ecstatic-dance-frame-drum-coin-belt.jpg"],
  ["/images/portfolio/festival-06.jpg", "/images/portfolio/woman-frame-drum-closed-eyes-blue-green-top.jpg"],
  ["/images/portfolio/gathering-06.jpg", "/images/portfolio/woman-hugging-black-tan-dog-grass.jpg"],
  ["/images/portfolio/portrait-11.jpg", "/images/portfolio/woman-long-braid-dark-bubbling-water-night.jpg"],
  ["/images/portfolio/experience-01.jpg", "/images/portfolio/woman-micro-braids-neon-red-fan-festival.jpg"],
  ["/images/portfolio/portrait-13.jpg", "/images/portfolio/woman-mustard-bikini-ocean-rocks-island-slack-cap.jpg"],
  ["/images/portfolio/gathering-11.jpg", "/images/portfolio/woman-playing-frame-drum-tribal-top.jpg"],
  ["/images/portfolio/experience-10.jpg", "/images/portfolio/woman-profile-red-torch-ginger-river-rocks.jpg"],
  ["/images/portfolio/gathering-07.jpg", "/images/portfolio/woman-quartz-crystal-forehead-patterned-blanket.jpg"],
  ["/images/portfolio/portrait-06.jpg", "/images/portfolio/woman-shallow-water-terracotta-top-pine-needles.jpg"],
];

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
  async redirects() {
    return [
      ...renamedImages.map(([source, destination]) => ({ source, destination, permanent: true })),
      // Root file names such as /cover-wide.jpg used to resolve through the rewrite below.
      ...renamedImages.map(([source, destination]) => ({
        source: source.replace("/images/portfolio", ""),
        destination,
        permanent: true,
      })),
      // The Spanish portfolio moved from /es/portfolio to /es/portafolio.
      { source: "/es/portfolio", destination: "/es/portafolio", permanent: true },
      { source: "/es/portfolio/:path*", destination: "/es/portafolio/:path*", permanent: true },
    ];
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
