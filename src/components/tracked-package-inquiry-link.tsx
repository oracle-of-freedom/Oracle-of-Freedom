"use client";

import { Link } from "@/i18n/navigation";
import { trackEvent } from "@/lib/track";
import type { ComponentProps, ReactNode } from "react";

export function TrackedPackageInquiryLink({
  href,
  className,
  locale,
  pageId,
  itemId,
  children,
}: {
  href: ComponentProps<typeof Link>["href"];
  className?: string;
  locale: string;
  pageId?: string;
  itemId: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() => {
        if (pageId) {
          trackEvent({ name: "Package click", props: { page: pageId, item: itemId, locale } });
        }
      }}
    >
      {children}
    </Link>
  );
}
