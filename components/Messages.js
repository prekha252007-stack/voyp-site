import { formatDateTime } from '@/lib/util';

export default function Messages({ messages, viewer, writerName }) {
  if (!messages?.length) return <p className="meta">No messages yet.</p>;
  return (
    <div className="msgs">
      {messages.map((m) => {
        const who =
          m.sender === 'system' ? 'Update' : m.sender === viewer ? 'You' : m.sender === 'editor' ? 'Editorial team' : writerName || 'Writer';
        return (
          <div key={m.id} className={`msg ${m.sender}`}>
            <div className="h"><strong>{who}</strong> · {formatDateTime(m.created_at)}</div>
            <div className="b">{m.body}</div>
          </div>
        );
      })}
    </div>
  );
}
