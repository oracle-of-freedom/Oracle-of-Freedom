import { settings, siteUrl } from "@/lib/content";

/** Stable ProfessionalService node reused across pages. Spain and Portugal only in areaServed. */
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
      { "@type": "City" as const, name: "Torrevieja" },
      { "@type": "AdministrativeArea" as const, name: "Alicante" },
      { "@type": "AdministrativeArea" as const, name: "Costa Blanca" },
      { "@type": "Country" as const, name: "Spain" },
      { "@type": "Country" as const, name: "Portugal" },
    ],
    sameAs: [settings.instagramUrl],
    priceRange: "€€",
    description,
  };
}

export function professionalServiceRef() {
  return { "@id": `${siteUrl()}/#business` };
}
