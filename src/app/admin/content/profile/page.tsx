import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin-header";
import { ProfileManager } from "@/components/admin-content/profile-manager";
import { isAdmin } from "@/lib/admin-auth";
import { emptyLiveContent, pickText } from "@/lib/live-content";
import { readLiveContent } from "@/lib/live-content-store";
import { applyTweak, bundledReviews, getPortfolioImages } from "@/lib/live-public";
import { emptyProfileSettings } from "@/lib/profile";
import { storageMode } from "@/lib/store";
import { studioCopy } from "@/lib/studio-copy";
import { studioLang } from "@/lib/studio-locale.server";

export const dynamic = "force-dynamic";

export default async function ProfileAdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const t = studioCopy(await studioLang());
  const live = await readLiveContent().catch(() => emptyLiveContent());
  const gallery = await getPortfolioImages().catch(() => []);
  const photos = gallery.map((image) => ({
    id: image.id,
    src: image.src,
    alt: image.alt.en,
    width: image.width,
    height: image.height,
    caption: image.caption?.en?.trim() || "",
  }));

  const reviews = [
    ...bundledReviews().map((item) => {
      const tweaked = applyTweak(item, live);
      return { id: item.id, label: tweaked.name || item.id };
    }),
    ...live.reviews
      .filter((review) => !review.hidden)
      .map((review) => ({
        id: review.id,
        label: review.name || pickText(review.quote, "en").slice(0, 40) || review.id,
      })),
  ];

  return (
    <main className="studio-page mx-auto max-w-3xl px-4 py-4 md:py-12">
      <AdminHeader current="content" title={t.content.profile.title} />
      <p className="mt-3">
        <Link href="/admin/content" className="text-sm underline underline-offset-4">
          {t.content.back}
        </Link>
      </p>
      <div className="mt-6">
        <ProfileManager
          initial={live.profile || emptyProfileSettings()}
          mode={storageMode()}
          photos={photos}
          reviews={reviews}
          viewUrl="/profile"
        />
      </div>
    </main>
  );
}
