"use client";

import { Input, Label } from "@/components/ui/input";
import { LIMITS, PHOTO_SERVICE_IDS, type PhotoCredit } from "@/lib/live-content";
import {
  formatPhotoCreditLine,
  PHOTO_SERVICE_STUDIO_LABELS,
  type PhotoServiceId,
} from "@/lib/photo-credit";
import type { StudioLang } from "@/lib/studio-locale";

export type CreditFieldCopy = {
  creditTitle: string;
  creditHelp: string;
  creditLocation: string;
  creditLocationHelp: string;
  creditClient: string;
  creditClientHelp: string;
  creditService: string;
  creditServiceNone: string;
  creditPreview: string;
  creditPreviewEmpty: string;
};

/** Location, client and service fields shared by photo and film captions. */
export function CreditFields({
  credit,
  setCredit,
  idPrefix,
  lang,
  copy,
  revision = 0,
}: {
  credit: PhotoCredit;
  setCredit: (next: PhotoCredit) => void;
  idPrefix: string;
  lang: StudioLang;
  copy: CreditFieldCopy;
  /** Bumps after a save so the service menu shows the value that was stored. */
  revision?: number;
}) {
  const preview = formatPhotoCreditLine(credit, lang === "es" ? "es" : "en");
  const serviceLabels = PHOTO_SERVICE_STUDIO_LABELS[lang];

  return (
    <div className="space-y-4 rounded-2xl bg-clay/40 p-4">
      <div>
        <p className="text-sm font-medium">{copy.creditTitle}</p>
        <p className="mt-1 text-sm text-ink/60">{copy.creditHelp}</p>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-location`}>{copy.creditLocation}</Label>
        <Input
          id={`${idPrefix}-location`}
          name="creditLocation"
          maxLength={LIMITS.location}
          value={credit.location}
          onChange={(event) => setCredit({ ...credit, location: event.target.value })}
        />
        <p className="mt-1 text-xs text-ink/55">{copy.creditLocationHelp}</p>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-client`}>{copy.creditClient}</Label>
        <Input
          id={`${idPrefix}-client`}
          name="creditClient"
          maxLength={LIMITS.client}
          value={credit.client}
          onChange={(event) => setCredit({ ...credit, client: event.target.value })}
        />
        <p className="mt-1 text-xs text-ink/55">{copy.creditClientHelp}</p>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-service`}>{copy.creditService}</Label>
        <select
          key={`${idPrefix}-service-${revision}`}
          id={`${idPrefix}-service`}
          name="creditService"
          value={credit.service}
          onChange={(event) =>
            setCredit({
              ...credit,
              service: (PHOTO_SERVICE_IDS as readonly string[]).includes(event.target.value)
                ? (event.target.value as PhotoServiceId)
                : "",
            })
          }
          className="h-12 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 text-base"
        >
          <option value="">{copy.creditServiceNone}</option>
          {PHOTO_SERVICE_IDS.map((id) => (
            <option key={id} value={id}>
              {serviceLabels[id]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <p className="text-xs tracking-[0.18em] text-ink/50 uppercase">{copy.creditPreview}</p>
        <p className="mt-1 text-sm text-ink/70">{preview || copy.creditPreviewEmpty}</p>
      </div>
    </div>
  );
}
