import { promises as fs } from "fs";
import path from "path";
import { IMAGE_TYPES, isUploadName, UPLOAD_DIR } from "@/lib/uploads";

/** Serves uploaded property / project / logo photos from `.data/uploads`. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!isUploadName(name)) return new Response("Not found", { status: 404 });
  try {
    const bytes = await fs.readFile(path.join(UPLOAD_DIR, name));
    const ext = name.split(".").pop()!;
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": IMAGE_TYPES[ext],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
