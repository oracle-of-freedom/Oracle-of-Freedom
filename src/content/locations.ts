import type { Locale, StaticPathname } from "@/i18n/routing";

export type LocationLink = {
  href: StaticPathname | { pathname: "/journal/[slug]"; params: { slug: string } };
  label: string;
};

export type LocationArea = {
  name: string;
  text: string;
};

export type LocationPageCopy = {
  eyebrow: string;
  title: string;
  dek: string;
  body: string[];
  areasTitle?: string;
  areas?: LocationArea[];
  servicesTitle: string;
  services: LocationLink[];
  journalTitle: string;
  journal: LocationLink[];
  ctaLabel: string;
  ctaHref: StaticPathname;
  ctaQuery?: { service: string };
  photoNote: string;
  /** Page-specific alt text, keyed by gallery image id. */
  photoAlts?: Record<string, string>;
};

export type CostaRicaCopy = {
  eyebrow: string;
  title: string;
  dek: string;
  body: string[];
  inquireLabel: string;
  elopementsLabel?: string;
  backToPortfolio: string;
};

const torrevieja: Record<Locale, LocationPageCopy> = {
  en: {
    eyebrow: "Torrevieja · Costa Blanca",
    title: "Photographer returning to Torrevieja and the Costa Blanca",
    dek: "A travelling photographer for couples, elopements, retreats and festivals. I come back to this Mediterranean coast, and the dates are booked ahead.",
    body: [
      "Torrevieja and the Costa Blanca hold salt flats, quiet coves and golden evenings that suit barefoot days and small gatherings.",
      "I photograph portraits, intimate weddings, retreats and festivals along the Alicante coast when I return. I am travelling in Costa Rica and Latin America now, and these dates are planned ahead.",
    ],
    servicesTitle: "Ways we can work together",
    services: [
      { href: "/portraits-engagement", label: "Couple and portrait sessions" },
      { href: "/boho-elopements", label: "Boho elopements and small weddings" },
      { href: "/retreats-gatherings", label: "Retreats and gatherings" },
      { href: "/festivals-artists", label: "Festivals, DJs and artists" },
    ],
    journalTitle: "From the journal",
    journal: [
      {
        href: { pathname: "/journal/[slug]", params: { slug: "couple-photoshoot-ericeira-sintra" } },
        label: "Couple photoshoot spots around Ericeira and Sintra",
      },
      {
        href: { pathname: "/journal/[slug]", params: { slug: "boho-elopement-in-portugal" } },
        label: "Boho elopement in Portugal: places, seasons and costs",
      },
    ],
    ctaLabel: "Get in touch",
    ctaHref: "/inquire",
    photoNote: "A few frames from coastal sessions.",
  },
  es: {
    eyebrow: "Torrevieja · Costa Blanca",
    title: "Fotógrafa que vuelve a Torrevieja y la Costa Blanca",
    dek: "Fotógrafa viajera para parejas, elopements, retiros y festivales. Vuelvo a esta costa mediterránea y las fechas se reservan con antelación.",
    body: [
      "Torrevieja y la Costa Blanca guardan salinas, calas quietas y atardeceres dorados para días descalzos y encuentros pequeños.",
      "Fotografío retratos, bodas íntimas, retiros y festivales en la costa de Alicante cuando vuelvo. Ahora viajo por Costa Rica y América Latina, y estas fechas se planean por adelantado.",
    ],
    servicesTitle: "Cómo podemos trabajar",
    services: [
      { href: "/portraits-engagement", label: "Sesiones de pareja y retrato" },
      { href: "/boho-elopements", label: "Elopements boho y bodas íntimas" },
      { href: "/retreats-gatherings", label: "Retiros y encuentros" },
      { href: "/festivals-artists", label: "Festivales, DJs y artistas" },
    ],
    journalTitle: "Del journal",
    journal: [
      {
        href: { pathname: "/journal/[slug]", params: { slug: "sesion-pareja-ericeira-sintra" } },
        label: "Sesión de pareja en Ericeira y Sintra",
      },
      {
        href: { pathname: "/journal/[slug]", params: { slug: "elopement-boho-en-portugal" } },
        label: "Elopement boho en Portugal: lugares, temporadas y precios",
      },
    ],
    ctaLabel: "Escríbeme",
    ctaHref: "/inquire",
    photoNote: "Algunas fotos de sesiones junto al mar.",
  },
  pt: {
    eyebrow: "Torrevieja · Costa Blanca",
    title: "Fotógrafa que volta a Torrevieja e à Costa Blanca",
    dek: "Fotógrafa viajante para casais, elopements, retiros e festivais. Volto a esta costa mediterrânica e as datas marcam-se com antecedência.",
    body: [
      "Torrevieja e a Costa Blanca guardam salinas, enseadas quietas e entardeceres dourados para dias descalços e encontros pequenos.",
      "Fotografo retratos, casamentos íntimos, retiros e festivais na costa de Alicante quando volto. Agora viajo pela Costa Rica e pela América Latina, e estas datas planeiam-se antecipadamente.",
    ],
    servicesTitle: "Como podemos trabalhar",
    services: [
      { href: "/portraits-engagement", label: "Sessões de casal e retrato" },
      { href: "/boho-elopements", label: "Elopements boho e casamentos íntimos" },
      { href: "/retreats-gatherings", label: "Retiros e encontros" },
      { href: "/festivals-artists", label: "Festivais, DJs e artistas" },
    ],
    journalTitle: "Do journal",
    journal: [
      {
        href: { pathname: "/journal/[slug]", params: { slug: "sessao-casal-ericeira-sintra" } },
        label: "Sessão de casal na Ericeira e em Sintra",
      },
      {
        href: { pathname: "/journal/[slug]", params: { slug: "elopement-boho-em-portugal" } },
        label: "Elopement boho em Portugal: locais, épocas e preços",
      },
    ],
    ctaLabel: "Escreve-me",
    ctaHref: "/inquire",
    photoNote: "Alguns fotogramas de sessões junto ao mar.",
  },
};

const spain: Record<Locale, LocationPageCopy> = {
  en: {
    eyebrow: "Spain elopements",
    title: "Boho elopement photographer returning to Spain",
    dek: "Small weddings and barefoot vows on the Spanish coast and in wild places. I travel, and Spain dates are booked ahead.",
    body: [
      "Spain gives cliff light, pine shade and long evenings for a circle of the people you actually want nearby.",
      "I photograph intimate elopements and small boho weddings here when I return, on the Costa Blanca or further along the coast. Write ahead so the date can fit the journey.",
    ],
    servicesTitle: "Related services",
    services: [
      { href: "/boho-elopements", label: "Boho elopements and small weddings" },
      { href: "/portraits-engagement", label: "Couple and engagement sessions" },
      { href: "/torrevieja-costa-blanca", label: "Photographer returning to Torrevieja and the Costa Blanca" },
      { href: "/portugal-elopements", label: "Couples and elopements in Portugal" },
      { href: "/costa-rica-elopements", label: "Costa Rica elopements and micro-weddings" },
    ],
    journalTitle: "From the journal",
    journal: [
      {
        href: { pathname: "/journal/[slug]", params: { slug: "boho-elopement-in-portugal" } },
        label: "Boho elopement in Portugal: places, seasons and costs",
      },
    ],
    ctaLabel: "Ask about your date",
    ctaHref: "/inquire",
    photoNote: "Coastal and intimate frames from sessions that suit a small Spanish day.",
  },
  es: {
    eyebrow: "Elopements en España",
    title: "Fotógrafa de elopements boho que vuelve a España",
    dek: "Bodas pequeñas y votos descalzos en la costa española y en lugares salvajes. Viajo, y las fechas en España se reservan con antelación.",
    body: [
      "España ofrece luz de acantilado, sombra de pinos y atardeceres largos para un círculo con la gente que de verdad queréis cerca.",
      "Fotografío elopements íntimos y bodas boho pequeñas aquí cuando vuelvo, en la Costa Blanca o más lejos por la costa. Escribe con antelación para que la fecha encaje en el viaje.",
    ],
    servicesTitle: "Servicios relacionados",
    services: [
      { href: "/boho-elopements", label: "Elopements boho y bodas íntimas" },
      { href: "/portraits-engagement", label: "Sesiones de pareja y preboda" },
      { href: "/torrevieja-costa-blanca", label: "Fotógrafa que vuelve a Torrevieja y la Costa Blanca" },
      { href: "/portugal-elopements", label: "Parejas y elopements en Portugal" },
      { href: "/costa-rica-elopements", label: "Bodas Íntimas & Bodas Privadas en Costa Rica" },
    ],
    journalTitle: "Del journal",
    journal: [
      {
        href: { pathname: "/journal/[slug]", params: { slug: "elopement-boho-en-portugal" } },
        label: "Elopement boho en Portugal: lugares, temporadas y precios",
      },
    ],
    ctaLabel: "Consulta tu fecha",
    ctaHref: "/inquire",
    photoNote: "Fotos costeras e íntimas de sesiones pensadas para un día pequeño en España.",
  },
  pt: {
    eyebrow: "Elopements em Espanha",
    title: "Fotógrafa de elopements boho que volta a Espanha",
    dek: "Casamentos pequenos e votos descalços na costa espanhola e em lugares selvagens. Viajo, e as datas em Espanha marcam-se com antecedência.",
    body: [
      "Espanha oferece luz de falésia, sombra de pinheiros e noites longas para um círculo com as pessoas que realmente queres perto.",
      "Fotografo elopements íntimos e casamentos boho pequenos aqui quando volto, na Costa Blanca ou mais longe pela costa. Escreve com antecedência para a data caber na viagem.",
    ],
    servicesTitle: "Serviços relacionados",
    services: [
      { href: "/boho-elopements", label: "Elopements boho e casamentos íntimos" },
      { href: "/portraits-engagement", label: "Sessões de casal e de noivado" },
      { href: "/torrevieja-costa-blanca", label: "Fotógrafa que volta a Torrevieja e à Costa Blanca" },
      { href: "/portugal-elopements", label: "Casais e elopements em Portugal" },
    ],
    journalTitle: "Do journal",
    journal: [
      {
        href: { pathname: "/journal/[slug]", params: { slug: "elopement-boho-em-portugal" } },
        label: "Elopement boho em Portugal: locais, épocas e preços",
      },
    ],
    ctaLabel: "Pergunta pela tua data",
    ctaHref: "/inquire",
    photoNote: "Fotogramas costeiros e íntimos de sessões pensadas para um dia pequeno em Espanha.",
  },
};

const portugal: Record<Locale, LocationPageCopy> = {
  en: {
    eyebrow: "Portugal couples & elopements",
    title: "Couple and elopement photographer returning to Portugal",
    dek: "Ericeira, Sintra, the Algarve coast and wild places. I travel, and Portugal dates are booked ahead.",
    body: [
      "Portugal is kind to a small wedding and to a golden-hour couple session: black rock, forest weather, and cliffs that catch the last light.",
      "I photograph couples and elopements here when I return, from the fishing-town edge of Ericeira to quieter western Algarve shores. Book the dates ahead.",
    ],
    servicesTitle: "Related services",
    services: [
      { href: "/boho-elopements", label: "Boho elopements and small weddings" },
      { href: "/portraits-engagement", label: "Couple and engagement sessions" },
      { href: "/spain-elopements", label: "Boho elopements in Spain" },
      { href: "/costa-rica-elopements", label: "Costa Rica elopements and micro-weddings" },
      { href: "/retreats-gatherings", label: "Retreats and gatherings" },
    ],
    journalTitle: "From the journal",
    journal: [
      {
        href: { pathname: "/journal/[slug]", params: { slug: "boho-elopement-in-portugal" } },
        label: "Boho elopement in Portugal: places, seasons and costs",
      },
      {
        href: { pathname: "/journal/[slug]", params: { slug: "couple-photoshoot-ericeira-sintra" } },
        label: "Magical spots for a couple photoshoot around Ericeira and Sintra",
      },
    ],
    ctaLabel: "Tell me about Portugal",
    ctaHref: "/inquire",
    photoNote: "Coastal and forest frames that suit a Portugal day.",
  },
  es: {
    eyebrow: "Parejas y elopements en Portugal",
    title: "Fotógrafa de parejas y elopements que vuelve a Portugal",
    dek: "Ericeira, Sintra, la costa del Algarve y lugares salvajes. Viajo, y las fechas en Portugal se reservan con antelación.",
    body: [
      "Portugal trata bien a una boda pequeña y a una sesión de pareja a la hora dorada: roca negra, tiempo de bosque y acantilados con la última luz.",
      "Fotografío parejas y elopements aquí cuando vuelvo, desde el borde de Ericeira hasta playas más quietas del Algarve occidental. Reserva las fechas con antelación.",
    ],
    servicesTitle: "Servicios relacionados",
    services: [
      { href: "/boho-elopements", label: "Elopements boho y bodas íntimas" },
      { href: "/portraits-engagement", label: "Sesiones de pareja y preboda" },
      { href: "/spain-elopements", label: "Elopements boho en España" },
      { href: "/costa-rica-elopements", label: "Bodas Íntimas & Bodas Privadas en Costa Rica" },
      { href: "/retreats-gatherings", label: "Retiros y encuentros" },
    ],
    journalTitle: "Del journal",
    journal: [
      {
        href: { pathname: "/journal/[slug]", params: { slug: "elopement-boho-en-portugal" } },
        label: "Elopement boho en Portugal: lugares, temporadas y precios",
      },
      {
        href: { pathname: "/journal/[slug]", params: { slug: "sesion-pareja-ericeira-sintra" } },
        label: "Lugares mágicos para una sesión de pareja en Ericeira y Sintra",
      },
    ],
    ctaLabel: "Cuéntame sobre Portugal",
    ctaHref: "/inquire",
    photoNote: "Fotos de costa y bosque para un día en Portugal.",
  },
  pt: {
    eyebrow: "Casais e elopements em Portugal",
    title: "Fotógrafa de casais e elopements que volta a Portugal",
    dek: "Ericeira, Sintra, a costa do Algarve e lugares selvagens. Viajo, e as datas em Portugal marcam-se com antecedência.",
    body: [
      "Portugal trata bem um casamento pequeno e uma sessão de casal à hora dourada: rocha negra, tempo de floresta e falésias com a última luz.",
      "Fotografo casais e elopements aqui quando volto, desde a orla da Ericeira até praias mais quietas do Algarve ocidental. Marca as datas com antecedência.",
    ],
    servicesTitle: "Serviços relacionados",
    services: [
      { href: "/boho-elopements", label: "Elopements boho e casamentos íntimos" },
      { href: "/portraits-engagement", label: "Sessões de casal e de noivado" },
      { href: "/spain-elopements", label: "Elopements boho em Espanha" },
      { href: "/retreats-gatherings", label: "Retiros e encontros" },
    ],
    journalTitle: "Do journal",
    journal: [
      {
        href: { pathname: "/journal/[slug]", params: { slug: "elopement-boho-em-portugal" } },
        label: "Elopement boho em Portugal: locais, épocas e preços",
      },
      {
        href: { pathname: "/journal/[slug]", params: { slug: "sessao-casal-ericeira-sintra" } },
        label: "Os sítios mais mágicos para uma sessão de casal na Ericeira e em Sintra",
      },
    ],
    ctaLabel: "Conta-me sobre Portugal",
    ctaHref: "/inquire",
    photoNote: "Fotogramas de costa e floresta para um dia em Portugal.",
  },
};

const costaRica: Record<Locale, CostaRicaCopy> = {
  en: {
    eyebrow: "Now in Costa Rica",
    title: "Costa Rica photographer for retreats, couples, festivals and places",
    dek: "Travelling photographer and filmmaker, now in Costa Rica. Retreats, festivals, couples and places, bookable through the inquire page.",
    body: [
      "I am in Costa Rica, open for retreats, festivals, couples and places, and for dates across Latin America.",
      "The frames below are from work in Costa Rica. If you are planning a gathering, an elopement or a portrait while I am here, write through the inquire page.",
    ],
    inquireLabel: "Inquire about dates in Costa Rica",
    elopementsLabel: "Costa Rica elopements and micro-weddings",
    backToPortfolio: "Back to portfolio",
  },
  es: {
    eyebrow: "Ahora en Costa Rica",
    title: "Fotógrafa en Costa Rica para retiros, parejas, festivales y lugares",
    dek: "Fotógrafa y cineasta viajera, ahora en Costa Rica. Retiros, festivales, parejas y lugares, reservables desde la página de contacto.",
    body: [
      "Estoy en Costa Rica, con fechas abiertas para retiros, festivales, parejas y lugares, y para fechas por América Latina.",
      "Las fotos de abajo son de trabajo en Costa Rica. Si preparas un encuentro, un elopement o un retrato mientras estoy aquí, escríbeme desde la página de contacto.",
    ],
    inquireLabel: "Consultar fechas en Costa Rica",
    elopementsLabel: "Bodas Íntimas & Bodas Privadas en Costa Rica",
    backToPortfolio: "Volver al portafolio",
  },
  pt: {
    eyebrow: "Agora na Costa Rica",
    title: "Fotógrafa na Costa Rica para retiros, casais, festivais e lugares",
    dek: "Fotógrafa e cineasta viajante, agora na Costa Rica. Retiros, festivais, casais e lugares, reserváveis na página de contacto.",
    body: [
      "Estou na Costa Rica, com datas abertas para retiros, festivais, casais e lugares, e para datas pela América Latina.",
      "Os fotogramas abaixo são de trabalho na Costa Rica. Se estás a planear um encontro, um elopement ou um retrato enquanto estou aqui, escreve pela página de contacto.",
    ],
    inquireLabel: "Perguntar por datas na Costa Rica",
    backToPortfolio: "Voltar ao portefólio",
  },
};

const costaRicaElopementsEn: LocationPageCopy = {
  eyebrow: "Costa Rica elopements & micro-weddings",
  title: "Costa Rica elopement and micro-wedding photographer",
  dek: "Barefoot vows, a few of your favourite people, and the jungle, the sea or a river close by. Elopements and micro-weddings, in photos or film.",
  body: [
    "Costa Rica holds so many kinds of small day: wild Caribbean beaches, Pacific sunsets, green jungle paths and cool rivers. I photograph and film elopements and micro-weddings of up to about 30 guests, with handfastings, cacao ceremonies, flower crowns, drums and fire circles if that is your way.",
    "I'm a travelling photographer and filmmaker, available in Costa Rica, across Latin America and worldwide. Tell me the mood you want, and I will help with the place, the light and the flow of the day.",
  ],
  areasTitle: "Where in Costa Rica",
  areas: [
    {
      name: "Caribbean coast, Puerto Viejo and around",
      text: "Warm, wild beaches, palms to the sand, jungle right behind. Best light at sunrise.",
    },
    {
      name: "Uvita and Costa Ballena",
      text: "Long Pacific beaches, jungle hills and ocean views at sunset.",
    },
    {
      name: "Nosara",
      text: "Laid-back beach and yoga town, soft Pacific sunsets.",
    },
    {
      name: "Santa Teresa",
      text: "Boho surf coast, big sunsets, jungle paths.",
    },
    {
      name: "Tamarindo",
      text: "Easy-going Guanacaste beach town, classic Pacific sunset.",
    },
  ],
  servicesTitle: "Related services",
  services: [
    { href: "/boho-elopements", label: "Boho elopements and small weddings" },
    { href: "/portraits-engagement", label: "Couple and engagement sessions" },
    { href: "/portfolio/costa-rica", label: "Costa Rica portfolio" },
    { href: "/spain-elopements", label: "Boho elopements in Spain" },
    { href: "/portugal-elopements", label: "Couples and elopements in Portugal" },
  ],
  journalTitle: "From the journal",
  journal: [
    {
      href: { pathname: "/journal/[slug]", params: { slug: "costa-rica-elopement-photographer-beach-jungle-vows" } },
      label: "Costa Rica elopement photographer: beach and jungle vows",
    },
  ],
  ctaLabel: "Tell me about your Costa Rica day",
  ctaHref: "/inquire",
  ctaQuery: { service: "elopement" },
  photoNote: "Beach, jungle and golden-hour frames for a small Costa Rica day.",
  photoAlts: {
    "portrait-05": "Couple kissing in the ocean at golden hour on a Costa Rica beach",
    "portrait-13": "Woman sitting on Costa Rica ocean rocks as the waves splash behind her",
    "experience-09": "Hands resting in a clear Costa Rica river",
    "experience-10": "Woman holding a red ginger flower beside a Costa Rica river",
    "gathering-11": "Woman playing a frame drum at a Costa Rica gathering",
  },
};

const costaRicaElopementsEs: LocationPageCopy = {
  eyebrow: "Bodas Íntimas & Bodas Privadas",
  title: "Fotógrafa de Bodas Íntimas & Bodas Privadas en Costa Rica",
  dek: "Votos descalzos, unas pocas de tus personas favoritas, y la selva, el mar o un río cerca. Bodas íntimas y bodas privadas, en foto o en cine.",
  body: [
    "Costa Rica guarda muchos tipos de día pequeño: playas salvajes del Caribe, atardeceres del Pacífico, senderos verdes de selva y ríos frescos. Fotografío y filmo bodas íntimas y bodas privadas de hasta unas 30 personas, con ceremonias de unir las manos, cacao, coronas de flores, tambores y círculos de fuego, si así lo sientes.",
    "Soy fotógrafa y cineasta viajera, disponible en Costa Rica, por América Latina y en todo el mundo. Cuéntame el ambiente que quieres y te ayudo con el lugar, la luz y el ritmo del día.",
  ],
  areasTitle: "Dónde en Costa Rica",
  areas: [
    {
      name: "Costa del Caribe, Puerto Viejo y alrededores",
      text: "Playas cálidas y salvajes, palmeras hasta la arena y la selva justo detrás. La mejor luz es al amanecer.",
    },
    {
      name: "Uvita y Costa Ballena",
      text: "Playas largas del Pacífico, colinas de selva y vistas al océano al atardecer.",
    },
    {
      name: "Nosara",
      text: "Pueblo de playa y yoga, de ritmo tranquilo, con atardeceres suaves del Pacífico.",
    },
    {
      name: "Santa Teresa",
      text: "Costa de surf con aire boho, grandes atardeceres y senderos de selva.",
    },
    {
      name: "Tamarindo",
      text: "Pueblo de playa en Guanacaste, de ritmo tranquilo, con el atardecer clásico del Pacífico.",
    },
  ],
  servicesTitle: "Servicios relacionados",
  services: [
    { href: "/boho-elopements", label: "Elopements boho y bodas íntimas" },
    { href: "/portraits-engagement", label: "Sesiones de pareja y preboda" },
    { href: "/portfolio/costa-rica", label: "Portafolio de Costa Rica" },
    { href: "/spain-elopements", label: "Elopements boho en España" },
    { href: "/portugal-elopements", label: "Parejas y elopements en Portugal" },
  ],
  journalTitle: "Del journal",
  journal: [
    {
      href: { pathname: "/journal/[slug]", params: { slug: "fotografa-elopement-costa-rica-playa-selva" } },
      label: "Fotógrafa de elopement en Costa Rica: playa y selva",
    },
  ],
  ctaLabel: "Cuéntame tu día en Costa Rica",
  ctaHref: "/inquire",
  ctaQuery: { service: "elopement" },
  photoNote: "Fotos de playa, selva y hora dorada para un día pequeño en Costa Rica.",
  photoAlts: {
    "portrait-05": "Pareja besándose en el mar a la hora dorada, en una playa de Costa Rica",
    "portrait-13": "Mujer sentada en las rocas del mar en Costa Rica, con las olas rompiendo detrás",
    "experience-09": "Manos descansando en un río claro de Costa Rica",
    "experience-10": "Mujer con una flor de jengibre roja junto a un río en Costa Rica",
    "gathering-11": "Mujer tocando un tambor de marco en un encuentro en Costa Rica",
  },
};

const costaRicaElopements: Record<Locale, LocationPageCopy> = {
  en: costaRicaElopementsEn,
  es: costaRicaElopementsEs,
  // Portuguese stays on the route so next-intl and the sitemap keep building. Copy is English until a PT translation exists.
  pt: { ...costaRicaElopementsEn, journal: [] },
};

export const locationPages = {
  torrevieja,
  spain,
  portugal,
  costaRicaElopements,
} as const;

export function getLocationCopy(id: keyof typeof locationPages, locale: Locale) {
  return locationPages[id][locale];
}

export function getCostaRicaCopy(locale: Locale) {
  return costaRica[locale];
}

/** Gallery image ids known to be from that place, or coastal frames that fit without false captions. */
export const locationPhotoIds = {
  torrevieja: ["portrait-01", "portrait-13", "portrait-05", "elopement-01", "places-01", "gathering-14"],
  spain: ["elopement-01", "portrait-05", "portrait-13", "gathering-14", "portrait-01"],
  portugal: ["portrait-08", "portrait-09", "portrait-06", "elopement-01", "portrait-05"],
  costaRica: ["about-work-01"],
  costaRicaElopements: ["portrait-05", "portrait-13", "experience-09", "experience-10", "gathering-11"],
} as const;
