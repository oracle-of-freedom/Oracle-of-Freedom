# Proposal template format (`.oot.json`)

Oracle of Freedom proposal templates can be exported and imported as JSON files ending in `.oot.json`. This document is for writing a valid file from a brief or PDF without reading the codebase.

## File rules

- JSON object, UTF-8
- Maximum size: **1 MB**
- Required top-level fields: `name`, `kind`, `sections`
- Recommended: `formatVersion` (currently `1`)
- On import the site always assigns a **new** `id` and timestamps. Existing templates are never overwritten.
- Unknown block `type` values are skipped; the importer reports how many blocks were kept vs skipped.
- Image URLs and media ids are kept as-is (no re-upload).

## Top-level object

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `formatVersion` | number | no | Export writes `1`. Newer versions are rejected. |
| `name` | string | yes | Template title |
| `kind` | string | yes | One of: `retreat`, `festival`, `quick`, `firstEmail`, `custom` |
| `deckVersion` | string | no | On a **proposal** only: `full` (10 pages, the default when missing) or `short` (7 pages). Templates do not store this. |
| `sections` | array | yes | Ordered list of blocks (desktop order) |
| `design` | object | no | Page design (margins, columns, cover, colours, backgrounds). Omit to use defaults. |
| `id` | string | no | Ignored on import (new id assigned) |
| `createdAt` / `updatedAt` | ISO string | no | Replaced on import |
| `exportedAt` | ISO string | no | Written by Export; ignored on import |
| `builtin` / `hidden` | boolean | no | Stripped on import |

## Common section fields

Every item in `sections` is an object:

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Stable within the file; regenerated on paste into the editor if missing |
| `type` | string | Block type (see below) |
| `enabled` | boolean | Desktop visibility (default true) |
| `data` | object | Type-specific content |
| `layout` | string | Optional: `stack`, `text`, `textPhoto`, `twoColumn` |
| `headingEmphasis` | string | Optional: `default`, `large`, `xl` |
| `images` | array | Optional extra photos on the block |
| `design` | object | Optional per-block spacing / cards / background |
| `mobile` | object | Phone overrides: `hidden`, `order`, sizes, columns, `background` |
| `versions` | array | Optional `full` and `short`. Missing means the block shows in both deck lengths. A block with `enabled: false` stays off in both. |

### Design colours and backgrounds

Optional on the top-level `design` object (and phone overrides under `design.mobile`). Missing values keep the current Awake sheet look.

**`design.colours`** — hex strings (`#rrggbb`) unless noted:

| Field | Notes |
| --- | --- |
| `pageBg` | Page background |
| `cardBg` | Card / block fill |
| `border` | Card border accent |
| `borderOpacity` | 0–100 |
| `heading` / `text` / `muted` | Typography |
| `accent` | Links, dividers, highlights |
| `buttonBg` / `buttonText` | CTA buttons |

**`design.background`** (also allowed on `section.design.background`):

| Field | Notes |
| --- | --- |
| `kind` | `solid` · `gradient` · `mesh` · `image` · `texture` |
| `solid` | Base fill colour |
| `gradient` | `{ kind: "linear"\|"radial", angle, stops: [{ colour, position }] }` (2–4 stops) |
| `mesh` | `{ colours, seed, softness }` soft blobs; keep `seed` stable |
| `image` | `{ src\|mediaId, overlay, overlayOpacity, focusX, focusY, zoom }` |
| `texture` | `{ enabled, intensity }` light grain |
| `animate` | Slow drift; default false; respects reduced motion |

Phone: `design.mobile.colours` and `design.mobile.background` override desktop field by field.

### Image object

```json
{
  "src": "/images/portfolio/example.jpg",
  "mediaId": "",
  "alt": "Description",
  "caption": "Optional caption",
  "focusX": 50,
  "focusY": 50,
  "zoom": 1
}
```

Use either `src` (public path or absolute URL) or `mediaId` (studio upload UUID). Crop fields are optional.

### Phone (`mobile`) on a section

```json
{
  "hidden": false,
  "order": 2,
  "headingSize": "normal",
  "bodySize": "normal",
  "marginTop": "16px",
  "columns": "1fr"
}
```

`order` is phone-only sort (lower first). Omitting `order` keeps desktop array order on phone.

---

## Block types

### `cover`

```json
{
  "type": "cover",
  "data": {
    "clientName": "Client",
    "kicker": "Prepared for Client",
    "headline": "Project title",
    "subtitle": "",
    "heroImage": null,
    "proposalDate": "2026-11-25"
  }
}
```

### `welcome`

```json
{ "type": "welcome", "data": { "body": "Opening letter…" } }
```

### `noticed`

Optional `gap` opens the block with a full-width card: `headline`, `evidence`, `source`, `fill`. Older decks omit `gap` and render the cards only.

```json
{
  "type": "noticed",
  "data": {
    "heading": "What we noticed",
    "opportunity": "",
    "gap": {
      "headline": "The gap, in a short line",
      "evidence": "One true sentence from their site or press",
      "source": "your website homepage, Dec 2026",
      "fill": "How the work fills that gap"
    },
    "cards": [{ "id": "c1", "title": "Title", "body": "Body" }]
  }
}
```

### `objectives`

```json
{
  "type": "objectives",
  "data": {
    "heading": "Objectives",
    "statement": "The aim of this film is to show the place.",
    "items": [{ "id": "o1", "title": "Focus", "body": "They feel welcome." }],
    "closingLine": "If I have misread what matters most, tell me and I will reshape this."
  }
}
```

On a short deck the numbered items are hidden. The statement and closing line stay.

### `projectsGrid`

Recent projects. Up to 24 tiles. Prefer a reference: `sourceId` is a portfolio image id or `film:<video id>`. Leave `titleOverride` blank to use the live credit title. Older tiles may still store `title`, `descriptor`, `href`, `image`, and `match`. A tile whose `sourceId` no longer resolves is hidden on the live deck.

```json
{
  "type": "projectsGrid",
  "versions": ["full"],
  "data": {
    "heading": "Recent projects",
    "subline": "Tap a tile to open it.",
    "tiles": [
      {
        "id": "t1",
        "kind": "photos",
        "title": "Rewild Festival photography",
        "descriptor": "Costa Rica",
        "href": "https://oracleoffreedom.com/portfolio",
        "image": { "src": "/images/portfolio/example.jpg", "alt": "Rewild Festival photography" },
        "sourceId": "gallery-image-id",
        "titleOverride": "",
        "match": { "client": "Rewild", "service": "festivals" }
      }
    ]
  }
}
```

### `about`

```json
{
  "type": "about",
  "data": {
    "heading": "About Oracle of Freedom",
    "body": "I'm Agota. For more than 10 years I've been photographing and filming the moments people don't pose for.",
    "chips": ["10+ years in photo and film"],
    "whatIDo": "Retreats and gatherings, festivals and artists.",
    "photo": { "src": "/images/portfolio/agota-red-jacket-camera-at-eye.jpg", "alt": "Agota holding a camera to her eye." }
  }
}
```

### `workedWith`

Names, logos, and links come from Content, Worked with. Store only the heading and `hiddenIds` (client ids hidden on this deck). Older decks may still have `items`. Those names are matched once to the shared list.

```json
{
  "type": "workedWith",
  "data": {
    "heading": "Worked with",
    "hiddenIds": ["client-id-to-hide"]
  }
}
```

On a short deck, About and Worked with share one page.

### `tiers`

Your options. Replaces the single package price on a first-email deck. `investment` stays for the other templates. Prices are whole US dollars. `discountPercent` is 0 to 30. `priceOverrideUsd` is optional.

```json
{
  "type": "tiers",
  "data": {
    "heading": "Your options",
    "intro": "Tailored, from my normal rates.",
    "depositPercent": 50,
    "currencyNote": "All prices in USD",
    "usageLine": "Commercial licence for your own marketing is included.",
    "deliveryLine": "Photos in 1 to 2 weeks.",
    "changesLine": "One round of changes included.",
    "balanceLine": "Balance on delivery.",
    "footerLine": "Anything outside these options is booked at my normal rates.",
    "tiers": [
      {
        "id": "tier1",
        "name": "One day",
        "tagline": "A calm content day.",
        "discountPercent": 10,
        "lines": [{ "id": "l1", "kind": "creative", "label": "Stay day, photo and video", "valueUsd": 963 }]
      }
    ]
  }
}
```

Line `kind` is one of: `creative`, `licence`, `gear`, `travel`, `rush`, `addon`, `other`. A line value of 0 renders as Included.

### Cover dates line

`cover.data.datesLine` is optional and shows only on the 7 page version.

### Next step portfolio line

`nextStep.data.portfolioLine` is optional. When set, the portfolio sentence sits on the last page.

### `divider`

```json
{ "type": "divider", "data": { "line": "", "image": null } }
```

### `plan`

Dates, scenes and day flow. See an exported retreat template for a full example.

### `proof`

Photo grid + optional video + portfolio line.

### `howIWork` / `deliverables` / `addon` / `investment` / `terms` / `review` / `nextStep` / `signOff`

Existing commercial blocks. Prefer exporting a starter template and editing those `data` objects.

### `text`

```json
{ "type": "text", "data": { "heading": "Heading", "body": "Paragraphs…" } }
```

### `photos`

```json
{ "type": "photos", "data": { "heading": "", "images": [] } }
```

### `faq`

Accordion of Q&A. Expanded in print/PDF.

```json
{
  "type": "faq",
  "enabled": true,
  "data": {
    "heading": "FAQ",
    "items": [
      { "id": "faq1", "question": "What’s included?", "answer": "Two days on site…" }
    ]
  }
}
```

### `video`

Standalone film card (portfolio film or pasted link + cover).

```json
{
  "type": "video",
  "data": {
    "heading": "Film",
    "videoUrl": "https://www.youtube.com/watch?v=…",
    "videoMediaId": "",
    "videoCover": { "src": "/images/…", "alt": "Still" },
    "caption": ""
  }
}
```

### `quote`

Large pull quote.

```json
{
  "type": "quote",
  "data": {
    "quote": "Working with Agota felt calm and clear.",
    "name": "Alex",
    "role": "Creative director",
    "image": null
  }
}
```

### `gallery`

Photo grid with 2, 3 or 4 columns.

```json
{
  "type": "gallery",
  "data": {
    "heading": "Gallery",
    "columns": 3,
    "images": [{ "src": "/images/…", "alt": "Still" }]
  }
}
```

### `timeline`

Itinerary / schedule. Vertical on phone.

```json
{
  "type": "timeline",
  "data": {
    "heading": "Schedule",
    "items": [
      { "id": "t1", "when": "Day 1 · 09:00", "title": "Arrival", "body": "Welcome and briefing." }
    ]
  }
}
```

### `cta`

Heading, short text, one or two buttons.

```json
{
  "type": "cta",
  "data": {
    "heading": "Ready?",
    "body": "Reply to lock the dates.",
    "buttons": [
      { "id": "b1", "label": "Reply to confirm", "href": "mailto:agota@oracleoffreedom.com" }
    ]
  }
}
```

### `columns`

Two or three columns (heading, text, optional image each).

```json
{
  "type": "columns",
  "data": {
    "heading": "Two paths",
    "columnCount": 2,
    "columns": [
      { "id": "col1", "heading": "Option A", "body": "…", "image": null },
      { "id": "col2", "heading": "Option B", "body": "…", "image": null }
    ]
  }
}
```

---

## Full example

```json
{
  "formatVersion": 1,
  "name": "Sample retreat outline",
  "kind": "retreat",
  "sections": [
    {
      "id": "sec-cover",
      "type": "cover",
      "enabled": true,
      "data": {
        "clientName": "Norte Nosara",
        "kicker": "Prepared for Norte Nosara",
        "headline": "Visual story for the 2027 retreat",
        "subtitle": "",
        "heroImage": null,
        "proposalDate": "2026-11-25"
      }
    },
    {
      "id": "sec-welcome",
      "type": "welcome",
      "enabled": true,
      "data": {
        "body": "Thank you for the brief. Here is a clear plan for the days on site."
      }
    },
    {
      "id": "sec-timeline",
      "type": "timeline",
      "enabled": true,
      "data": {
        "heading": "On-site flow",
        "items": [
          {
            "id": "t1",
            "when": "Friday",
            "title": "Arrival + portraits",
            "body": "Soft light sessions around the villa."
          },
          {
            "id": "t2",
            "when": "Saturday",
            "title": "Group + detail stills",
            "body": "Movement, food, and place."
          }
        ]
      },
      "mobile": { "order": 2 }
    },
    {
      "id": "sec-faq",
      "type": "faq",
      "enabled": true,
      "data": {
        "heading": "FAQ",
        "items": [
          {
            "id": "f1",
            "question": "When do we see selects?",
            "answer": "A first gallery within two weeks of the shoot."
          }
        ]
      }
    },
    {
      "id": "sec-cta",
      "type": "cta",
      "enabled": true,
      "data": {
        "heading": "Next step",
        "body": "Reply to confirm the dates and deposit.",
        "buttons": [
          {
            "id": "b1",
            "label": "Reply to confirm",
            "href": "mailto:agota@oracleoffreedom.com"
          }
        ]
      }
    },
    {
      "id": "sec-sign",
      "type": "signOff",
      "enabled": true,
      "data": { "intro": "" }
    }
  ]
}
```

Import via **Templates → Import template**, or drop the file onto the Import button. Export from any template editor with **Export** (downloads `<name>.oot.json`).

## First-email deck example

`kind` is `firstEmail`. Section `versions` decide the 10 page and 7 page sets. A proposal created from this template stores `deckVersion` (`full` or `short`). The template file itself does not.

```json
{
  "formatVersion": 1,
  "name": "First-email deck",
  "kind": "firstEmail",
  "sections": [
    {
      "id": "sec-cover",
      "type": "cover",
      "enabled": true,
      "versions": ["full", "short"],
      "data": {
        "clientName": "[Client name]",
        "kicker": "Prepared for [Client name]",
        "headline": "Photo and film for [place or gathering]",
        "headlineEmphasis": "[place or gathering]",
        "subtitle": "[One specific idea, up to 14 words]",
        "datesLine": "In Costa Rica 14 Dec to 31 Mar",
        "heroImage": null,
        "proposalDate": "2026-12-05"
      }
    },
    {
      "id": "sec-noticed",
      "type": "noticed",
      "enabled": true,
      "versions": ["full", "short"],
      "data": {
        "heading": "What I noticed",
        "gap": {
          "headline": "[The gap]",
          "evidence": "[One true, specific sentence]",
          "source": "[Where you saw it]",
          "fill": "[How I fill it]"
        },
        "opportunity": "A short honest body of work could give [Client name] [one concrete benefit].",
        "cards": [{ "id": "c1", "title": "[What makes the place special]", "body": "" }]
      }
    },
    {
      "id": "sec-objectives",
      "type": "objectives",
      "enabled": true,
      "versions": ["full", "short"],
      "data": {
        "heading": "Objectives",
        "statement": "The aim of this film is to show what is true about the place.",
        "items": [{ "id": "o1", "title": "[Focus 1]", "body": "[Message in one line.]" }],
        "closingLine": "If I have misread what matters most, tell me and I will reshape this."
      }
    },
    {
      "id": "sec-plan",
      "type": "plan",
      "enabled": true,
      "versions": ["full"],
      "data": { "heading": "What I would film", "intro": "", "datesLabel": "Dates", "datesBody": "", "scenes": [], "consent": "Consent comes first." }
    },
    {
      "id": "sec-proof",
      "type": "proof",
      "enabled": true,
      "versions": ["full", "short"],
      "data": {
        "heading": "Work like this",
        "portfolioLine": "You can see my work here: https://oracleoffreedom.com/portfolio",
        "images": [],
        "video": null
      }
    },
    {
      "id": "sec-projects",
      "type": "projectsGrid",
      "enabled": true,
      "versions": ["full"],
      "data": { "heading": "Recent projects", "subline": "Tap a tile to open it.", "tiles": [] }
    },
    {
      "id": "sec-about",
      "type": "about",
      "enabled": true,
      "versions": ["full", "short"],
      "data": {
        "heading": "About Oracle of Freedom",
        "body": "I'm Agota. Photo and film come from one person with one camera.",
        "chips": ["Costa Rica and Panama, 14 Dec to 31 Mar"],
        "whatIDo": "Retreats and gatherings, festivals and artists.",
        "photo": { "src": "/images/portfolio/agota-red-jacket-camera-at-eye.jpg", "alt": "Agota holding a camera to her eye." }
      }
    },
    {
      "id": "sec-names",
      "type": "workedWith",
      "enabled": true,
      "versions": ["full", "short"],
      "data": {
        "heading": "Worked with",
        "items": [
          { "id": "w1", "name": "Bliss Burn", "enabled": true },
          { "id": "w2", "name": "Sage Farris", "enabled": true },
          { "id": "w3", "name": "Rewild Festival", "enabled": true },
          { "id": "w4", "name": "Kliq Collective", "enabled": true },
          { "id": "w5", "name": "Wild Collective Ireland", "enabled": true }
        ]
      }
    },
    {
      "id": "sec-tiers",
      "type": "tiers",
      "enabled": true,
      "versions": ["full", "short"],
      "data": {
        "heading": "Your options",
        "intro": "Tailored, from my normal rates.",
        "depositPercent": 50,
        "currencyNote": "All prices in USD",
        "usageLine": "Commercial licence for your own marketing is included (website, listings, social).",
        "deliveryLine": "[window]",
        "changesLine": "One round of changes included.",
        "balanceLine": "[on delivery / before delivery]",
        "footerLine": "Anything outside these options is booked at my normal rates.",
        "tiers": []
      }
    },
    {
      "id": "sec-next",
      "type": "nextStep",
      "enabled": true,
      "versions": ["full", "short"],
      "data": {
        "heading": "Next step",
        "body": "1. A 15-minute call about your goals.",
        "closingLine": "Thank you for looking. I would love to make this with you.",
        "ctaLabel": "Book a 15-minute call",
        "ctaHref": "mailto:agota@oracleoffreedom.com",
        "validUntilLabel": "Offer valid until",
        "portfolioLine": "You can see my work here: https://oracleoffreedom.com/portfolio"
      }
    },
    { "id": "sec-sign", "type": "signOff", "enabled": true, "versions": ["full", "short"], "data": { "intro": "" } }
  ]
}
```
