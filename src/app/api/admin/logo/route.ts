import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { saveMedia } from "@/lib/media-store";

export const dynamic = "force-dynamic";

const MAX_LOGO_BYTES = 1 * 1024 * 1024;
const ALLOWED = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

function detectSvg(bytes: Buffer) {
  const sample = bytes.slice(0, 512).toString("utf8").toLowerCase();
  return sample.includes("<svg");
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "form" }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ ok: false, error: "file" }, { status: 400 });
  }
  if (file.size > MAX_LOGO_BYTES) {
    return NextResponse.json({ ok: false, error: "size" }, { status: 413 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const declared = (file.type || "").toLowerCase();
  const contentType = detectSvg(bytes) ? "image/svg+xml" : declared;
  if (!ALLOWED.has(contentType)) {
    return NextResponse.json({ ok: false, error: "type" }, { status: 415 });
  }

  const id = randomUUID();
  try {
    await saveMedia(id, bytes, contentType);
    return NextResponse.json({ ok: true, id, contentType });
  } catch (error) {
    console.error("[logo] upload failed", error);
    return NextResponse.json({ ok: false, error: "storage" }, { status: 503 });
  }
}
