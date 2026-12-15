import { Link } from "@/i18n/navigation";
import { StayDateChips } from "@/components/stay-date-chips";
import { getCopy } from "@/content";
import { getSettings } from "@/lib/offers";
import { calendarToday, studioTimeZone } from "@/lib/calendar-config";
import { readCalendarConfig } from "@/lib/calendar-config-store";
import {
  placeDetail,
  placeTitle,
  shortWhen,
  visibleStays,
} from "@/lib/presence";
import type { Locale } from "@/i18n/routing";

export async function StayBanners({
  locale,
  tone,
  showElsewhere = true,
}: {
  locale: Locale;
  tone: "photo" | "page" | "peach";
  showElsewhere?: boolean;
}) {
  const copy = getCopy(locale).home;
  const [stored, config] = await Promise.all([getSettings(), readCalendarConfig()]);
  const stays = visibleStays(stored.stays, calendarToday(studioTimeZone(config)));
  if (stays.length === 0) return null;
  const [featured, ...later] = stays;
  const onPhoto = tone === "photo";
  const warm = tone === "peach";
  const bannerClass = onPhoto
    ? "flex items-center justify-between gap-3 rounded-2xl bg-[#d6d1c9]/60 px-3 py-2 text-ink shadow-sm backdrop-blur-md md:px-4 md:py-2.5"
    : warm
      ? "flex items-center justify-between gap-3 rounded-2xl bg-terracotta/10 px-3 py-2 text-ink ring-1 ring-terracotta/30 backdrop-blur-sm md:px-4 md:py-2.5"
      : "flex items-center justify-between gap-3 rounded-2xl bg-white/55 px-3 py-2 text-ink shadow-sm backdrop-blur-sm md:px-4 md:py-2.5";
  const placeClass = onPhoto
    ? "font-serif text-xl leading-tight text-ink md:text-2xl"
    : warm
      ? "font-serif text-xl leading-tight text-terracotta md:text-2xl"
      : "font-serif text-xl leading-tight md:text-2xl";
  const whenClass = onPhoto
    ? "mt-0.5 text-xs font-medium text-ink/80 md:text-sm"
    : warm
      ? "mt-0.5 text-xs font-medium text-terracotta md:text-sm"
      : "mt-0.5 text-xs font-medium md:text-sm";
  const detailClass = onPhoto ? "text-sm text-ink/70" : "text-sm text-ink/70";
  const buttonClass =
    "inline-flex shrink-0 items-center rounded-full bg-terracotta px-3 py-2 text-xs font-medium text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#9a4522] hover:shadow-[0_12px_25px_-10px_rgba(140,62,30,0.7)] active:scale-95 md:px-4 md:py-2.5 md:text-sm";
  const chipClass = onPhoto
    ? "rounded-full bg-[#d6d1c9]/55 px-3 py-1 text-sm text-ink backdrop-blur-md"
    : warm
      ? "rounded-full bg-terracotta/10 px-3 py-1 text-sm text-terracotta ring-1 ring-terracotta/30 backdrop-blur-sm"
      : "rounded-full bg-white/45 px-3 py-1 text-sm text-ink shadow-sm backdrop-blur-sm";
  const moreClass = onPhoto
    ? "rounded-full border border-white/55 bg-ink/35 px-3 py-1 text-sm text-sand backdrop-blur-md"
    : warm
      ? "rounded-full border border-terracotta/40 bg-terracotta/10 px-3 py-1 text-sm text-terracotta"
      : "rounded-full border border-ink/20 bg-white/45 px-3 py-1 text-sm text-ink";
  const elsewhereClass = onPhoto
    ? "max-w-xl text-sm leading-relaxed text-sand underline decoration-white/40 underline-offset-4"
    : "max-w-xl text-sm leading-relaxed text-ink underline decoration-ink/30 underline-offset-4";

  const several = featured.countries.length > 1;
  const joinedPlace = featured.countries.map((code) => placeTitle(locale, featured, code)).join(" & ");

  return (
    <div className="mt-5 grid max-w-xl gap-3">
      <div className="grid gap-2">
        {several ? (
          <div className={bannerClass}>
            <div className="min-w-0">
              <p className={placeClass}>{joinedPlace}</p>
              <p className={whenClass}>{shortWhen(locale, featured.starts, featured.ends)}</p>
            </div>
            <Link
              href={{
                pathname: "/inquire",
                query: { place: joinedPlace, from: featured.starts, to: featured.ends },
                hash: "form",
              }}
              className={buttonClass}
            >
              {copy.bookDates}
            </Link>
          </div>
        ) : (
          featured.countries.map((code) => (
            <div key={code} className={bannerClass}>
              <div className="min-w-0">
                <p className={placeClass}>{placeTitle(locale, featured, code)}</p>
                {placeDetail(locale, featured, code) ? (
                  <p className={detailClass}>{placeDetail(locale, featured, code)}</p>
                ) : null}
                <p className={whenClass}>{shortWhen(locale, featured.starts, featured.ends)}</p>
              </div>
              <Link
                href={{
                  pathname: "/inquire",
                  query: { place: placeTitle(locale, featured, code), from: featured.starts, to: featured.ends },
                  hash: "form",
                }}
                className={buttonClass}
              >
                {copy.bookDates}
              </Link>
            </div>
          ))
        )}
      </div>
      {later.length > 0 ? (
        <StayDateChips
          chips={later
            .flatMap((stay) => stay.countries.map((code) => ({ stay, code })))
            .map(({ stay, code }, index) => ({
              key: `${stay.id}-${code}`,
              place: placeTitle(locale, stay, code),
              from: stay.starts,
              to: stay.ends,
              when: shortWhen(locale, stay.starts, stay.ends),
              prefix: index === 0 ? copy.next : copy.after,
            }))}
          chipClass={chipClass}
          moreClass={moreClass}
          more={copy.showMore}
          less={copy.showLess}
        />
      ) : null}
      {showElsewhere ? (
        <Link href={{ pathname: "/inquire", hash: "form" }} className={elsewhereClass}>
          {copy.elsewhere}
        </Link>
      ) : null}
    </div>
  );
}
