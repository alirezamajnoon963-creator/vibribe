import { useState, useEffect } from 'react';
import { useAuth } from '../store/auth';
import { getComments, addComment } from '../lib/api';
import { toast } from '../components/Toast';
import { Avatar } from './Avatar';
import { useFont } from '../hooks/useFont';
import { isUserOnline } from '../lib/timeUtils';

export function CommentsModal({ post, onClose, onRefresh }: { post: any, onClose: () => void, onRefresh: () => void }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);

  async function load() {
    const res = await getComments(post.id);
    setComments(res || []);
  }

  useEffect(() => { load(); }, [post.id]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || !user) return;
    setIsCommenting(true);
    try {
      const res = await addComment(post.id, user, newComment);
      if (res.success) { setNewComment(''); load(); onRefresh(); }
      else { toast.error('Failed'); }
    } catch { toast.error('Error'); } finally { setIsCommenting(false); }
  }

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex flex-col justify-end animate-fade-in">
      <div className="bg-surface-card w-full max-h-[80vh] rounded-t-3xl flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-white/10">
          <h2 className="font-bold text-lg font-clash">Comments</h2>
          <button onClick={onClose} className="text-2xl text-ink-tertiary hover:text-white">✕</button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {comments.length === 0 ? <p className="text-center text-ink-tertiary mt-4">No comments yet.</p> : comments.map(c => (
              <div key={c.id} className="flex gap-3">
                <Avatar src={c.avatar_url} name={c.display_name} size="sm" tier={c.tier} isOnline={isUserOnline(c.last_seen)} />
                <div className="bg-surface-raised rounded-xl p-3 flex-1">
                  <p className="font-bold text-xs text-white mb-1">{c.display_name}</p>
                  <p className="text-sm text-gray-200">{c.content}</p>
                </div>
              </div>
            ))
          }
        </div>
        <form onSubmit={submit} className="p-4 border-t border-white/10 flex gap-2 bg-surface-base">
          <input type="text" placeholder="Add a comment..." className="input-base py-2 text-sm" value={newComment} onChange={e => setNewComment(e.target.value)} />
          <button type="submit" disabled={isCommenting || !newComment.trim()} className="bg-brand-500 text-black px-4 py-2 rounded-xl font-bold text-sm disabled:opacity-50">Post</button>
        </form>
      </div>
    </div>
  );
}
