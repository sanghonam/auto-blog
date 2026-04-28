import type { Post } from "@/server/domain/entities/post";

export interface HowToStep {
  "@type": "HowToStep";
  name: string;
  text: string;
  position: number;
}

export interface HowToSchema {
  "@type": "HowTo";
  name: string;
  description: string;
  inLanguage: "ko-KR";
  step: HowToStep[];
  image?: string;
}

/**
 * Build a HowTo JSON-LD schema.
 *
 * Steps are extracted from the post's `jsonld` field if available.
 * Expected shape: { steps: { name: string; text: string }[] }
 */
export function buildHowTo(post: Post): HowToSchema {
  const rawSteps =
    post.jsonld && Array.isArray((post.jsonld as { steps?: unknown }).steps)
      ? ((post.jsonld as { steps: { name: string; text: string }[] }).steps)
      : [];

  const steps: HowToStep[] = rawSteps.map((s, i) => ({
    "@type": "HowToStep",
    name: s.name,
    text: s.text,
    position: i + 1,
  }));

  return {
    "@type": "HowTo",
    name: post.meta?.metaTitle ?? post.title,
    description: post.meta?.metaDescription ?? post.excerpt ?? "",
    inLanguage: "ko-KR",
    step: steps,
    ...(post.thumbnailUrl ? { image: post.thumbnailUrl } : {}),
  };
}
