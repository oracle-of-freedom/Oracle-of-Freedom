import { defineRouting } from "next-intl/routing";

export const locales = ["en", "es", "pt"] as const;
export type Locale = (typeof locales)[number];

export const pathnames = {
  "/": "/",
  "/about": {
    en: "/about",
    es: "/sobre-mi",
    pt: "/sobre-mim",
  },
  "/people": {
    en: "/people",
    es: "/personas",
    pt: "/pessoas",
  },
  "/portraits-engagement": {
    en: "/portraits-engagement",
    es: "/retratos-preboda",
    pt: "/retratos-pre-casamento",
  },
  "/boho-elopements": {
    en: "/boho-elopements",
    es: "/elopements-bodas-boho",
    pt: "/elopements-casamentos-boho",
  },
  "/experiences": {
    en: "/experiences",
    es: "/experiencias",
    pt: "/experiencias",
  },
  "/retreats-gatherings": {
    en: "/retreats-gatherings",
    es: "/retiros-encuentros",
    pt: "/retiros-encontros",
  },
  "/festivals-artists": {
    en: "/festivals-artists",
    es: "/festivales-artistas",
    pt: "/festivais-artistas",
  },
  "/places": {
    en: "/places",
    es: "/alojamientos",
    pt: "/alojamentos",
  },
  "/portfolio": {
    en: "/portfolio",
    es: "/portafolio",
    pt: "/portefolio",
  },
  "/portfolio/costa-rica": {
    en: "/portfolio/costa-rica",
    es: "/portafolio/costa-rica",
    pt: "/portefolio/costa-rica",
  },
  "/torrevieja-costa-blanca": {
    en: "/torrevieja-costa-blanca",
    es: "/torrevieja-costa-blanca",
    pt: "/torrevieja-costa-blanca",
  },
  "/spain-elopements": {
    en: "/spain-elopements",
    es: "/elopements-espana",
    pt: "/elopements-espanha",
  },
  "/portugal-elopements": {
    en: "/portugal-elopements",
    es: "/elopements-portugal",
    pt: "/elopements-portugal",
  },
  "/costa-rica-elopements": {
    en: "/costa-rica-elopements",
    es: "/elopements-costa-rica",
    pt: "/elopements-costa-rica",
  },
  "/journal": "/journal",
  "/journal/[slug]": "/journal/[slug]",
  "/appointment/[token]": "/appointment/[token]",
  "/inquire": {
    en: "/inquire",
    es: "/contacto",
    pt: "/contacto",
  },
  "/book/[token]": "/book/[token]",
  "/thank-you": {
    en: "/thank-you",
    es: "/gracias",
    pt: "/obrigada",
  },
  "/privacy": {
    en: "/privacy",
    es: "/privacidad",
    pt: "/privacidade",
  },
  "/profile": {
    en: "/profile",
    es: "/perfil",
    pt: "/perfil",
  },
} as const;

export const routing = defineRouting({
  locales: [...locales],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
  pathnames,
});

export const staticPathnames = [
  "/",
  "/about",
  "/people",
  "/portraits-engagement",
  "/boho-elopements",
  "/experiences",
  "/retreats-gatherings",
  "/festivals-artists",
  "/places",
  "/portfolio",
  "/portfolio/costa-rica",
  "/torrevieja-costa-blanca",
  "/spain-elopements",
  "/portugal-elopements",
  "/costa-rica-elopements",
  "/journal",
  "/inquire",
  "/thank-you",
  "/privacy",
  "/profile",
] as const;

export type StaticPathname = (typeof staticPathnames)[number];
