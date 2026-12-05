import { defaultProposalDesign } from "@/lib/proposal-design";
import { NORTE_NOSARA_TEMPLATE_ID } from "@/lib/proposal-norte-nosara";
import { DEFAULT_PROJECT_TILES } from "@/lib/proposal-projects";
import { defaultDiscountPercent } from "@/lib/proposal-tiers";
import {
  MAX_FULL_SECTIONS,
  PORTFOLIO_LINE,
  newId,
  todayIsoDate,
  type DeckVersion,
  type ProposalSection,
  type ProposalSectionOf,
  type ProposalTemplate,
  type TemplateKind,
} from "@/lib/proposals";

function sec<T extends ProposalSection["type"]>(
  type: T,
  data: ProposalSectionOf<T>["data"],
  enabled = true,
): ProposalSectionOf<T> {
  return { id: newId("sec"), type, enabled, data } as ProposalSectionOf<T>;
}

function sharedCover() {
  return sec("cover", {
    clientName: "[Client name]",
    kicker: "Prepared for [Client name]",
    headline: "A quiet record of [place or gathering]",
    headlineEmphasis: "[place or gathering]",
    subtitle: "Photo and film storytelling for the days ahead",
    heroImage: null,
    proposalDate: todayIsoDate(),
  });
}

function sharedWelcome() {
  return sec("welcome", {
    body: "Thank you for the conversation. Here is a clear offer shaped around what we talked about, so you can decide with calm.",
  });
}

function sharedNoticed(count: 2 | 3 | 4) {
  const starters = [
    {
      title: "What stands out online",
      body: "A short, specific observation about the current photos or film on their channels.",
    },
    {
      title: "What guests or guests-to-be need",
      body: "A calm note on the feeling or proof that is missing before someone books.",
    },
    {
      title: "Where the story thins",
      body: "One concrete gap between the place or event as lived and as shown.",
    },
    {
      title: "A quiet opportunity",
      body: "One clear chance to show the work with more honesty and warmth.",
    },
  ];
  return sec("noticed", {
    heading: "What we noticed",
    opportunity: "One calm line on what a honest body of work could open for [Client name].",
    cards: starters.slice(0, count).map((card) => ({
      id: newId("card"),
      ...card,
    })),
  });
}

function sharedDivider() {
  return sec(
    "divider",
    {
      line: "A short, client-specific line that bridges notice into the plan.",
      image: null,
    },
    false,
  );
}

function sharedPlan(heading: string) {
  return sec("plan", {
    heading,
    intro: "Real dates, a handful of scenes, and how a day would flow on the ground.",
    datesLabel: "Dates",
    datesBody: "[Start date] to [End date]",
    showDates: true,
    dayFlow: "Morning arrival, quiet setup, filming through the natural peaks of the day, a soft wrap before dark.",
    consent: "People who appear on camera will be briefed; consent is gathered before we film faces up close.",
    scenes: [
      { id: newId("scene"), title: "Arrival and first light", body: "Specific place or moment." },
      { id: newId("scene"), title: "The heart of the gathering", body: "Specific place or moment." },
      { id: newId("scene"), title: "A quieter corner", body: "Specific place or moment." },
    ],
  });
}

function sharedProof(imageCount: number) {
  return sec("proof", {
    heading: "Proof",
    images: Array.from({ length: imageCount }, () => ({
      alt: "Replace with a captioned still from related work",
      caption: "Click image to view",
    })),
    videoUrl: "",
    videoMediaId: "",
    portfolioLine: PORTFOLIO_LINE,
  });
}

function sharedHowIWork() {
  return sec("howIWork", {
    heading: "How I work",
    kicker: "One camera · one storyteller",
    steps: [
      {
        id: newId("step"),
        title: "Planning",
        body: "We lock dates, locations, and who needs consent. I come alone with one camera.",
      },
      {
        id: newId("step"),
        title: "Filming",
        body: "I stay light on my feet, follow the real rhythm of the day, and do not bring a crew.",
      },
      {
        id: newId("step"),
        title: "Editing and delivery",
        body: "I edit the stills and film myself and deliver in the formats we agreed.",
      },
    ],
  });
}

function sharedDeliverables(kind: TemplateKind) {
  if (kind === "festival") {
    return sec("deliverables", {
      heading: "What's included and usage",
      cards: [
        {
          id: newId("del"),
          title: "The event",
          accent: "terracotta",
          items: ["[N] edited stills from the main programme", "[N]-second teaser cut", "Colour graded for web and social"],
        },
        {
          id: newId("del"),
          title: "The place or rooms",
          accent: "ember",
          items: ["[N] detail and atmosphere frames", "Optional room or stage coverage as agreed"],
        },
        {
          id: newId("del"),
          title: "Content library",
          accent: "moss",
          items: ["Organized folder for your team", "Formats listed for feed, stories and site"],
        },
      ],
      outOfScope: "Live multi-camera broadcast, drone, and same-day social edits are booked separately.",
      usage: "For [Client name] web, social and press for [N] years. Further licence for paid ads or third parties by agreement.",
    });
  }
  return sec("deliverables", {
    heading: "What's included and usage",
    cards: [
      {
        id: newId("del"),
        title: "Photographs",
        accent: "terracotta",
        items: ["[N] fully edited stills", "High-resolution files for print and web", "A private online gallery"],
      },
      {
        id: newId("del"),
        title: "Film",
        accent: "ember",
        items: ["One [N]-minute film", "Vertical cut for stories or reels", "Colour grade matched to the stills"],
      },
      {
        id: newId("del"),
        title: "Handover",
        accent: "moss",
        items: ["Delivery within the agreed window", "Simple usage guide in plain language"],
      },
    ],
    outOfScope: "Extra reel packs, drone, and rush delivery are booked separately at normal rates.",
    usage: "For [Client name] marketing, site and social for [N] years. Paid media and third-party licences need a further agreement.",
  });
}

function sharedAddon(enabled = false) {
  return sec(
    "addon",
    {
      heading: "Later, if you need it",
      title: "1 reel / 3 reels",
      body: "Short vertical cuts booked only when you need them, not as a second main package.",
      priceUsd: 0,
      note: "Priced at normal rates when the time comes.",
    },
    enabled,
  );
}

function sharedInvestment() {
  return sec("investment", {
    heading: "Investment",
    clientLabel: "For [Client name]",
    packagePriceUsd: 0,
    currencyNote: "USD",
    offerNote: "One package price for the work described above. Not an itemised budget.",
    depositPercent: 50,
    normalRatesLine: "Anything beyond this scope is booked separately at my normal rates.",
    compareRows: [
      { id: newId("row"), label: "Normal day rate reference", amount: "[amount]", struck: true },
      { id: newId("row"), label: "Typical package for similar scope", amount: "[amount]", struck: true },
    ],
  });
}

function sharedTerms(enabled = true) {
  return sec(
    "terms",
    {
      heading: "Terms",
      items: [
        "Deposit due to hold the dates; balance before or on delivery as agreed.",
        "Consent for people filmed is gathered on site.",
        "Drone only with permission and local rules cleared in advance.",
        "Usage as written in What's included; further licence by agreement.",
        "This offer is valid until the date on the next step.",
      ],
    },
    enabled,
  );
}

function sharedReview(enabled = false) {
  return sec(
    "review",
    {
      heading: "A word from a recent client",
      quote: "",
      name: "",
      service: "",
      metricsNote: "",
    },
    enabled,
  );
}

function sharedNextStep() {
  return sec("nextStep", {
    heading: "Next step",
    body: "If this feels right, reply to confirm the dates and I will send the deposit details.",
    ctaLabel: "Reply to confirm",
    ctaHref: "mailto:agota@oracleoffreedom.com",
    validUntilLabel: "Offer valid until",
    closingLine: "Glad we spoke. I am ready when you are.",
  });
}

function sharedPhotosStrip(enabled = false) {
  return sec(
    "photos",
    {
      heading: "",
      images: [],
    },
    enabled,
  );
}

/** Full deck for retreats and hotels. Divider off by default; review off. */
export function retreatHotelSections(): ProposalSection[] {
  const sections = [
    sharedCover(),
    sharedWelcome(),
    sharedNoticed(3),
    sharedDivider(),
    sharedPlan("What I would film"),
    sharedProof(8),
    sharedHowIWork(),
    sharedDeliverables("retreat"),
    sharedAddon(false),
    sharedInvestment(),
    sharedTerms(true),
    sharedPhotosStrip(false),
    sharedReview(false),
    sharedNextStep(),
  ];
  return enforceCap(sections, true);
}

/** Full deck for festivals and events. Deliverable cards group event / place / library. */
export function festivalEventSections(): ProposalSection[] {
  const sections = [
    sharedCover(),
    sharedWelcome(),
    sharedNoticed(3),
    sharedDivider(),
    sharedPlan("What I would film"),
    sharedProof(8),
    sharedHowIWork(),
    sharedDeliverables("festival"),
    sharedAddon(false),
    sharedInvestment(),
    sharedTerms(true),
    sharedPhotosStrip(false),
    sharedReview(false),
    sharedNextStep(),
  ];
  return enforceCap(sections, true);
}

/** Quick offer: about six sections. No divider, no How I work. */
export function quickOfferSections(): ProposalSection[] {
  const plan = sharedPlan("The plan and what's included");
  plan.data.intro =
    "Dates, scenes, and what is included. Keep this short enough to scan in under a minute.";
  const deliverables = sharedDeliverables("retreat");
  const slimDeliverables: ProposalSectionOf<"deliverables"> = {
    ...deliverables,
    data: {
      ...deliverables.data,
      heading: "Included in this offer",
      cards: deliverables.data.cards.slice(0, 2),
    },
  };
  return [
    sharedCover(),
    sharedNoticed(2),
    plan,
    slimDeliverables,
    sharedProof(6),
    sharedAddon(false),
    sharedInvestment(),
    sharedReview(false),
    sharedNextStep(),
  ];
}

/** Awake-style deck: cover through sign-off, no divider, How I work, or footer photo strip. */
export function awakeStyleSections(): ProposalSection[] {
  return [
    sec("cover", {
      clientName: "[Client name]",
      kicker: "Prepared for [Client name]",
      headline: "Video Proposal\nfor [Client name]",
      headlineEmphasis: "for [Client name]",
      subtitle: "Two filming days during one of your retreats, plus drone footage of the place and its setting",
      heroImage: null,
      proposalDate: todayIsoDate(),
    }),
    sec("welcome", {
      body: "Dear [Client name] family,\n\nHere is a video proposal for the days we would film, with the offer in one place.",
    }),
    sec("noticed", {
      heading: "Why this place needs this",
      opportunity: "",
      cards: [
        {
          id: newId("card"),
          title: "Photos only tell half the story",
          body: "A short note on what still photographs cannot show about the feeling of the place.",
        },
        {
          id: newId("card"),
          title: "The location",
          body: "How the place sits in its setting, and why moving pictures make that clear.",
        },
        {
          id: newId("card"),
          title: "Video for social and your website",
          body: "Where video is missing today, and what guests look for before they book.",
        },
        {
          id: newId("card"),
          title: "Made for a small team",
          body: "Ready-to-post films and a library the team can use without extra editing.",
        },
      ],
    }),
    sec("plan", {
      heading: "What we'd film",
      intro: "",
      datesLabel: "Dates",
      datesBody:
        "The filming days sit inside the retreat you choose, with time before or after for the place itself and drone shots.",
      showDates: true,
      dayFlow: "",
      consent: "",
      scenes: [
        "The practice space",
        "Shared meals and the bar",
        "How a retreat day flows",
        "Drone footage of the place and how it sits",
        "Time outside",
        "Rooms and quiet corners",
        "Footage that shows how the place really feels",
      ].map((title) => ({ id: newId("scene"), title, body: "", showBody: false as const })),
    }),
    sec("proof", {
      heading: "Proof",
      images: [1, 2, 3, 4].map(() => ({ alt: "Your photo here" })),
      videoUrl: "",
      videoMediaId: "",
      portfolioLine: PORTFOLIO_LINE,
    }),
    sec("deliverables", {
      heading: "What's included and usage",
      cards: [
        {
          id: newId("del"),
          title: "Website",
          accent: "terracotta" as const,
          items: ["One short film for your website"],
        },
        {
          id: newId("del"),
          title: "Social media",
          accent: "ember" as const,
          items: ["Edited vertical reels for Instagram and TikTok"],
        },
        {
          id: newId("del"),
          title: "Content library",
          accent: "moss" as const,
          items: ["A library of cut and edited clips your team can post any time", "Drone footage of the place"],
        },
      ],
      outOfScopeLabel: "Delivery and changes",
      outOfScope: "Everything is delivered within about two weeks of the shoot, with one round of changes.",
      usageLabel: "Usage",
      usage:
        "You can use everything on your own website and social media. Usage is non-exclusive, and I keep the right to share selected pieces in my portfolio.",
    }),
    sec("addon", {
      heading: "Later, if you need it",
      title: "Social media editing",
      body: "I travel, so I can't commit to a monthly package, but I can edit remotely whenever you need more content.",
      bullets: [
        "Each reel is cut from the clip library we build together or from footage your team films on a phone, depending on your idea or vision.",
        "Captions or subtitles and music, formatted for Instagram and TikTok, with one round of changes.",
      ],
      priceUsd: 0,
      note: "Booked only when needed",
      priceLines: [
        { id: newId("price"), label: "1 reel", price: "US$[price]" },
        { id: newId("price"), label: "3 reels", price: "US$[price]" },
      ],
    }),
    sec("review", {
      heading: "A word from a recent client",
      quote: "[REVIEW: Agota to supply]",
      name: "",
      service: "",
      metricsNote: "",
    }),
    sec("investment", {
      heading: "Investment",
      clientLabel: "For [Client name]",
      packagePriceUsd: 0,
      currencyNote: "USD",
      offerNote: "",
      depositPercent: 50,
      normalRatesLine: "Booked separately at my normal rates.",
      compareRows: [{ id: newId("row"), label: "Normal rates (around)", amount: "US$[amount]", struck: true }],
    }),
    sec("terms", {
      heading: "Terms",
      items: [
        "A 50% deposit confirms the dates, and the balance is due on delivery.",
        "My retreat packages usually include accommodation and meals during the shoot days, so I'd like to discuss that as part of this rate.",
        "Before filming, I agree with the guests and the retreat leader what can be filmed, so everyone feels comfortable.",
        "Drone filming only with your permission.",
        "You can use everything on your own website and social media. Usage is non-exclusive, and I keep the right to share selected pieces in my portfolio.",
        "This offer is valid until the date on the next step.",
      ],
    }),
    sec("nextStep", {
      heading: "Next step",
      body: "Choose the retreat and the filming days, and I'll send the deposit details right away.",
      ctaLabel: "Reply to confirm",
      ctaHref: "mailto:agota@oracleoffreedom.com",
      validUntilLabel: "Offer valid until",
      closingLine: "I'd love to bring this place to life on film.",
    }),
    sec("signOff", { intro: "" }),
  ];
}

const BOTH: DeckVersion[] = ["full", "short"];
const FULL_ONLY: DeckVersion[] = ["full"];

function tag<T extends ProposalSection>(section: T, versions: DeckVersion[]): T {
  return { ...section, versions };
}

/** First email to a new brand, venue, festival or retreat. Full is 10 pages, short is 7. */
export function firstEmailSections(): ProposalSection[] {
  const scenes = [
    "[Arrival and first light]",
    "[A day in the practice, or service, or the main stage]",
    "[Food and shared moments]",
    "[Rooms, grounds, details]",
    "[Aerial of the land, only if a tier includes drone]",
  ].map((title) => ({ id: newId("scene"), title, body: "", showBody: false as const }));

  const proofCaptions = [
    "[A quiet arrival]",
    "[The practice or the stage]",
    "[Food, shared]",
    "[A room or a detail]",
    "[People at ease]",
    "[The land around]",
    "[A close portrait]",
    "[Evening light]",
  ];

  const tiers = [0, 1, 2].map((index) => ({
    id: newId("tier"),
    name: index === 0 ? "[Biggest option]" : index === 1 ? "[Middle option]" : "[Smallest option]",
    tagline: "[One line on what this option is]",
    discountPercent: defaultDiscountPercent(3, index),
    lines: [] as { id: string; kind: "creative"; label: string; valueUsd: number }[],
  }));

  return [
    tag(
      sec("cover", {
        clientName: "[Client name]",
        kicker: "Prepared for [Client name]",
        headline: "Photo and film for [place or gathering]",
        headlineEmphasis: "[place or gathering]",
        subtitle: "[One specific idea, up to 14 words]",
        heroImage: null,
        proposalDate: todayIsoDate(),
        datesLine: "In Costa Rica 14 Dec to 31 Mar",
      }),
      BOTH,
    ),
    tag(
      sec("noticed", {
        heading: "What I noticed",
        opportunity: "A short honest body of work could give [Client name] [one concrete benefit].",
        gap: {
          headline: "[The gap, for example: Your stay has beautiful rooms but no film of a real morning here]",
          evidence: "[One true, specific sentence from their site, Instagram or press]",
          source: "[Where you saw it, for example: your website homepage, Dec 2026]",
          fill: "[How I fill it, for example: a short film and a stills set of a slow day at the stay, shot alone with one camera and delivered as a content bank]",
        },
        cards: [
          { id: newId("card"), title: "[What makes the place special, in their own words]", body: "" },
          { id: newId("card"), title: "[Where the story thins]", body: "" },
          { id: newId("card"), title: "[Why now]", body: "" },
        ],
      }),
      BOTH,
    ),
    tag(
      sec("objectives", {
        heading: "Objectives",
        statement:
          "The aim of this [film / photo set / story] is to [core purpose], while showing [what is true and special about the place, people or approach], so that [who they want to reach] feel [lasting feeling] before they even arrive.",
        items: [
          {
            id: newId("obj"),
            title: "[Focus 1, up to 4 words]",
            body: "[Message in one line.] People leave with [takeaway].",
          },
          {
            id: newId("obj"),
            title: "[Focus 2]",
            body: "[Message.] They understand [takeaway].",
          },
          {
            id: newId("obj"),
            title: "[Focus 3]",
            body: "[Message.] They feel [takeaway].",
          },
        ],
        closingLine: "If I have misread what matters most, tell me and I will reshape this.",
      }),
      BOTH,
    ),
    tag(
      sec("plan", {
        heading: "What I would film",
        intro: "A small, calm shoot built around [Client name], not a generic content day.",
        datesLabel: "Dates",
        datesBody:
          "I am in [Costa Rica / Panama] from 14 December to 31 March. I could be with you on [date or dates], or I can come on days that suit your calendar.",
        showDates: true,
        dayFlow: "",
        consent:
          "Consent comes first. I agree the no-camera moments with you beforehand, anyone can opt out, and you approve the selection before anything is published.",
        scenes,
      }),
      FULL_ONLY,
    ),
    tag(
      sec("proof", {
        heading: "Work like this",
        images: proofCaptions.map((caption) => ({ alt: caption, caption })),
        videoUrl: "",
        videoMediaId: "",
        portfolioLine: PORTFOLIO_LINE,
      }),
      BOTH,
    ),
    tag(
      sec("projectsGrid", {
        heading: "Recent projects",
        subline: "Tap a tile to open it.",
        tiles: DEFAULT_PROJECT_TILES.map((tile) => ({
          id: newId("tile"),
          kind: tile.kind,
          title: tile.title,
          descriptor: "",
          image: null,
          href: tile.href,
          match: { ...tile.match },
        })),
      }),
      FULL_ONLY,
    ),
    tag(
      sec("about", {
        heading: "About Oracle of Freedom",
        body: "I'm Agota. For more than 10 years I've been photographing and filming the moments people don't pose for: events, communities and wild souls. Photo and film come from one person with one camera, so it stays calm and close. I work consent-first: I ask, I listen, and I respect the no-camera spaces. Oracle of Freedom is my promise: to see you as you really are, and to set that moment free.",
        chips: [
          "10+ years in photo and film",
          "Photo and film, one person",
          "English and Lithuanian (fluent), conversational Spanish",
          "Costa Rica and Panama, 14 Dec to 31 Mar",
        ],
        whatIDo:
          "Retreats and gatherings, festivals and artists, eco-stays and boutique places, portraits and boho elopements.",
        photo: {
          src: "/images/portfolio/agota-red-jacket-camera-at-eye.jpg",
          alt: "Agota holding a camera to her eye.",
        },
      }),
      BOTH,
    ),
    tag(
      sec("workedWith", {
        heading: "Worked with",
        items: ["Bliss Burn", "Sage Farris", "Rewild Festival", "Kliq Collective", "Wild Collective Ireland"].map(
          (name) => ({ id: newId("name"), name, enabled: true }),
        ),
      }),
      BOTH,
    ),
    tag(
      sec("tiers", {
        heading: "Your options",
        intro: "Tailored, from my normal rates.",
        tiers,
        usageLine:
          "Commercial licence for your own marketing is included (website, listings, social). Third-party or paid-ad licensing, resale and exclusivity: agreed separately.",
        deliveryLine: "[window]",
        changesLine: "One round of changes included.",
        balanceLine: "[on delivery / before delivery]",
        footerLine: "Anything outside these options is booked at my normal rates.",
        depositPercent: 50,
        currencyNote: "All prices in USD",
      }),
      BOTH,
    ),
    tag(
      sec("nextStep", {
        heading: "Next step",
        body: "1. A 15-minute call about your goals.\n2. I send a shot list and plan.\n3. I film, edit and deliver myself.",
        ctaLabel: "Book a 15-minute call",
        ctaHref: "mailto:agota@oracleoffreedom.com",
        validUntilLabel: "Offer valid until",
        closingLine: "Thank you for looking. I would love to make this with you.",
        portfolioLine: PORTFOLIO_LINE,
      }),
      BOTH,
    ),
    sec("welcome", { body: "Thank you. Here is the offer in one place, so you can decide with calm." }, false),
    sec("divider", { line: "", image: null }, false),
    sec(
      "howIWork",
      {
        heading: "How I work",
        kicker: "One camera, one storyteller",
        steps: [
          { id: newId("step"), title: "Planning", body: "I lock dates and who needs consent. I come alone with one camera." },
          { id: newId("step"), title: "Filming", body: "I stay light and follow the real rhythm of the day." },
          { id: newId("step"), title: "Editing and delivery", body: "I edit the stills and the film myself, then deliver the files." },
        ],
      },
      false,
    ),
    sec(
      "deliverables",
      {
        heading: "What's included and usage",
        cards: [
          { id: newId("del"), title: "Photographs", accent: "terracotta", items: ["Edited stills", "Files for print and web"] },
          { id: newId("del"), title: "Film", accent: "ember", items: ["One film", "Vertical cuts as agreed"] },
          { id: newId("del"), title: "Handover", accent: "moss", items: ["Delivery in the agreed window"] },
        ],
        outOfScope: "Drone, rush delivery and extra reels are booked separately at my normal rates.",
        usage: "For your site and social channels. Paid ads and third-party licences need a further agreement.",
      },
      false,
    ),
    sharedAddon(false),
    sec("investment", {
      heading: "Investment",
      clientLabel: "For [Client name]",
      packagePriceUsd: 0,
      currencyNote: "USD",
      offerNote: "",
      depositPercent: 50,
      normalRatesLine: "Anything beyond this scope is booked separately at my normal rates.",
      compareRows: [],
    }, false),
    sharedTerms(false),
    sharedPhotosStrip(false),
    sharedReview(false),
    sec("faq", { heading: "FAQ", items: [] }, false),
    sec("video", { heading: "", videoUrl: "", videoMediaId: "", videoCover: null, caption: "" }, false),
    tag(sec("signOff", { intro: "" }), BOTH),
  ];
}

function enforceCap(sections: ProposalSection[], full: boolean) {
  if (!full) return sections;
  const enabled = sections.filter((s) => s.enabled);
  if (enabled.length <= MAX_FULL_SECTIONS) return sections;
  // Prefer disabling optional strips first.
  const optional: ProposalSection["type"][] = ["photos", "addon", "divider", "welcome", "terms"];
  const next = sections.map((s) => ({ ...s }));
  let count = next.filter((s) => s.enabled).length;
  for (const type of optional) {
    if (count <= MAX_FULL_SECTIONS) break;
    const hit = next.find((s) => s.type === type && s.enabled);
    if (hit) {
      hit.enabled = false;
      count -= 1;
    }
  }
  return next;
}

export function builtinTemplates(now = new Date()): ProposalTemplate[] {
  const stamp = now.toISOString();
  return [
    {
      id: NORTE_NOSARA_TEMPLATE_ID,
      name: "Awake style",
      kind: "custom",
      builtin: true,
      createdAt: stamp,
      updatedAt: stamp,
      design: defaultProposalDesign(),
      sections: awakeStyleSections(),
    },
    {
      id: "tmpl_first_email",
      name: "First-email deck",
      kind: "firstEmail",
      builtin: true,
      createdAt: stamp,
      updatedAt: stamp,
      design: defaultProposalDesign(),
      sections: firstEmailSections(),
    },
    {
      id: "tmpl_retreat_hotel",
      name: "Retreat / Hotel",
      kind: "retreat",
      builtin: true,
      createdAt: stamp,
      updatedAt: stamp,
      sections: retreatHotelSections(),
    },
    {
      id: "tmpl_festival_event",
      name: "Festival / Event",
      kind: "festival",
      builtin: true,
      createdAt: stamp,
      updatedAt: stamp,
      sections: festivalEventSections(),
    },
    {
      id: "tmpl_quick_offer",
      name: "Quick Offer",
      kind: "quick",
      builtin: true,
      createdAt: stamp,
      updatedAt: stamp,
      sections: quickOfferSections(),
    },
  ];
}

export function emptyCustomTemplate(name = "New template"): ProposalTemplate {
  const stamp = new Date().toISOString();
  return {
    id: newId("tmpl"),
    name,
    kind: "custom",
    createdAt: stamp,
    updatedAt: stamp,
    sections: quickOfferSections(),
  };
}
