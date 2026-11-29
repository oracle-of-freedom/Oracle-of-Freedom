"use client";

import Image from "next/image";
import { useActionState, useMemo, useState } from "react";
import { saveProfile } from "@/app/admin/content/actions";
import { Notice, OtherLanguages } from "@/components/admin-content/controls";
import { useStudioCopy } from "@/components/studio-lang";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import type { LocalText } from "@/lib/live-content";
import type { StorageMode } from "@/lib/pricing";
import {
  DEFAULT_PROFILE_TERMS,
  PROFILE_LIMITS,
  PROFILE_SERVICE_IDS,
  emptyProfileServiceDescriptions,
  type ProfileServiceId,
  type ProfileSettings,
} from "@/lib/profile";

type PhotoOption = {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
};

type ReviewOption = { id: string; label: string };

export function ProfileManager({
  initial,
  mode,
  photos,
  reviews,
  viewUrl,
}: {
  initial: ProfileSettings;
  mode: StorageMode;
  photos: PhotoOption[];
  reviews: ReviewOption[];
  viewUrl: string;
}) {
  const t = useStudioCopy();
  const disabled = mode === "readonly";
  const [published, setPublished] = useState(initial.published);
  const [positioning, setPositioning] = useState<LocalText>(initial.positioning);
  const [bio, setBio] = useState<LocalText>(initial.bio);
  const [portraitPhotoId, setPortraitPhotoId] = useState(initial.portraitPhotoId);
  const [photoIds, setPhotoIds] = useState<string[]>(initial.photoIds);
  const [services, setServices] = useState<ProfileServiceId[]>(initial.services);
  const [serviceDescriptions, setServiceDescriptions] = useState(
    initial.serviceDescriptions || emptyProfileServiceDescriptions(),
  );
  const [testimonialIds, setTestimonialIds] = useState<string[]>(initial.testimonialIds);
  const [terms, setTerms] = useState<LocalText>(
    initial.terms.en || initial.terms.es || initial.terms.pt
      ? initial.terms
      : { ...DEFAULT_PROFILE_TERMS },
  );
  const [showInstagram, setShowInstagram] = useState(initial.showInstagram);
  const [state, action, pending] = useActionState(saveProfile, null);

  const payload = useMemo(
    () =>
      JSON.stringify({
        published,
        positioning,
        bio,
        portraitPhotoId,
        photoIds,
        services,
        serviceDescriptions,
        testimonialIds,
        terms,
        showInstagram,
      } satisfies ProfileSettings),
    [
      published,
      positioning,
      bio,
      portraitPhotoId,
      photoIds,
      services,
      serviceDescriptions,
      testimonialIds,
      terms,
      showInstagram,
    ],
  );

  function toggleService(id: ProfileServiceId) {
    setServices((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...PROFILE_SERVICE_IDS.filter((item) => item === id || current.includes(item))],
    );
  }

  function togglePhoto(id: string) {
    setPhotoIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= PROFILE_LIMITS.photosMax) return current;
      return [...current, id];
    });
  }

  function toggleTestimonial(id: string) {
    setTestimonialIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= PROFILE_LIMITS.testimonialsMax) return current;
      return [...current, id];
    });
  }

  function updateDescription(id: ProfileServiceId, locale: keyof LocalText, value: string) {
    setServiceDescriptions((current) => ({
      ...current,
      [id]: { ...current[id], [locale]: value },
    }));
  }

  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm md:p-6">
      {disabled ? <p className="rounded-2xl bg-clay px-4 py-3 text-sm">{t.content.readonly}</p> : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl md:text-3xl">{t.content.profile.title}</h2>
          <p className="mt-2 text-sm text-ink/70">{t.content.profile.intro}</p>
        </div>
        <a
          href={viewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-full border border-ink/15 px-4 text-sm underline-offset-4 hover:underline"
        >
          {t.content.profile.view}
        </a>
      </div>

      <form action={action} className="mt-6 space-y-8">
        <input type="hidden" name="profile" value={payload} />

        <label className="flex min-h-12 cursor-pointer items-center gap-3 text-base">
          <input
            type="checkbox"
            checked={published}
            onChange={(event) => setPublished(event.target.checked)}
            className="h-5 w-5 shrink-0 accent-terracotta"
            disabled={disabled}
          />
          <span>
            {t.content.profile.publish}
            <span className="mt-0.5 block text-sm text-ink/60">{t.content.profile.publishHelp}</span>
          </span>
        </label>

        <fieldset className="space-y-3">
          <Label htmlFor="profile-positioning-en">{t.content.profile.positioning}</Label>
          <p className="text-sm text-ink/60">{t.content.profile.positioningHelp}</p>
          <Input
            id="profile-positioning-en"
            maxLength={PROFILE_LIMITS.positioning}
            value={positioning.en}
            onChange={(event) => setPositioning({ ...positioning, en: event.target.value })}
            disabled={disabled}
          />
          <OtherLanguages
            prefix="profile-positioning"
            label={t.content.otherLanguages}
            value={positioning}
            onChange={setPositioning}
            max={PROFILE_LIMITS.positioning}
          />
        </fieldset>

        <fieldset className="space-y-3">
          <Label htmlFor="profile-bio-en">{t.content.profile.bio}</Label>
          <p className="text-sm text-ink/60">{t.content.profile.bioHelp}</p>
          <Textarea
            id="profile-bio-en"
            rows={4}
            maxLength={PROFILE_LIMITS.bio}
            value={bio.en}
            onChange={(event) => setBio({ ...bio, en: event.target.value })}
            disabled={disabled}
          />
          <OtherLanguages
            prefix="profile-bio"
            label={t.content.otherLanguages}
            value={bio}
            onChange={setBio}
            multiline
            max={PROFILE_LIMITS.bio}
          />
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium text-ink">{t.content.profile.portrait}</legend>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-ink/10 bg-sand/60 px-2 py-4 text-center text-sm has-[:checked]:border-terracotta has-[:checked]:bg-clay/50">
              <input
                type="radio"
                name="portrait"
                className="sr-only"
                checked={!portraitPhotoId}
                onChange={() => setPortraitPhotoId("")}
                disabled={disabled}
              />
              {t.content.profile.portraitNone}
            </label>
            {photos.map((photo) => (
              <label
                key={`portrait-${photo.id}`}
                className="relative cursor-pointer overflow-hidden rounded-2xl border border-ink/10 has-[:checked]:border-terracotta has-[:checked]:ring-2 has-[:checked]:ring-terracotta/40"
              >
                <input
                  type="radio"
                  name="portrait"
                  className="sr-only"
                  checked={portraitPhotoId === photo.id}
                  onChange={() => setPortraitPhotoId(photo.id)}
                  disabled={disabled}
                />
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  className="aspect-square w-full object-cover"
                  sizes="120px"
                />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium text-ink">{t.content.profile.photos}</legend>
          <p className="mt-1 text-sm text-ink/60">{t.content.profile.photosHelp}</p>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {photos.map((photo) => {
              const selected = photoIds.includes(photo.id);
              const blocked = !selected && photoIds.length >= PROFILE_LIMITS.photosMax;
              return (
                <label
                  key={`strip-${photo.id}`}
                  className={`relative overflow-hidden rounded-2xl border border-ink/10 ${
                    selected ? "border-terracotta ring-2 ring-terracotta/40" : ""
                  } ${blocked || disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={selected}
                    disabled={disabled || blocked}
                    onChange={() => togglePhoto(photo.id)}
                  />
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    className="aspect-square w-full object-cover"
                    sizes="120px"
                  />
                  {photo.caption ? (
                    <span className="absolute inset-x-0 bottom-0 bg-night/70 px-1 py-0.5 text-[10px] leading-tight text-sand line-clamp-2">
                      {photo.caption}
                    </span>
                  ) : null}
                </label>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-ink/55">
            {photoIds.length}/{PROFILE_LIMITS.photosMax}
          </p>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium text-ink">{t.content.profile.services}</legend>
          <p className="mt-1 text-sm text-ink/60">{t.content.profile.servicesHelp}</p>
          <ul className="mt-4 space-y-4">
            {PROFILE_SERVICE_IDS.map((id) => {
              const on = services.includes(id);
              return (
                <li key={id} className="rounded-2xl border border-ink/10 p-4">
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggleService(id)}
                      className="h-5 w-5 shrink-0 accent-terracotta"
                      disabled={disabled}
                    />
                    <span>{t.content.profile.serviceNames[id]}</span>
                  </label>
                  {on ? (
                    <div className="mt-3 space-y-2">
                      <Label htmlFor={`svc-desc-${id}-en`}>{t.content.profile.serviceDescription}</Label>
                      <Input
                        id={`svc-desc-${id}-en`}
                        maxLength={PROFILE_LIMITS.serviceDescription}
                        value={serviceDescriptions[id].en}
                        onChange={(event) => updateDescription(id, "en", event.target.value)}
                        disabled={disabled}
                      />
                      <OtherLanguages
                        prefix={`svc-desc-${id}`}
                        label={t.content.otherLanguages}
                        value={serviceDescriptions[id]}
                        onChange={(next) =>
                          setServiceDescriptions((current) => ({ ...current, [id]: next }))
                        }
                        max={PROFILE_LIMITS.serviceDescription}
                      />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium text-ink">{t.content.profile.testimonials}</legend>
          <p className="mt-1 text-sm text-ink/60">{t.content.profile.testimonialsHelp}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {reviews.map((review) => {
              const selected = testimonialIds.includes(review.id);
              const blocked = !selected && testimonialIds.length >= PROFILE_LIMITS.testimonialsMax;
              return (
                <label
                  key={review.id}
                  className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-ink/10 px-4 text-base has-[:checked]:border-terracotta has-[:checked]:bg-clay/60 ${
                    blocked || disabled ? "cursor-not-allowed opacity-50" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    disabled={disabled || blocked}
                    onChange={() => toggleTestimonial(review.id)}
                    className="h-5 w-5 shrink-0 accent-terracotta"
                  />
                  <span className="truncate">{review.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <Label htmlFor="profile-terms-en">{t.content.profile.terms}</Label>
          <Textarea
            id="profile-terms-en"
            rows={2}
            maxLength={PROFILE_LIMITS.terms}
            value={terms.en}
            onChange={(event) => setTerms({ ...terms, en: event.target.value })}
            disabled={disabled}
          />
          <OtherLanguages
            prefix="profile-terms"
            label={t.content.otherLanguages}
            value={terms}
            onChange={setTerms}
            multiline
            max={PROFILE_LIMITS.terms}
          />
        </fieldset>

        <label className="flex min-h-12 cursor-pointer items-center gap-3 text-base">
          <input
            type="checkbox"
            checked={showInstagram}
            onChange={(event) => setShowInstagram(event.target.checked)}
            className="h-5 w-5 shrink-0 accent-terracotta"
            disabled={disabled}
          />
          <span>{t.content.profile.showInstagram}</span>
        </label>

        <Notice state={state} saved={t.content.profile.saved} />
        <Button type="submit" disabled={disabled || pending}>
          {pending ? t.content.saving : t.content.profile.save}
        </Button>
      </form>
    </section>
  );
}
