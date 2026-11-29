import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { NotificationBell } from "@/components/notification-bell";
import { NotificationPrompt } from "@/components/notification-prompt";
import { OfflineBanner } from "@/components/offline-banner";
import { LanguageToggle } from "@/components/studio-lang";
import { studioCopy } from "@/lib/studio-copy";
import { studioLang } from "@/lib/studio-locale.server";

const sectionIds = [
  { href: "/admin", id: "today" },
  { href: "/admin/presence", id: "presence" },
  { href: "/admin/inquiries", id: "inquiries" },
  { href: "/admin/appointments", id: "appointments" },
  { href: "/admin/calendar", id: "calendar" },
  { href: "/admin/prices", id: "prices" },
  { href: "/admin/content", id: "content" },
  { href: "/admin/proposals", id: "proposals" },
  { href: "/admin/content/journal", id: "journal" },
] as const;

export type StudioSection = (typeof sectionIds)[number]["id"];

function TabIcon({ id }: { id: StudioSection }) {
  const common = { className: "h-4 w-4", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, "aria-hidden": true } as const;
  if (id === "today") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
      </svg>
    );
  }
  if (id === "inquiries") {
    return (
      <svg {...common}>
        <path d="M4 6h16v12H4z" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    );
  }
  if (id === "appointments") {
    return (
      <svg {...common}>
        <path d="M8 4h8v3H8z" />
        <path d="M7 7h10v13H7z" />
        <path d="m9 13 2 2 4-4" />
      </svg>
    );
  }
  if (id === "calendar") {
    return (
      <svg {...common}>
        <path d="M5 5h14v15H5z" />
        <path d="M8 3v4M16 3v4M5 10h14" />
      </svg>
    );
  }
  if (id === "presence") {
    return (
      <svg {...common}>
        <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
        <circle cx="12" cy="10" r="2.2" />
      </svg>
    );
  }
  if (id === "content") {
    return (
      <svg {...common}>
        <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
        <circle cx="9" cy="10" r="1.6" />
        <path d="m4 17 5-4.5 3.5 3 3-2.5L20 17" />
      </svg>
    );
  }
  if (id === "proposals") {
    return (
      <svg {...common}>
        <path d="M7 4h10v16H7z" />
        <path d="M9 8h6M9 12h6M9 16h4" />
      </svg>
    );
  }
  if (id === "journal") {
    return (
      <svg {...common}>
        <path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v12A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5z" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M12 3v18M16 7H9.5a2.5 2.5 0 0 0 0 5H14a2.5 2.5 0 0 1 0 5H7" />
    </svg>
  );
}

export async function AdminHeader({ current, title }: { current: StudioSection; title: string }) {
  const t = studioCopy(await studioLang());
  const links = sectionIds.map((link) => ({
    ...link,
    label: t.nav[link.id],
  }));

  return (
    <>
      <header>
        <div className="flex items-center justify-between gap-3 md:hidden">
          <h1 className="min-w-0 truncate font-serif text-2xl leading-none">{title}</h1>
          <div className="flex shrink-0 items-center gap-2">
            <NotificationBell />
            <LanguageToggle />
            <form action={logout}>
              <button type="submit" className="min-h-11 px-1 text-sm underline underline-offset-4">
                {t.nav.logout}
              </button>
            </form>
          </div>
        </div>
        <div className="hidden md:block">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs tracking-[0.22em] text-ember uppercase">Oracle of Freedom</p>
              <h1 className="mt-2 font-serif text-5xl">{title}</h1>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <div className="flex items-center gap-2">
                <NotificationBell />
                <LanguageToggle />
              </div>
              <form action={logout}>
                <button type="submit" className="text-sm underline underline-offset-4">
                  {t.nav.logout}
                </button>
              </form>
            </div>
          </div>
          {/*
            Nav sits on its own full-width row so the language toggle (min-h-12)
            cannot overlap the last tab (Proposals) when the title row is tight.
          */}
          <nav className="mt-4 flex flex-wrap gap-2" aria-label={t.nav.menu}>
            {links.map((link) => {
              const active = link.id === current;
              return (
                <Link
                  key={link.id}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "rounded-full bg-ink px-4 py-2 text-sm text-sand"
                      : "rounded-full px-4 py-2 text-sm text-ink/80 underline-offset-4 hover:underline"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <OfflineBanner />
      <NotificationPrompt />
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-sand/95 backdrop-blur-md md:hidden"
        style={{ height: "var(--studio-nav)", paddingBottom: "env(safe-area-inset-bottom)" }}
        aria-label={t.nav.menu}
      >
        <ul className="grid h-full grid-cols-9">
          {links.map((link) => {
            const active = link.id === current;
            return (
              <li key={link.id}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "flex h-full min-h-12 flex-col items-center justify-center gap-0.5 text-terracotta-ink"
                      : "flex h-full min-h-12 flex-col items-center justify-center gap-0.5 text-ink/70"
                  }
                >
                  <TabIcon id={link.id} />
                  <span className="max-w-full truncate px-0.5 text-center text-[10px] leading-none">{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
