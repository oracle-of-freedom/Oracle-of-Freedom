"use client";

import Image from "next/image";
import { useActionState, useMemo, useState } from "react";
import { saveWorkedWith } from "@/app/admin/content/actions";
import { Notice, OtherLanguages } from "@/components/admin-content/controls";
import { useStudioCopy } from "@/components/studio-lang";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { LocalText, WorkedWithClient } from "@/lib/live-content";
import type { StorageMode } from "@/lib/pricing";

type WorkedWithState = {
  enabled: boolean;
  originalLogos: boolean;
  label: LocalText;
  clients: WorkedWithClient[];
};

async function uploadLogo(file: File) {
  const form = new FormData();
  form.append("file", file);
  const response = await fetch("/api/admin/logo", { method: "POST", body: form });
  const json = (await response.json()) as { ok: boolean; id?: string; contentType?: string };
  if (!response.ok || !json.ok || !json.id) throw new Error("upload");
  return { id: json.id, contentType: json.contentType || "image/png" };
}

export function WorkedWithManager({
  initial,
  mode,
}: {
  initial: WorkedWithState;
  mode: StorageMode;
}) {
  const t = useStudioCopy();
  const disabled = mode === "readonly";
  const [enabled, setEnabled] = useState(initial.enabled);
  const [originalLogos, setOriginalLogos] = useState(initial.originalLogos);
  const [label, setLabel] = useState<LocalText>(initial.label);
  const [clients, setClients] = useState<WorkedWithClient[]>(initial.clients);
  const [uploading, setUploading] = useState<string>("");
  const [uploadError, setUploadError] = useState("");
  const [state, action, pending] = useActionState(saveWorkedWith, null);
  const payload = useMemo(
    () =>
      JSON.stringify(
        clients.map((client) => ({
          id: client.id,
          name: client.name,
          url: client.url || "",
          logoMediaId: client.logoMediaId || "",
          logoContentType: client.logoContentType || "",
          enabled: client.enabled !== false,
        })),
      ),
    [clients],
  );

  function updateClient(id: string, next: Partial<WorkedWithClient>) {
    setClients((current) => current.map((client) => (client.id === id ? { ...client, ...next } : client)));
  }

  function removeClient(id: string) {
    setClients((current) => current.filter((client) => client.id !== id));
  }

  function addClient() {
    setClients((current) => [...current, { id: crypto.randomUUID(), name: "" }]);
  }

  function moveClient(fromId: string, toId: string) {
    if (fromId === toId) return;
    setClients((current) => {
      const fromIndex = current.findIndex((item) => item.id === fromId);
      const toIndex = current.findIndex((item) => item.id === toId);
      if (fromIndex < 0 || toIndex < 0) return current;
      const next = [...current];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }

  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm md:p-6">
      {disabled ? <p className="rounded-2xl bg-clay px-4 py-3 text-sm">{t.content.readonly}</p> : null}
      <h2 className="font-serif text-2xl md:text-3xl">{t.content.workedWith.title}</h2>
      <p className="mt-2 text-sm text-ink/70">{t.content.workedWith.intro}</p>

      <form action={action} className="mt-6 space-y-6">
        <input type="hidden" name="clients" value={payload} />
        <label className="flex min-h-12 cursor-pointer items-center gap-3 text-base">
          <input
            type="checkbox"
            name="enabled"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
            className="h-5 w-5 shrink-0 accent-terracotta"
          />
          <span>{t.content.workedWith.show}</span>
        </label>
        <label className="flex min-h-12 cursor-pointer items-center gap-3 text-base">
          <input
            type="checkbox"
            name="originalLogos"
            checked={originalLogos}
            onChange={(event) => setOriginalLogos(event.target.checked)}
            className="h-5 w-5 shrink-0 accent-terracotta"
          />
          <span>{t.content.workedWith.originalLogos}</span>
        </label>

        <div>
          <Label htmlFor="worked-with-label-en">{t.content.workedWith.label}</Label>
          <Input
            id="worked-with-label-en"
            name="labelEn"
            maxLength={80}
            value={label.en}
            onChange={(event) => setLabel({ ...label, en: event.target.value })}
            placeholder={t.content.workedWith.labelDefault}
          />
          <div className="mt-3">
            <OtherLanguages
              prefix="label"
              label={t.content.otherLanguages}
              value={label}
              onChange={setLabel}
              max={80}
            />
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-medium">{t.content.workedWith.clients}</p>
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              className="min-h-11"
              onClick={addClient}
            >
              {t.content.workedWith.add}
            </Button>
          </div>
          {clients.length === 0 ? <p className="text-sm text-ink/60">{t.content.workedWith.empty}</p> : null}
          <ul className="space-y-3">
            {clients.map((client) => (
              <li
                key={client.id}
                draggable={!disabled}
                onDragStart={(event) => {
                  event.dataTransfer.setData("text/plain", client.id);
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const fromId = event.dataTransfer.getData("text/plain");
                  moveClient(fromId, client.id);
                }}
                className="rounded-2xl border border-ink/10 bg-white/70 p-4"
              >
                <div className="grid gap-3 md:grid-cols-[auto_1fr_auto]">
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={t.content.workedWith.drag}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-ink/15 text-ink/55"
                  >
                    :::
                  </button>

                  <div className="grid gap-3">
                    <label className="flex min-h-11 items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        className="h-5 w-5 accent-terracotta"
                        checked={client.enabled !== false}
                        disabled={disabled}
                        onChange={(event) => updateClient(client.id, { enabled: event.target.checked })}
                      />
                      {t.content.workedWith.shown}
                    </label>
                    <div>
                      <Label htmlFor={`client-name-${client.id}`}>{t.content.workedWith.name}</Label>
                      <Input
                        id={`client-name-${client.id}`}
                        maxLength={80}
                        value={client.name}
                        onChange={(event) => updateClient(client.id, { name: event.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor={`client-url-${client.id}`}>{t.content.workedWith.link}</Label>
                      <Input
                        id={`client-url-${client.id}`}
                        type="url"
                        inputMode="url"
                        value={client.url || ""}
                        onChange={(event) => updateClient(client.id, { url: event.target.value })}
                        placeholder="https://"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{t.content.workedWith.logo}</p>
                      {client.logoMediaId ? (
                        <div className="mt-2 flex items-center gap-3">
                          <div className="relative h-10 w-20 overflow-hidden rounded-lg bg-clay/50">
                            <Image
                              src={`/api/media/${client.logoMediaId}`}
                              alt={client.name || ""}
                              fill
                              unoptimized={client.logoContentType === "image/svg+xml"}
                              className="object-contain p-1"
                            />
                          </div>
                          <button
                            type="button"
                            className="text-sm underline underline-offset-4"
                            onClick={() => updateClient(client.id, { logoMediaId: "", logoContentType: "" })}
                            disabled={disabled}
                          >
                            {t.content.workedWith.removeLogo}
                          </button>
                        </div>
                      ) : (
                        <label className="mt-2 inline-flex min-h-12 cursor-pointer items-center rounded-2xl border border-dashed border-ink/30 px-4 text-sm">
                          {uploading === client.id ? t.content.saving : t.content.workedWith.addLogo}
                          <input
                            type="file"
                            className="sr-only"
                            accept="image/png,image/jpeg,image/svg+xml,image/webp"
                            disabled={disabled || uploading === client.id}
                            onChange={(event) => {
                              const file = event.currentTarget.files?.[0];
                              if (!file) return;
                              setUploading(client.id);
                              setUploadError("");
                              void uploadLogo(file)
                                .then((uploaded) => {
                                  updateClient(client.id, {
                                    logoMediaId: uploaded.id,
                                    logoContentType: uploaded.contentType,
                                  });
                                })
                                .catch(() => setUploadError(t.content.errors.logoUpload))
                                .finally(() => {
                                  setUploading("");
                                  event.currentTarget.value = "";
                                });
                            }}
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 text-terracotta-ink"
                    disabled={disabled}
                    onClick={() => removeClient(client.id)}
                  >
                    {t.content.delete}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          {uploadError ? (
            <p className="mt-3 text-sm text-terracotta-ink" role="alert">
              {uploadError}
            </p>
          ) : null}
        </div>

        <Notice state={state} saved={t.prices.saved} />
        <Button type="submit" disabled={pending || disabled} className="w-full sm:w-auto">
          {pending ? t.content.saving : t.content.workedWith.save}
        </Button>
      </form>
    </section>
  );
}
