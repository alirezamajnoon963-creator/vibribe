import { useFont } from '../hooks/useFont';
export function PostCard({ post }: { post: any }) {
  const fontClass = useFont();
  return (
    <div className="bg-surface-card rounded-2xl p-4">
      {post.is_promoted && (
        <span className="text-[9px] bg-yellow-500/20 text-yellow-400 px-1.5 py-0.5 rounded-full font-bold">🚀 Promoted</span>
      )}
      <p className={`text-sm text-gray-200 mb-3 whitespace-pre-wrap ${fontClass}`}>{post.content}</p>
      <div className="text-ink-secondary text-sm">Likes: {post.likes?.length || 0}</div>
    </div>
  );
}