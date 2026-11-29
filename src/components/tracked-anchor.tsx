"use client";

import { trackEvent } from "@/lib/track";

type TapEvent = "Email tap" | "Instagram tap" | "WhatsApp tap";

export function TrackedAnchor({
  href,
  className,
  children,
  eventName,
  placement,
  locale,
  rel,
  target,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  eventName: TapEvent;
  placement: string;
  locale: string;
  rel?: string;
  target?: string;
}) {
  return (
    <a
      href={href}
      className={className}
      rel={rel}
      target={target}
      onClick={() => {
        trackEvent({ name: eventName, props: { placement, locale } });
      }}
    >
      {children}
    </a>
  );
}
