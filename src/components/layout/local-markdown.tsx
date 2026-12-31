import { MarkdownContent } from "@/components/ui/markdown-content";
import { LocalArticle } from "./language";
import { english } from "./translate";

export function LocalMarkdown(props: React.ComponentProps<typeof MarkdownContent>) {
  const source = <MarkdownContent {...props} />;
  const paragraphs = Array.isArray(props.content) ? props.content : props.content.split("\n\n");
  const translated = paragraphs.map(english);
  if (translated.some((text, i) => text === paragraphs[i])) return source;
  return <LocalArticle translated={<MarkdownContent {...props} content={translated} />}>{source}</LocalArticle>;
}
