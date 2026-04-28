import { ImageResponse } from "next/og";
import { postRepository } from "@/server/infrastructure/db/repositories";
import { SITE_NAME } from "@/lib/constants";

export const alt = "Blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let title = "Untitled";
  let category = "";
  try {
    const post = await postRepository.findBySlug(slug);
    title = post?.title ?? "Untitled";
    category = post?.category?.name ?? "";
  } catch {
    // DB unavailable — use defaults
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "60px 80px",
          backgroundColor: "#ffffff",
        }}
      >
        {category && (
          <div
            style={{
              fontSize: 20,
              color: "#6b7280",
              marginBottom: 16,
              letterSpacing: "0.02em",
              display: "flex",
            }}
          >
            {category}
          </div>
        )}
        <div
          style={{
            fontSize: title.length > 40 ? 40 : 52,
            fontWeight: 700,
            color: "#0a0a0a",
            lineHeight: 1.3,
            display: "flex",
          }}
        >
          {title.length > 80 ? title.slice(0, 79) + "\u2026" : title}
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 60,
            left: 80,
            fontSize: 18,
            color: "#9ca3af",
            display: "flex",
          }}
        >
          {SITE_NAME}
        </div>
      </div>
    ),
    { ...size },
  );
}
