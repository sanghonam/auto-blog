import { Prose } from "@/components/ui/prose";
import { markdownToHtml } from "@/lib/markdown";

interface PostArticleProps {
  contentMarkdown: string;
}

export async function PostArticle({ contentMarkdown }: PostArticleProps) {
  const html = await markdownToHtml(contentMarkdown);

  return (
    <Prose>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </Prose>
  );
}
