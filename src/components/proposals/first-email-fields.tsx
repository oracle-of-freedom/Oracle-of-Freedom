"use client";

import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { countWords } from "@/lib/proposal-deck";
import { newId, type AboutData, type NoticedGap, type ObjectivesData, type WorkedWithData } from "@/lib/proposals";

export function WordCount({ text, limit }: { text: string; limit: number }) {
  const count = countWords(text);
  return (
    <span className={`text-xs ${count > limit ? "text-ember" : "text-ink/45"}`}>
      {count} / {limit} words
    </span>
  );
}

const emptyGap = (): NoticedGap => ({ headline: "", evidence: "", source: "", fill: "" });

export function GapFields({
  gap,
  onChange,
}: {
  gap?: NoticedGap;
  onChange: (gap: NoticedGap) => void;
}) {
  const value = gap || emptyGap();
  const patch = (partial: Partial<NoticedGap>) => onChange({ ...value, ...partial });
  return (
    <div id="deck-gap" className="grid gap-3 rounded-2xl border border-ember/30 bg-sand/50 p-4">
      <p className="text-xs tracking-[0.16em] text-ember uppercase">The gap</p>
      <label className="grid gap-1 text-sm">
        <span className="flex items-center justify-between gap-2">
          Headline
          <WordCount text={value.headline} limit={10} />
        </span>
        <Textarea value={value.headline} onChange={(e) => patch({ headline: e.target.value })} />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="flex items-center justify-between gap-2">
          Evidence
          <WordCount text={value.evidence} limit={35} />
        </span>
        <Textarea value={value.evidence} onChange={(e) => patch({ evidence: e.target.value })} />
      </label>
      <label className="grid gap-1 text-sm">
        Where I saw it
        <Input value={value.source} onChange={(e) => patch({ source: e.target.value })} />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="flex items-center justify-between gap-2">
          How I fill it
          <WordCount text={value.fill} limit={30} />
        </span>
        <Textarea value={value.fill} onChange={(e) => patch({ fill: e.target.value })} />
      </label>
    </div>
  );
}

export function ObjectivesFields({
  data,
  onChange,
  compact = false,
}: {
  data: ObjectivesData;
  onChange: (data: ObjectivesData) => void;
  compact?: boolean;
}) {
  return (
    <div id="deck-objectives" className="grid gap-3">
      {!compact ? (
        <label className="grid gap-1 text-sm">
          Heading
          <Input value={data.heading} onChange={(e) => onChange({ ...data, heading: e.target.value })} />
        </label>
      ) : null}
      <label className="grid gap-1 text-sm">
        <span className="flex items-center justify-between gap-2">
          Statement
          <WordCount text={data.statement} limit={45} />
        </span>
        <Textarea value={data.statement} onChange={(e) => onChange({ ...data, statement: e.target.value })} />
      </label>
      {data.items.map((item, index) => (
        <div key={item.id} className="grid gap-2 rounded-2xl border border-ink/10 p-3">
          <label className="grid gap-1 text-sm">
            Focus {index + 1}
            <Input
              value={item.title}
              onChange={(e) => {
                const items = data.items.map((row, i) => (i === index ? { ...row, title: e.target.value } : row));
                onChange({ ...data, items });
              }}
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="flex items-center justify-between gap-2">
              Message
              <WordCount text={`${item.title} ${item.body}`} limit={25} />
            </span>
            <Textarea
              value={item.body}
              onChange={(e) => {
                const items = data.items.map((row, i) => (i === index ? { ...row, body: e.target.value } : row));
                onChange({ ...data, items });
              }}
            />
          </label>
          {!compact && data.items.length > 1 ? (
            <button
              type="button"
              className="min-h-11 text-left text-sm text-terracotta"
              onClick={() => onChange({ ...data, items: data.items.filter((_, i) => i !== index) })}
            >
              Remove focus
            </button>
          ) : null}
        </div>
      ))}
      {!compact && data.items.length < 4 ? (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={() =>
            onChange({
              ...data,
              items: [...data.items, { id: newId("obj"), title: "", body: "" }],
            })
          }
        >
          Add focus
        </Button>
      ) : null}
      <label className="grid gap-1 text-sm">
        Closing line
        <Input value={data.closingLine} onChange={(e) => onChange({ ...data, closingLine: e.target.value })} />
      </label>
    </div>
  );
}

export function AboutFields({ data, onChange }: { data: AboutData; onChange: (data: AboutData) => void }) {
  const dateBound = data.chips.some((chip) => chip.includes("31 Mar"));
  return (
    <div className="grid gap-3">
      <label className="grid gap-1 text-sm">
        Heading
        <Input value={data.heading} onChange={(e) => onChange({ ...data, heading: e.target.value })} />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="flex items-center justify-between gap-2">
          Body
          <WordCount text={data.body} limit={80} />
        </span>
        <Textarea className="min-h-40" value={data.body} onChange={(e) => onChange({ ...data, body: e.target.value })} />
      </label>
      {data.chips.map((chip, index) => (
        <label key={`${index}-${chip.slice(0, 12)}`} className="grid gap-1 text-sm">
          Chip {index + 1}
          <Input
            value={chip}
            onChange={(e) => {
              const chips = data.chips.map((row, i) => (i === index ? e.target.value : row));
              onChange({ ...data, chips });
            }}
          />
        </label>
      ))}
      {dateBound ? <p className="text-xs text-ember">Update after 31 Mar</p> : null}
      {data.chips.length < 4 ? (
        <Button type="button" variant="outline" className="min-h-11" onClick={() => onChange({ ...data, chips: [...data.chips, ""] })}>
          Add chip
        </Button>
      ) : null}
      <label className="grid gap-1 text-sm">
        What I do
        <Input value={data.whatIDo} onChange={(e) => onChange({ ...data, whatIDo: e.target.value })} />
      </label>
    </div>
  );
}

export function WorkedWithFields({
  data,
  onChange,
}: {
  data: WorkedWithData;
  onChange: (data: WorkedWithData) => void;
}) {
  const enabled = data.items.filter((item) => item.enabled && item.name.trim()).length;
  return (
    <div className="grid gap-3">
      <label className="grid gap-1 text-sm">
        Heading
        <Input value={data.heading} onChange={(e) => onChange({ ...data, heading: e.target.value })} />
      </label>
      {enabled < 3 ? <p className="text-sm text-ember">Fewer than 3 names looks thin.</p> : null}
      {data.items.map((item, index) => (
        <div key={item.id} className="grid gap-2 rounded-2xl border border-ink/10 p-3">
          <label className="grid gap-1 text-sm">
            Name
            <Input
              value={item.name}
              onChange={(e) => {
                const items = data.items.map((row, i) => (i === index ? { ...row, name: e.target.value } : row));
                onChange({ ...data, items });
              }}
            />
          </label>
          <button
            type="button"
            className="min-h-11 rounded-2xl border border-ink/15 px-3 text-left text-sm"
            onClick={() => {
              const items = data.items.map((row, i) => (i === index ? { ...row, enabled: !row.enabled } : row));
              onChange({ ...data, items });
            }}
          >
            {item.enabled ? "Shown" : "Hidden"}
          </button>
        </div>
      ))}
    </div>
  );
}
