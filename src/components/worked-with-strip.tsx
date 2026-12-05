import Image from "next/image";
import type { Locale } from "@/i18n/routing";
import type { WorkedWithView } from "@/lib/live-public";
import { publicWorkedWithClients, workedWithLabelForLocale } from "@/lib/worked-with";

export function WorkedWithStrip({
  locale,
  workedWith,
}: {
  locale: Locale;
  workedWith: WorkedWithView;
}) {
  const label = workedWithLabelForLocale(workedWith, locale);
  const clients = publicWorkedWithClients(workedWith);
  return (
    <section className="mx-auto max-w-6xl border-y border-ink/12 px-4 py-14 md:px-6 md:py-20">
      <h2 className="text-center text-[11px] tracking-[0.22em] text-ember uppercase">
        {label}
      </h2>

      <ul className="mt-8 hidden flex-wrap items-center justify-center gap-x-4 gap-y-5 md:flex">
        {clients.map((client, index) => (
          <li key={client.id} className="inline-flex items-center">
            <WorkedWithItem client={client} originalLogos={workedWith.originalLogos} mobile={false} />
            {index < clients.length - 1 ? (
              <span
                aria-hidden="true"
                className="ml-4 inline-block h-[3px] w-[3px] rounded-full bg-ink/28"
              />
            ) : null}
          </li>
        ))}
      </ul>

      <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-4 md:hidden">
        {clients.map((client) => (
          <li key={client.id} className="min-w-0">
            <WorkedWithItem client={client} originalLogos={workedWith.originalLogos} mobile />
          </li>
        ))}
      </ul>
    </section>
  );
}

function WorkedWithItem({
  client,
  originalLogos,
  mobile,
}: {
  client: WorkedWithView["clients"][number];
  originalLogos: boolean;
  mobile: boolean;
}) {
  const logoHeight = mobile ? 12 : 16;
  const logoWidth = logoHeight * 2;
  const logoGap = mobile ? "gap-[5px]" : "gap-[7px]";
  const nameClass = mobile
    ? "text-left text-[16px] leading-snug text-ink/78"
    : "text-center text-[22px] leading-none text-ink/78";
  const content = (
    <span
      className={`inline-flex min-w-0 items-center ${logoGap} transition-colors hover:text-ink`}
    >
      <span
        className={`inline-flex shrink-0 items-center justify-center ${
          mobile ? "w-6" : "w-8"
        }`}
        aria-hidden={client.logoSrc ? undefined : true}
      >
        {client.logoSrc ? (
          <Image
            src={client.logoSrc}
            alt={client.name}
            width={logoWidth}
            height={logoHeight}
            className={`w-auto object-contain ${originalLogos ? "" : "opacity-70 grayscale"}`}
            style={{ height: `${logoHeight}px`, maxWidth: `${logoWidth}px` }}
            unoptimized={client.logoContentType === "image/svg+xml"}
          />
        ) : (
          <span
            className="block"
            style={{ height: `${logoHeight}px`, width: `${logoWidth}px` }}
          />
        )}
      </span>
      <span className={`font-serif ${nameClass}`}>{client.name}</span>
    </span>
  );

  if (!client.url) return content;
  return (
    <a
      href={client.url}
      target="_blank"
      rel="noopener noreferrer"
      className="no-underline"
    >
      {content}
    </a>
  );
}
