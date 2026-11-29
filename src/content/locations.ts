import type { Locale, StaticPathname } from "@/i18n/routing";

export type LocationLink = {
  href: StaticPathname | { pathname: "/journal/[slug]"; params: { slug: string } };
  label: string;
};

export type LocationPageCopy = {
  eyebrow: string;
  title: string;
  dek: string;
  body: string[];
  servicesTitle: string;
  services: LocationLink[];
  journalTitle: string;
  journal: LocationLink[];
  ctaLabel: string;
  ctaHref: StaticPathname;
  photoNote: string;
};

export type CostaRicaCopy = {
  eyebrow: string;
  title: string;
  dek: string;
  body: string[];
  moreSoon: string;
  inquireLabel: string;
  backToPortfolio: string;
};

const torrevieja: Record<Locale, LocationPageCopy> = {
  en: {
    eyebrow: "Torrevieja · Costa Blanca",
    title: "Photographer and videographer in Torrevieja and the Costa Blanca",
    dek: "Based by the Mediterranean for couples, elopements, retreats and festivals that want soft light and a calm presence.",
    body: [
      "Torrevieja and the Costa Blanca hold salt flats, quiet coves and golden evenings that suit barefoot days and small gatherings.",
      "From here I photograph portraits, intimate weddings, retreats and festivals along the Alicante coast, and I travel for sessions across Spain and Portugal.",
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
    photoNote: "A few frames from coastal sessions. More from this shore can be added in Studio.",
  },
  es: {
    eyebrow: "Torrevieja · Costa Blanca",
    title: "Fotógrafa y videógrafa en Torrevieja y la Costa Blanca",
    dek: "Con base junto al Mediterráneo para parejas, elopements, retiros y festivales que buscan luz suave y una presencia calmada.",
    body: [
      "Torrevieja y la Costa Blanca guardan salinas, calas quietas y atardeceres dorados para días descalzos y encuentros pequeños.",
      "Desde aquí fotografío retratos, bodas íntimas, retiros y festivales en la costa de Alicante, y viajo para sesiones por España y Portugal.",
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
    photoNote: "Algunas fotos de sesiones junto al mar. Se pueden añadir más de esta costa desde el Studio.",
  },
  pt: {
    eyebrow: "Torrevieja · Costa Blanca",
    title: "Fotógrafa e videógrafa em Torrevieja e na Costa Blanca",
    dek: "Com base junto ao Mediterrâneo para casais, elopements, retiros e festivais que querem luz suave e uma presença calma.",
    body: [
      "Torrevieja e a Costa Blanca guardam salinas, enseadas quietas e entardeceres dourados para dias descalços e encontros pequenos.",
      "Daqui fotografo retratos, casamentos íntimos, retiros e festivais na costa de Alicante, e viajo para sessões por Espanha e Portugal.",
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
    photoNote: "Alguns fotogramas de sessões junto ao mar. Podem acrescentar-se mais desta costa no Studio.",
  },
};

const spain: Record<Locale, LocationPageCopy> = {
  en: {
    eyebrow: "Spain elopements",
    title: "Boho elopement photographer in Spain",
    dek: "Small weddings and barefoot vows on the Spanish coast and in wild places, held close and without a ballroom script.",
    body: [
      "Spain gives cliff light, pine shade and long evenings for a circle of the people you actually want nearby.",
      "I photograph intimate elopements and small boho weddings here, with the same calm presence whether you are on the Costa Blanca or further along the coast.",
    ],
    servicesTitle: "Related services",
    services: [
      { href: "/boho-elopements", label: "Boho elopements and small weddings" },
      { href: "/portraits-engagement", label: "Couple and engagement sessions" },
      { href: "/torrevieja-costa-blanca", label: "Photographer in Torrevieja and the Costa Blanca" },
      { href: "/portugal-elopements", label: "Couples and elopements in Portugal" },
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
    title: "Fotógrafa de elopements boho en España",
    dek: "Bodas pequeñas y votos descalzos en la costa española y en lugares salvajes, de cerca y sin guion de salón.",
    body: [
      "España ofrece luz de acantilado, sombra de pinos y atardeceres largos para un círculo con la gente que de verdad queréis cerca.",
      "Fotografío elopements íntimos y bodas boho pequeñas aquí, con la misma calma en la Costa Blanca o más lejos por la costa.",
    ],
    servicesTitle: "Servicios relacionados",
    services: [
      { href: "/boho-elopements", label: "Elopements boho y bodas íntimas" },
      { href: "/portraits-engagement", label: "Sesiones de pareja y preboda" },
      { href: "/torrevieja-costa-blanca", label: "Fotógrafa en Torrevieja y la Costa Blanca" },
      { href: "/portugal-elopements", label: "Parejas y elopements en Portugal" },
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
    title: "Fotógrafa de elopements boho em Espanha",
    dek: "Casamentos pequenos e votos descalços na costa espanhola e em lugares selvagens, de perto e sem guião de salão.",
    body: [
      "Espanha oferece luz de falésia, sombra de pinheiros e noites longas para um círculo com as pessoas que realmente queres perto.",
      "Fotografo elopements íntimos e casamentos boho pequenos aqui, com a mesma calma na Costa Blanca ou mais longe pela costa.",
    ],
    servicesTitle: "Serviços relacionados",
    services: [
      { href: "/boho-elopements", label: "Elopements boho e casamentos íntimos" },
      { href: "/portraits-engagement", label: "Sessões de casal e de noivado" },
      { href: "/torrevieja-costa-blanca", label: "Fotógrafa em Torrevieja e na Costa Blanca" },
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
    title: "Couple and elopement photographer in Portugal",
    dek: "Ericeira, Sintra, the Algarve coast and wild places for free-spirited days by Atlantic light.",
    body: [
      "Portugal is kind to a small wedding and to a golden-hour couple session: black rock, forest weather, and cliffs that catch the last light.",
      "I photograph couples and elopements here, from the fishing-town edge of Ericeira to quieter western Algarve shores.",
    ],
    servicesTitle: "Related services",
    services: [
      { href: "/boho-elopements", label: "Boho elopements and small weddings" },
      { href: "/portraits-engagement", label: "Couple and engagement sessions" },
      { href: "/spain-elopements", label: "Boho elopements in Spain" },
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
    photoNote: "Coastal and forest frames that suit a Portugal day. More can be added in Studio.",
  },
  es: {
    eyebrow: "Parejas y elopements en Portugal",
    title: "Fotógrafa de parejas y elopements en Portugal",
    dek: "Ericeira, Sintra, la costa del Algarve y lugares salvajes para días libres con luz atlántica.",
    body: [
      "Portugal trata bien a una boda pequeña y a una sesión de pareja a la hora dorada: roca negra, tiempo de bosque y acantilados con la última luz.",
      "Fotografío parejas y elopements aquí, desde el borde de Ericeira hasta playas más quietas del Algarve occidental.",
    ],
    servicesTitle: "Servicios relacionados",
    services: [
      { href: "/boho-elopements", label: "Elopements boho y bodas íntimas" },
      { href: "/portraits-engagement", label: "Sesiones de pareja y preboda" },
      { href: "/spain-elopements", label: "Elopements boho en España" },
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
    photoNote: "Fotos de costa y bosque para un día en Portugal. Se pueden añadir más desde el Studio.",
  },
  pt: {
    eyebrow: "Casais e elopements em Portugal",
    title: "Fotógrafa de casais e elopements em Portugal",
    dek: "Ericeira, Sintra, a costa do Algarve e lugares selvagens para dias livres com luz atlântica.",
    body: [
      "Portugal trata bem um casamento pequeno e uma sessão de casal à hora dourada: rocha negra, tempo de floresta e falésias com a última luz.",
      "Fotografo casais e elopements aqui, desde a orla da Ericeira até praias mais quietas do Algarve ocidental.",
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
    photoNote: "Fotogramas de costa e floresta para um dia em Portugal. Podem acrescentar-se mais no Studio.",
  },
};

const costaRica: Record<Locale, CostaRicaCopy> = {
  en: {
    eyebrow: "Past work · Costa Rica",
    title: "Costa Rica portfolio: retreats, couples, festivals and places",
    dek: "Photographs made in Costa Rica: gatherings, festivals, couples and places already shot, kept here as stories from the road.",
    body: [
      "These frames are from past work in Costa Rica, including retreats, festivals, couples and places photographed there.",
      "This page is a portfolio of what happened, not a booking page for new dates in Costa Rica.",
    ],
    moreSoon: "More Costa Rica photographs can be added from Studio when Agota uploads them.",
    inquireLabel: "Planning something? Get in touch",
    backToPortfolio: "Back to portfolio",
  },
  es: {
    eyebrow: "Trabajo pasado · Costa Rica",
    title: "Portafolio de Costa Rica: retiros, parejas, festivales y lugares",
    dek: "Fotografías hechas en Costa Rica: encuentros, festivales, parejas y lugares ya fotografiados, guardados aquí como historias del camino.",
    body: [
      "Estas fotos son de trabajo pasado en Costa Rica, incluidos retiros, festivales, parejas y lugares fotografiados allí.",
      "Esta página es un portafolio de lo que ya ocurrió, no una página de reservas para nuevas fechas en Costa Rica.",
    ],
    moreSoon: "Se pueden añadir más fotografías de Costa Rica desde el Studio cuando Agota las suba.",
    inquireLabel: "¿Planeáis algo? Escríbeme",
    backToPortfolio: "Volver al portafolio",
  },
  pt: {
    eyebrow: "Trabalho passado · Costa Rica",
    title: "Portefólio da Costa Rica: retiros, casais, festivais e lugares",
    dek: "Fotografias feitas na Costa Rica: encontros, festivais, casais e lugares já fotografados, guardados aqui como histórias da estrada.",
    body: [
      "Estes fotogramas são de trabalho passado na Costa Rica, incluindo retiros, festivais, casais e lugares fotografados lá.",
      "Esta página é um portefólio do que já aconteceu, não uma página de reservas para novas datas na Costa Rica.",
    ],
    moreSoon: "Podem acrescentar-se mais fotografias da Costa Rica no Studio quando a Agota as carregar.",
    inquireLabel: "A planear algo? Escreve-me",
    backToPortfolio: "Voltar ao portefólio",
  },
};

export const locationPages = {
  torrevieja,
  spain,
  portugal,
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
} as const;
