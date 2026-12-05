"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveDeckDefaultsAction, type ActionState } from "@/app/admin/proposals/actions";
import { ProjectTilesFields } from "@/components/proposals/project-tiles-fields";
import { Button } from "@/components/ui/button";
import type { ProjectCatalogItem } from "@/lib/proposal-project-catalog";
import type { ProjectTile } from "@/lib/proposals";

export function DeckDefaultsEditor({
  initialTiles,
  catalog,
}: {
  initialTiles: ProjectTile[];
  catalog: ProjectCatalogItem[];
}) {
  const [tiles, setTiles] = useState(initialTiles);
  const [state, action, pending] = useActionState(saveDeckDefaultsAction, null as ActionState);

  return (
    <form action={action} className="mt-6 grid gap-4">
      <p className="text-ink/70">
        These tiles start new Recent projects blocks and new decks whose Recent projects section is still the built-in set.
        Saving here leaves existing decks and saved templates as they are.
      </p>
      <Link href="/admin/proposals/templates" className="text-sm underline underline-offset-4">
        Back to templates
      </Link>
      <input type="hidden" name="tiles" value={JSON.stringify({ projectTiles: tiles })} />
      <ProjectTilesFields tiles={tiles} catalog={catalog} onChange={setTiles} />
      {state?.ok === false ? <p className="text-sm text-ember">{state.error}</p> : null}
      {state?.ok ? <p className="text-sm text-moss">{state.message}</p> : null}
      <Button type="submit" disabled={pending} className="min-h-11">
        {pending ? "Saving" : "Save default tiles"}
      </Button>
    </form>
  );
}
