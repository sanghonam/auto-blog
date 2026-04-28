import { NextRequest, NextResponse } from "next/server";
import { revalidatePost } from "@/server/application/posts/revalidate-post";

const REVALIDATION_SECRET = process.env.REVALIDATION_SECRET;

interface RevalidateRequestBody {
  action: string;
  post: {
    slug: string;
    categorySlug: string | null;
    tagSlugs: string[];
  };
}

function isValidBody(body: unknown): body is RevalidateRequestBody {
  if (typeof body !== "object" || body === null) return false;
  const b = body as Record<string, unknown>;
  if (typeof b.action !== "string") return false;
  if (typeof b.post !== "object" || b.post === null) return false;
  const post = b.post as Record<string, unknown>;
  if (typeof post.slug !== "string") return false;
  if (post.categorySlug !== null && typeof post.categorySlug !== "string")
    return false;
  if (!Array.isArray(post.tagSlugs)) return false;
  return true;
}

export async function POST(request: NextRequest) {
  // Authenticate
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!REVALIDATION_SECRET || token !== REVALIDATION_SECRET) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  // Parse body
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!isValidBody(body)) {
    return NextResponse.json(
      { ok: false, error: "Bad Request: invalid body shape" },
      { status: 400 },
    );
  }

  try {
    const result = await revalidatePost(
      body.post.slug,
      body.post.categorySlug,
      body.post.tagSlugs,
    );

    return NextResponse.json({ ok: true, revalidated: result.revalidated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 },
    );
  }
}
