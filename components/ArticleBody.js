import ReactMarkdown from 'react-markdown';
import { isRich, renderHtml } from '@/lib/richtext';

/** Shows a piece's text. New pieces are cleaned HTML; older pieces are Markdown and render exactly as before. */
export default function ArticleBody({ content }) {
  if (isRich(content)) {
    return <div className="prose" dangerouslySetInnerHTML={{ __html: renderHtml(content) }} />;
  }
  return (
    <div className="prose">
      <ReactMarkdown skipHtml>{content}</ReactMarkdown>
    </div>
  );
}
