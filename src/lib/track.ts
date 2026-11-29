"use client";

import { track } from "@vercel/analytics";

/**
 * Public analytics events and fixed property keys:
 * - "Enquiry sent": { service, locale }
 * - "WhatsApp tap": { placement, locale }
 * - "Email tap": { placement, locale }
 * - "Package click": { page, item, locale }
 * - "Enquire button": { placement, locale }
 * - "Instagram tap": { placement, locale }
 * - "Call booked": { locale }
 * - "Proposal opened": { slug }
 */
export type TrackEvent =
  | { name: "Enquiry sent"; props: { service: string; locale: string } }
  | { name: "WhatsApp tap"; props: { placement: string; locale: string } }
  | { name: "Email tap"; props: { placement: string; locale: string } }
  | { name: "Package click"; props: { page: string; item: string; locale: string } }
  | { name: "Enquire button"; props: { placement: string; locale: string } }
  | { name: "Instagram tap"; props: { placement: string; locale: string } }
  | { name: "Call booked"; props: { locale: string } }
  | { name: "Proposal opened"; props: { slug: string } };

/** Tracking must never break rendering, links, or form submission. */
export function trackEvent(event: TrackEvent) {
  try {
    track(event.name, event.props);
  } catch {
    // Ignore analytics failures on purpose.
  }
}
