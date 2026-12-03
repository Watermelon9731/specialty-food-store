import { NextResponse } from "next/server";
import { urlImageUsers } from "@/server/images/usage";

// Public, read-only: which products/categories show which image URL (all of it is already
// on the public site). Lets the Sanity Studio image library warn before deleting an image a
// product still uses.
const ALLOWED_ORIGINS = ["https://cms.trebinhdinh.com", "http://localhost:3636"];

function cors(request: Request) {
  const origin = request.headers.get("origin") ?? "";
  return ALLOWED_ORIGINS.includes(origin)
    ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" }
    : undefined;
}

export async function GET(request: Request) {
  try {
    return NextResponse.json({ users: await urlImageUsers() }, { headers: cors(request) });
  } catch (error) {
    console.error("image-usage failed", error);
    return NextResponse.json({ error: "failed" }, { status: 500, headers: cors(request) });
  }
}
