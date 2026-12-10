export function PostCard({ post }: { post: any }) {
  return (
    <div className="bg-surface-card rounded-2xl p-4">
      <p className="text-sm text-gray-200 mb-3 whitespace-pre-wrap">{post.content}</p>
      <div className="text-ink-secondary text-sm">Likes: {post.likes?.length || 0}</div>
    </div>
  );
}
