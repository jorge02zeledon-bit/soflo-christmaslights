import { connection } from "next/server";
import { db } from "@/lib/db";

/** Serves a quote photo. IDs are unguessable 14-character tokens. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!/^[a-z0-9]{6,32}$/.test(id)) return new Response("Not found", { status: 404 });
  const photo = await db().getPhoto(id);
  if (!photo) return new Response("Not found", { status: 404 });
  const bytes = Buffer.from(photo.data, "base64");
  return new Response(bytes, {
    headers: {
      "Content-Type": photo.contentType,
      "Content-Length": String(bytes.length),
      "Cache-Control": "private, max-age=86400",
      "X-Robots-Tag": "noindex",
    },
  });
}
