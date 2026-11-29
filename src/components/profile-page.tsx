import Image from "next/image";
import { OmMark } from "@/components/om-mark";
import { ProfilePdfButton } from "@/components/profile-pdf-button";
import type { Locale } from "@/i18n/routing";
import { settings, whatsappHref } from "@/lib/content";
import { profileUi } from "@/lib/profile";
import type { ProfileView } from "@/lib/profile-view";

export function ProfilePageView({
  locale,
  view,
  siteUrl,
  portfolioUrl,
  qrDataUrl,
}: {
  locale: Locale;
  view: ProfileView;
  siteUrl: string;
  portfolioUrl: string;
  qrDataUrl: string;
}) {
  const ui = profileUi(locale);
  const host = siteUrl.replace(/^https?:\/\//, "");

  return (
    <div className="profile-doc mx-auto max-w-[210mm] bg-sand px-4 py-8 text-ink md:px-6 md:py-10">
      <div className="profile-toolbar mb-6 flex justify-end">
        <ProfilePdfButton label={ui.downloadPdf} />
      </div>

      <header className="profile-block flex items-start gap-3 border-b border-ink/10 pb-4">
        <OmMark className="h-11 w-11 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="font-serif text-2xl leading-none md:text-[1.75rem]">{ui.brand}</p>
          <p className="mt-1.5 text-[11px] font-medium tracking-[0.18em] text-ember uppercase">
            {ui.founder}
          </p>
          {view.positioning ? (
            <p className="mt-2 text-sm leading-snug text-ink/75">{view.positioning}</p>
          ) : null}
        </div>
      </header>

      {view.bio || view.portrait ? (
        <section className="profile-block mt-4 grid gap-4 border-b border-ink/10 pb-4 sm:grid-cols-[1fr_auto] sm:items-start">
          {view.bio ? (
            <p className="text-[13px] leading-relaxed text-ink/85 md:text-sm">{view.bio}</p>
          ) : (
            <span />
          )}
          {view.portrait ? (
            <figure className="profile-portrait mx-auto w-20 shrink-0 sm:mx-0">
              <Image
                src={view.portrait.src}
                alt={view.portrait.alt}
                width={view.portrait.width}
                height={view.portrait.height}
                className="aspect-square h-20 w-20 rounded-full object-cover"
                sizes="80px"
                placeholder={view.portrait.blur ? "blur" : "empty"}
                blurDataURL={view.portrait.blur || undefined}
              />
            </figure>
          ) : null}
        </section>
      ) : null}

      {view.photos.length > 0 ? (
        <section className="profile-block mt-4 border-b border-ink/10 pb-4">
          <ul className="grid grid-cols-4 gap-2">
            {view.photos.map((photo) => (
              <li key={photo.id} className="min-w-0">
                <figure>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    className="profile-strip-img aspect-[4/5] w-full rounded-sm object-cover"
                    sizes="(max-width: 640px) 22vw, 45mm"
                    placeholder={photo.blur ? "blur" : "empty"}
                    blurDataURL={photo.blur || undefined}
                  />
                  {photo.caption ? (
                    <figcaption className="mt-1 line-clamp-2 text-[9px] leading-tight text-ink/55">
                      {photo.caption}
                    </figcaption>
                  ) : null}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {view.services.length > 0 ? (
        <section className="profile-block mt-4 border-b border-ink/10 pb-4">
          <h2 className="text-[11px] font-medium tracking-[0.2em] text-ember uppercase">
            {ui.whatIOffer}
          </h2>
          <ul className="mt-2 space-y-2">
            {view.services.map((service) => (
              <li key={service.id} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5">
                <p className="font-serif text-[15px] leading-tight">{service.name}</p>
                {service.fromPrice ? (
                  <p className="text-right text-[12px] whitespace-nowrap text-ink/70">
                    {service.fromPrice}
                  </p>
                ) : null}
                {service.description ? (
                  <p className="col-span-2 text-[11px] leading-snug text-ink/65">{service.description}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {view.workedWith.length > 0 ? (
        <section className="profile-block mt-4 border-b border-ink/10 pb-4">
          <h2 className="text-[11px] font-medium tracking-[0.2em] text-ember uppercase">
            {ui.workedWith}
          </h2>
          <ul className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
            {view.workedWith.map((client, index) => (
              <li key={client.id} className="inline-flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  {client.logoSrc ? (
                    <Image
                      src={client.logoSrc}
                      alt=""
                      width={28}
                      height={14}
                      className={`h-3.5 w-auto object-contain ${view.workedWithOriginalLogos ? "" : "opacity-70 grayscale"}`}
                      unoptimized={client.logoContentType === "image/svg+xml"}
                      aria-hidden
                    />
                  ) : null}
                  <span className="font-serif text-[14px] leading-none text-ink/78">{client.name}</span>
                </span>
                {index < view.workedWith.length - 1 ? (
                  <span aria-hidden className="inline-block h-[3px] w-[3px] rounded-full bg-ink/28" />
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {view.testimonials.length > 0 ? (
        <section className="profile-block mt-4 border-b border-ink/10 pb-4">
          <h2 className="text-[11px] font-medium tracking-[0.2em] text-ember uppercase">
            {ui.kindWords}
          </h2>
          <ul className="mt-2 space-y-3">
            {view.testimonials.map((item) => (
              <li key={item.id}>
                <blockquote className="font-quote text-[14px] leading-snug text-ink/85 italic">
                  “{item.quote[locale] || item.quote.en}”
                </blockquote>
                <p className="mt-1 text-[11px] text-ink/60">
                  {[item.name, item.shoot?.[locale] || item.shoot?.en].filter(Boolean).join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {view.terms ? (
        <p className="profile-block mt-3 text-[11px] leading-snug text-ink/60">{view.terms}</p>
      ) : null}

      <section className="profile-block mt-4 grid grid-cols-[1fr_auto] items-end gap-4 border-t border-ink/10 pt-4">
        <div className="min-w-0 space-y-1 text-[12px] leading-snug">
          <h2 className="text-[11px] font-medium tracking-[0.2em] text-ember uppercase">{ui.contact}</h2>
          <p>
            <span className="text-ink/55">{ui.email}: </span>
            <a href={`mailto:${settings.email}`} className="underline-offset-2 hover:underline">
              {settings.email}
            </a>
          </p>
          <p>
            <span className="text-ink/55">{ui.whatsapp}: </span>
            <a
              href={whatsappHref("")}
              className="underline-offset-2 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {settings.whatsappDisplay}
            </a>
          </p>
          <p>
            <span className="text-ink/55">{ui.website}: </span>
            <a href={siteUrl} className="underline-offset-2 hover:underline">
              {host}
            </a>
          </p>
          {view.showInstagram ? (
            <p>
              <span className="text-ink/55">{ui.instagram}: </span>
              <a
                href={settings.instagramUrl}
                className="underline-offset-2 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                @{settings.instagram}
              </a>
            </p>
          ) : null}
        </div>
        <figure className="profile-qr shrink-0 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt="" width={72} height={72} className="mx-auto h-[72px] w-[72px]" />
          <figcaption className="mt-1 text-[9px] tracking-wide text-ink/55 uppercase">
            <a href={portfolioUrl} className="no-underline">
              {ui.portfolioQr}
            </a>
          </figcaption>
        </figure>
      </section>
    </div>
  );
}
