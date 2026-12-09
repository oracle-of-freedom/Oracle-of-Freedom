"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/proposals/confirm-dialog";
import { ToggleControl } from "@/components/proposals/visual-controls";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { eurToUsd, PUBLISHED_RATES, rateById } from "@/lib/proposal-rates";
import {
  clampDiscount,
  computeTier,
  defaultDiscountPercent,
  presetTiers,
  tierIncludedLines,
  tierIssues,
  type RatePresetId,
} from "@/lib/proposal-tiers";
import { newId, type ProposalTier, type TierLine, type TierLineKind, type TiersData } from "@/lib/proposals";

function move<T>(items: T[], index: number, dir: -1 | 1) {
  const next = [...items];
  const target = index + dir;
  if (target < 0 || target >= next.length) return items;
  const [row] = next.splice(index, 1);
  next.splice(target, 0, row!);
  return next;
}

function Stepper({
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix = "",
}: {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        className="min-h-11 min-w-11 rounded-full border border-ink/15 px-3"
        onClick={() => onChange(Math.max(min, value - step))}
        aria-label="Decrease"
      >
        -
      </button>
      <span className="min-w-16 text-center text-sm">
        {value}
        {suffix}
      </span>
      <button
        type="button"
        className="min-h-11 min-w-11 rounded-full border border-ink/15 px-3"
        onClick={() => onChange(Math.min(max, value + step))}
        aria-label="Increase"
      >
        +
      </button>
    </div>
  );
}

function draftIncludes(value: string): string[] | undefined {
  const lines = value.replace(/\r\n/g, "\n").split("\n").slice(0, 4);
  if (!lines.some((line) => line.trim())) return undefined;
  return lines.map((line) => line.slice(0, 200));
}

function cleanIncludes(lines: string[] | undefined): string[] | undefined {
  const next = (lines || []).map((line) => line.trim()).filter(Boolean).slice(0, 4);
  return next.length ? next : undefined;
}

function toStoredTiers(preset: RatePresetId): ProposalTier[] {
  return presetTiers(preset, () => newId("t")).map((tier) => ({
    id: tier.id || newId("tier"),
    name: tier.name,
    tagline: tier.tagline,
    discountPercent: tier.discountPercent,
    lines: tier.lines.map((line) => ({
      id: line.id || newId("line"),
      kind: (line.kind || "creative") as TierLineKind,
      label: line.label,
      valueUsd: line.valueUsd,
      ...(line.note ? { note: line.note } : {}),
    })),
  }));
}

export function TiersFields({
  data,
  onChange,
  showFooter = true,
}: {
  data: TiersData;
  onChange: (data: TiersData) => void;
  showFooter?: boolean;
}) {
  const [pendingPreset, setPendingPreset] = useState<RatePresetId | null>(null);
  const [rateId, setRateId] = useState(PUBLISHED_RATES[0]?.id || "");
  const issues = tierIssues(data.tiers, data.depositPercent, {
    balanceLine: data.balanceLine,
    deliveryLine: data.deliveryLine,
  });

  function setTiers(tiers: ProposalTier[]) {
    onChange({ ...data, tiers });
  }

  function patchTier(index: number, partial: Partial<ProposalTier>) {
    setTiers(data.tiers.map((tier, i) => (i === index ? { ...tier, ...partial } : tier)));
  }

  function addRate(index: number) {
    const rate = rateById(rateId);
    if (!rate) return;
    const line: TierLine = {
      id: newId("line"),
      kind: rate.kind,
      label: rate.label,
      valueUsd: eurToUsd(rate.eur),
      ...(rate.note ? { note: rate.note } : {}),
    };
    patchTier(index, { lines: [...data.tiers[index]!.lines, line] });
  }

  function addCustom(index: number, kind: TierLineKind, label: string) {
    const line: TierLine = { id: newId("line"), kind, label, valueUsd: 0 };
    patchTier(index, { lines: [...data.tiers[index]!.lines, line] });
  }

  return (
    <div id="deck-tiers" className="grid min-w-0 gap-4">
      <p className="text-xs text-ink/55">Tailored, from my normal rates. Lower a discount if you need to. Do not raise a value above the published rate.</p>
      <ToggleControl
        label="Compact cards"
        hint="Clients see the name, two to four included lines, the package price, and what it is worth. The deposit stays in the terms."
        checked={data.compact === true}
        onLabel="On"
        offLabel="Off"
        onChange={(on) => onChange({ ...data, compact: on ? true : undefined })}
      />
      {issues.map((issue) => (
        <p key={issue.id} className="text-sm text-terracotta-ink">
          {issue.message}
        </p>
      ))}
      <div className="flex flex-wrap gap-2">
        {(["stay", "retreat", "festival"] as const).map((preset) => (
          <Button key={preset} type="button" variant="outline" className="min-h-11 capitalize" onClick={() => setPendingPreset(preset)}>
            Load {preset}
          </Button>
        ))}
      </div>
      {data.tiers.map((tier, index) => {
        const quote = computeTier(tier, data.depositPercent);
        return (
          <div key={tier.id} className="grid gap-3 rounded-2xl border border-ink/10 p-3">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" className="min-h-11" onClick={() => setTiers(move(data.tiers, index, -1))}>
                Move up
              </Button>
              <Button type="button" variant="outline" className="min-h-11" onClick={() => setTiers(move(data.tiers, index, 1))}>
                Move down
              </Button>
              {data.tiers.length > 2 ? (
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  onClick={() => setTiers(data.tiers.filter((_, i) => i !== index))}
                >
                  Remove option
                </Button>
              ) : null}
            </div>
            <label className="grid gap-1 text-sm">
              Name
              <Input value={tier.name} onChange={(e) => patchTier(index, { name: e.target.value })} />
            </label>
            <label className="grid gap-1 text-sm">
              Tagline
              <Input value={tier.tagline} onChange={(e) => patchTier(index, { tagline: e.target.value })} />
            </label>
            {data.compact ? (
              <label className="grid gap-1 text-sm">
                Included lines
                <Textarea
                  value={(tier.includes || []).join("\n")}
                  placeholder="One short line each"
                  rows={4}
                  onChange={(e) => patchTier(index, { includes: draftIncludes(e.target.value) })}
                  onBlur={(e) => {
                    const includes = cleanIncludes(draftIncludes(e.currentTarget.value) || []);
                    const current = tier.includes || [];
                    const next = includes || [];
                    const same = next.length === current.length && next.every((line, i) => line === current[i]);
                    if (!same) patchTier(index, { includes });
                  }}
                />
                <span className="text-xs text-ink/55">
                  One line each, two to four. Leave blank to use the line labels as plain included lines.
                  {tierIncludedLines(tier).length
                    ? ` ${tierIncludedLines(tier).length} on the card.`
                    : ""}
                </span>
              </label>
            ) : null}
            {tier.lines.map((line, lineIndex) => (
              <div key={line.id} className="grid gap-2 rounded-xl bg-sand/60 p-3">
                <label className="grid gap-1 text-sm">
                  Line
                  <Input
                    value={line.label}
                    onChange={(e) => {
                      const lines = tier.lines.map((row, i) => (i === lineIndex ? { ...row, label: e.target.value } : row));
                      patchTier(index, { lines });
                    }}
                  />
                </label>
                <p className="text-sm">{line.valueUsd > 0 ? `US$${line.valueUsd.toLocaleString("en-US")}` : "Included"}</p>
                <Stepper
                  value={line.valueUsd}
                  min={0}
                  max={20000}
                  step={1}
                  onChange={(valueUsd) => {
                    const lines = tier.lines.map((row, i) => (i === lineIndex ? { ...row, valueUsd } : row));
                    patchTier(index, { lines });
                  }}
                />
                <button
                  type="button"
                  className="min-h-11 text-left text-sm text-terracotta"
                  onClick={() => patchTier(index, { lines: tier.lines.filter((_, i) => i !== lineIndex) })}
                >
                  Delete line
                </button>
              </div>
            ))}
            <div className="grid gap-2">
              <label className="deck-rate-picker grid min-w-0 gap-1 overflow-hidden text-sm">
                Add from my rates
                <select
                  className="min-h-11 w-full min-w-0 max-w-full rounded-2xl border border-ink/15 bg-white/70 px-3"
                  value={rateId}
                  onChange={(e) => setRateId(e.target.value)}
                >
                  {PUBLISHED_RATES.map((rate) => (
                    <option key={rate.id} value={rate.id}>
                      {rate.label} · US${eurToUsd(rate.eur).toLocaleString("en-US")} from {rate.sourcePage}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" className="min-h-11" onClick={() => addRate(index)}>
                  Add rate
                </Button>
                <Button type="button" variant="outline" className="min-h-11" onClick={() => addCustom(index, "other", "Custom line")}>
                  Custom line
                </Button>
                <Button type="button" variant="outline" className="min-h-11" onClick={() => addCustom(index, "licence", "Included")}>
                  Included line
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  onClick={() => addCustom(index, "travel", "Travel and accommodation")}
                >
                  Travel line
                </Button>
              </div>
            </div>
            <div>
              <p className="mb-1 text-sm">Discount</p>
              <Stepper
                value={tier.discountPercent}
                min={0}
                max={30}
                suffix="%"
                onChange={(discountPercent) => patchTier(index, { discountPercent: clampDiscount(discountPercent) })}
              />
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={tier.priceOverrideUsd != null}
              className="min-h-11 rounded-2xl border border-ink/15 px-3 text-left text-sm"
              onClick={() =>
                patchTier(index, {
                  priceOverrideUsd: tier.priceOverrideUsd != null ? undefined : quote.priceUsd,
                })
              }
            >
              {tier.priceOverrideUsd != null ? "Price set by hand" : "Set price by hand"}
            </button>
            {tier.priceOverrideUsd != null ? (
              <Stepper
                value={tier.priceOverrideUsd}
                min={0}
                max={20000}
                step={10}
                onChange={(priceOverrideUsd) => patchTier(index, { priceOverrideUsd })}
              />
            ) : null}
            <p className="text-sm text-ink/70">
              Value US${quote.valueTotalUsd.toLocaleString("en-US")} · Price US${quote.priceUsd.toLocaleString("en-US")} · Save US$
              {quote.saveUsd.toLocaleString("en-US")} · Deposit US${quote.depositUsd.toLocaleString("en-US")}
            </p>
          </div>
        );
      })}
      {data.tiers.length < 3 ? (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={() =>
            setTiers([
              ...data.tiers,
              {
                id: newId("tier"),
                name: "",
                tagline: "",
                discountPercent: defaultDiscountPercent(data.tiers.length + 1, data.tiers.length),
                lines: [],
              },
            ])
          }
        >
          Add option
        </Button>
      ) : null}
      {showFooter ? (
        <div className="grid gap-3">
          <label className="grid gap-1 text-sm">
            Intro
            <Input value={data.intro} onChange={(e) => onChange({ ...data, intro: e.target.value })} />
          </label>
          <label className="grid gap-1 text-sm">
            Usage
            <Textarea value={data.usageLine} onChange={(e) => onChange({ ...data, usageLine: e.target.value })} />
          </label>
          <label className="grid gap-1 text-sm">
            Delivery
            <Input value={data.deliveryLine} onChange={(e) => onChange({ ...data, deliveryLine: e.target.value })} />
          </label>
          <label className="grid gap-1 text-sm">
            Changes
            <Input value={data.changesLine} onChange={(e) => onChange({ ...data, changesLine: e.target.value })} />
          </label>
          <label className="grid gap-1 text-sm">
            Balance
            <Input value={data.balanceLine} onChange={(e) => onChange({ ...data, balanceLine: e.target.value })} />
          </label>
          <p className="text-sm text-ink/60">{data.currencyNote || "All prices in USD"}</p>
        </div>
      ) : null}
      <ConfirmDialog
        open={pendingPreset != null}
        title="Replace the options?"
        body="This replaces the options on this deck. Names, lines and discounts you typed here will go."
        confirmLabel="Load example"
        confirmTone="default"
        onCancel={() => setPendingPreset(null)}
        onConfirm={() => {
          if (pendingPreset) setTiers(toStoredTiers(pendingPreset));
          setPendingPreset(null);
        }}
      />
    </div>
  );
}
