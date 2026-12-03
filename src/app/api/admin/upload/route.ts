import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { client } from "@/sanity/client";
import { verifyToken } from "@/lib/auth";
import { TOKEN } from "@/constants/token";
import { watermarkImage } from "@/server/watermark";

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

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    return NextResponse.json({ success: false, error: "Cần một file ảnh" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ success: false, error: "Ảnh tối đa 15MB" }, { status: 400 });
  }

  // Sanity is the one image library for products and blog (T-018), so the photo can be
  // reused in Studio without uploading again.
  const writeToken = process.env.SANITY_WRITE_TOKEN;
  if (!writeToken) {
    console.error("SANITY_WRITE_TOKEN is not set");
    return NextResponse.json({ success: false, error: "Server chưa cấu hình SANITY_WRITE_TOKEN" }, { status: 500 });
  }

  try {
    const output = await watermarkImage(
      Buffer.from(await file.arrayBuffer()),
      form.get("watermark") !== "0",
    );
    const asset = await client
      .withConfig({ token: writeToken, useCdn: false })
      .assets.upload("image", output, {
        filename: `${slugFileName(file.name)}.webp`,
        contentType: "image/webp",
      });
    return NextResponse.json({ success: true, url: asset.url });
  } catch (error) {
    console.error("Image upload failed", error);
    return NextResponse.json({ success: false, error: "Upload thất bại" }, { status: 500 });
  }
}
