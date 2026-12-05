import type { DeckVersion, Proposal, ProposalSection } from "@/lib/proposals";

export function resolveDeckVersion(proposal: { deckVersion?: DeckVersion }): DeckVersion {
  return proposal.deckVersion === "short" ? "short" : "full";
}

export function sectionVisibleInDeck(
  section: { enabled: boolean; versions?: DeckVersion[] },
  version: DeckVersion,
) {
  if (!section.enabled) return false;
  if (!section.versions || section.versions.length === 0) return true;
  return section.versions.includes(version);
}

export type DeckPage = {
  id: string;
  sections: ProposalSection[];
};

/**
 * Pages actually rendered.
 * Sign-off sits on the next-step page.
 * In the short version, About and Worked with share one page.
 */
export function deckPages(proposal: Proposal): DeckPage[] {
  const version = resolveDeckVersion(proposal);
  const visible = proposal.sections.filter((section) => sectionVisibleInDeck(section, version));
  const pages: DeckPage[] = [];
  let index = 0;
  while (index < visible.length) {
    const current = visible[index]!;
    const next = visible[index + 1];
    if (
      version === "short" &&
      next &&
      ((current.type === "about" && next.type === "workedWith") ||
        (current.type === "workedWith" && next.type === "about"))
    ) {
      pages.push({ id: `${current.id}-${next.id}`, sections: [current, next] });
      index += 2;
      continue;
    }
    if (current.type === "nextStep" && next?.type === "signOff") {
      pages.push({ id: current.id, sections: [current, next] });
      index += 2;
      continue;
    }
    if (current.type === "signOff" && pages.length) {
      pages[pages.length - 1]!.sections.push(current);
      index += 1;
      continue;
    }
    pages.push({ id: current.id, sections: [current] });
    index += 1;
  }
  return pages;
}

export function countWords(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function withClientName(proposal: Proposal, clientName: string): Proposal {
  const sections = proposal.sections.map((section) => {
    if (section.type === "cover") {
      const previousKicker = `Prepared for ${proposal.clientName}`;
      const keepCustom =
        section.data.kicker.trim() !== "" &&
        section.data.kicker !== previousKicker &&
        section.data.kicker !== "Prepared for [Client name]";
      return {
        ...section,
        data: {
          ...section.data,
          clientName,
          kicker: keepCustom ? section.data.kicker : section.data.kicker.trim() ? `Prepared for ${clientName}` : "",
        },
      };
    }
    if (section.type === "investment") {
      return { ...section, data: { ...section.data, clientLabel: `For ${clientName}` } };
    }
    return section;
  });
  return { ...proposal, clientName, sections };
}

/** Where a warning should scroll in the deck setup panel. */
export function warningAnchor(id: string) {
  if (id === "lead-gap" || id.startsWith("gap")) return "deck-gap";
  if (id === "client-name" || id === "cover-placeholders") return "deck-client";
  if (id.includes("objectives")) return "deck-objectives";
  if (id.includes("plan") || id === "scenes") return "deck-scenes";
  if (id.startsWith("tier")) return "deck-tiers";
  if (id === "valid-until") return "deck-valid";
  if (id === "portfolio-line" || id.includes("proof")) return "deck-warnings";
  return "deck-warnings";
}
