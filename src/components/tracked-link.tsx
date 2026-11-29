"use client";

import { Link } from "@/i18n/navigation";
import { trackEvent } from "@/lib/track";
import type { ComponentProps, ReactNode } from "react";

export function TrackedLink({
  placement,
  locale,
  className,
  href,
  children,
}: {
  placement: string;
  locale: string;
  className?: string;
  href: ComponentProps<typeof Link>["href"];
  children: ReactNode;
}) {
  return (
    <span onClickCapture={() => trackEvent({ name: "Enquire button", props: { placement, locale } })}>
      <Link href={href} className={className}>
        {children}
      </Link>
    </span>
  );
}
