import type { Post } from "@/server/domain/entities/post";

export interface FAQQuestion {
  "@type": "Question";
  name: string;
  acceptedAnswer: {
    "@type": "Answer";
    text: string;
  };
}

export interface FAQPageSchema {
  "@type": "FAQPage";
  mainEntity: FAQQuestion[];
  inLanguage: "ko-KR";
}

/**
 * Build a FAQPage JSON-LD schema.
 *
 * FAQ pairs are extracted from the post's `jsonld` field.
 * Expected shape: { faqs: { question: string; answer: string }[] }
 */
export function buildFAQPage(post: Post): FAQPageSchema {
  const rawFaqs =
    post.jsonld && Array.isArray((post.jsonld as { faqs?: unknown }).faqs)
      ? ((post.jsonld as { faqs: { question: string; answer: string }[] }).faqs)
      : [];

  const questions: FAQQuestion[] = rawFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  }));

  return {
    "@type": "FAQPage",
    mainEntity: questions,
    inLanguage: "ko-KR",
  };
}
