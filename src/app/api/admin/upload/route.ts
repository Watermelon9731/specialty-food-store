import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { TOKEN } from "@/constants/token";
import { watermarkImage } from "@/server/watermark";

const BUCKET = "tre-ba-lien";
const MAX_BYTES = 15 * 1024 * 1024;

// "Chả Thẻ (1).JPG" -> "cha-the-1"
function slugFileName(name: string) {
  return (
    name
      .replace(/\.[^.]+$/, "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/gi, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "anh"
  );
}

export async function POST(request: Request) {
  // middleware only covers /admin pages, so check the session here
  const token = (await cookies()).get(TOKEN.ADMIN)?.value;
  const session = token ? await verifyToken(token) : null;
  if (!session?.admin) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const file = (await request.formData()).get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    return NextResponse.json({ success: false, error: "Cần một file ảnh" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ success: false, error: "Ảnh tối đa 15MB" }, { status: 400 });
  }

  try {
    const output = await watermarkImage(Buffer.from(await file.arrayBuffer()));
    const path = `products/${slugFileName(file.name)}-${Date.now().toString(36)}.webp`;
    const { error } = await db.storage.from(BUCKET).upload(path, output, {
      contentType: "image/webp",
      cacheControl: "31536000",
    });
    if (error) throw error;
    const { data } = db.storage.from(BUCKET).getPublicUrl(path);
    return NextResponse.json({ success: true, url: data.publicUrl });
  } catch (error) {
    console.error("Image upload failed", error);
    return NextResponse.json({ success: false, error: "Upload thất bại" }, { status: 500 });
  }
}
