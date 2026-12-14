import { settings, siteUrl } from "@/lib/content";

/** Stable ProfessionalService node reused across pages. Costa Rica and Latin America now, available worldwide. */
export function professionalServiceSchema(description: string) {
  const url = siteUrl();
  return {
    "@type": "ProfessionalService" as const,
    "@id": `${url}/#business`,
    name: settings.brand,
    url,
    email: settings.email,
    telephone: settings.whatsappDisplay,
    image: `${url}/images/portfolio/palm-fronds-sunset-silhouette-wide.jpg`,
    founder: { "@type": "Person" as const, name: settings.founder },
    areaServed: [
      { "@type": "Country" as const, name: "Costa Rica" },
      { "@type": "Country" as const, name: "Panama" },
      { "@type": "Country" as const, name: "Guatemala" },
      { "@type": "Country" as const, name: "Nicaragua" },
      { "@type": "Place" as const, name: "Latin America" },
      { "@type": "Place" as const, name: "Worldwide" },
    ],
    sameAs: [settings.instagramUrl],
    priceRange: "€€",
    description,
  };
}

export function professionalServiceRef() {
  return { "@id": `${siteUrl()}/#business` };
}
