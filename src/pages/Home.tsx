import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../store/auth';
import { useNavigate } from 'react-router-dom';
import { getPosts, createPost, toggleLikePost, getStories, createStory, deletePost, toggleSavePost, getComments, addComment } from '../lib/api';
import { toast } from '../components/Toast';
import { Avatar } from '../components/Avatar';
import { isUserOnline } from '../lib/timeUtils';

const LONG_CATEGORIES = ['FPS', 'MOBA', 'Battle Royale', 'Horror', 'RPG', 'Sports', 'Highlights', 'Tutorials', 'Funny', 'Esports', 'Speedrun', 'Stream', 'IRL', 'Other'];

export function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<any[]>([]);
  const [newPostText, setNewPostText] = useState('');
  const [postImage, setPostImage] = useState<string | null>(null);
  const [isPosting, setIsPosting] = useState(false);
  const [stories, setStories] = useState<any[]>([]);
  const [activeStory, setActiveStory] = useState<any>(null);
  const storyFileRef = useRef<HTMLInputElement>(null);
  const [activePostForComments, setActivePostForComments] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  async function loadData() {
    if (!user) return;
    try {
      const [fetchedPosts, fetchedStories] = await Promise.all([getPosts(), getStories()]);
      setPosts(fetchedPosts || []);
      const groupedStories = (fetchedStories || []).reduce((acc: any, story: any) => {
        const userId = story.user?.user_id || story.userId;
        if (!acc[userId]) acc[userId] = { user: story.user, stories: [story] };
        else acc[userId].stories.push(story);
        return acc;
      }, {});
      setStories(Object.values(groupedStories));
    } catch (e) { console.error(e); }
  }

  useEffect(() => { if (user) loadData(); }, [user]);

  async function handleCreatePost() {
    if (user && user.tier === 'bronze') {
      toast.error('Only Silver and Premium users can post!');
      return;
    }
    if ((!newPostText.trim() && !postImage) || isPosting) return;
    if (selectedCategories.length < 2) return toast.error('Please select at least 2 categories');
    setIsPosting(true);
    try {
      const res = await createPost({ user, content: newPostText, mediaUrl: postImage, categories: selectedCategories });
      if (res.success) { setNewPostText(''); setPostImage(null); setSelectedCategories([]); toast.success('Posted! 🎉'); loadData(); }
      else toast.error('Failed to post');
    } catch (err) { toast.error('Network error'); } finally { setIsPosting(false); }
  }

  async function handleLike(postId: number) {
    if (!user) return;
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const isLiked = p.likes?.includes(user.id);
        const newLikes = isLiked ? p.likes.filter((id: number) => id !== user.id) : [...(p.likes || []), user.id];
        return { ...p, likes: newLikes };
      }
      return p;
    }));
    try { await toggleLikePost(postId, user.id); } catch { toast.error('Network error'); loadData(); }
  }

  async function handleStoryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    toast.info('Uploading story...');
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const res = await createStory(user, 'Video Story 🎥', reader.result as string);
      if (res.success) { toast.success('Story uploaded!'); loadData(); }
      else toast.error('Upload failed!');
    };
  }

  async function openComments(post: any) {
    setActivePostForComments(post);
    const res = await getComments(post.id);
    setComments(res || []);
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || !user || !activePostForComments) return;
    setIsCommenting(true);
    try {
      const res = await addComment(activePostForComments.id, user, newComment);
      if (res.success) { setNewComment(''); const updated = await getComments(activePostForComments.id); setComments(updated || []); loadData(); }
      else toast.error('Failed to comment');
    } catch { toast.error('Network error'); } finally { setIsCommenting(false); }
  }

  async function handleSavePost(postId: number) {
    if (!user) return;
    const res = await toggleSavePost(postId, user.id);
    if (res.success) toast.success('Post Saved! 📑'); else toast.error('Failed to save');
  }

  function handleShare(post: any) {
    if (navigator.share) navigator.share({ title: 'VIBRIBE', text: post.content, url: window.location.href }).catch(() => {});
    else { navigator.clipboard.writeText(window.location.href); toast.success('Link copied! 🔗'); }
  }

  if (!user) return null;

  return (
    <div className="max-w-lg mx-auto relative pb-20 p-4">
      

      
      {activePostForComments && (
        <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex flex-col justify-end animate-fade-in">
          <div className="bg-surface-card w-full max-h-[80vh] rounded-t-3xl flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-white/10">
              <h2 className="font-bold text-lg font-clash">Comments</h2>
              <button onClick={() => setActivePostForComments(null)} className="text-2xl text-ink-tertiary hover:text-white">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {comments.length === 0 ? <p className="text-center text-ink-tertiary mt-4">No comments yet.</p> : comments.map(c => (
                  <div key={c.id} className="flex gap-3">
                    <Avatar src={c.avatar_url} name={c.display_name} size="sm" tier={c.tier} isOnline={isUserOnline(c.last_seen)} />
                    <div className="bg-surface-raised rounded-xl p-3 flex-1">
                      <p className="font-bold text-xs text-white mb-1">{c.display_name} <span className="text-ink-tertiary font-normal">@{c.username}</span></p>
                      <p className="text-sm text-gray-200">{c.content}</p>
                    </div>
                  </div>
                ))
              }
            </div>
            <form onSubmit={submitComment} className="p-4 border-t border-white/10 flex gap-2 bg-surface-base">
              <input type="text" placeholder="Add a comment..." className="input-base py-2 text-sm" value={newComment} onChange={e => setNewComment(e.target.value)} />
              <button type="submit" disabled={isCommenting || !newComment.trim()} className="bg-brand-500 text-black px-4 py-2 rounded-xl font-bold text-sm disabled:opacity-50">Post</button>
            </form>
          </div>
        </div>
      )}

      {activeStory && (
        <div className="fixed inset-0 z-[9999] bg-black flex flex-col animate-fade-in">
          <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar src={activeStory.user.avatar_url} name={activeStory.user.display_name} size="sm" />
              <div>
                <p className="text-white font-bold text-sm">{activeStory.user.display_name}</p>
                <p className="text-gray-300 text-xs">@{activeStory.user.username}</p>
              </div>
            </div>
            <button onClick={() => setActiveStory(null)} className="text-white text-3xl hover:text-gray-300">✕</button>
          </div>
          <div className="flex-1 flex items-center justify-center relative bg-black">
            <video src={activeStory.stories[0].mediaUrl} autoPlay controls={false} className="max-w-full max-h-full object-contain" onEnded={() => setActiveStory(null)} playsInline />
          </div>
        </div>
      )}

      <div className="flex gap-4 overflow-x-auto pb-4 border-b border-white/5 items-start custom-scrollbar">
        <div className="flex flex-col items-center gap-1 shrink-0 cursor-pointer" onClick={() => storyFileRef.current?.click()}>
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-brand-500 flex items-center justify-center text-2xl text-brand-500 bg-surface-raised shrink-0">+</div>
          <span className="text-[10px] text-ink-secondary text-center">Add Story</span>
          <input type="file" accept="video/*" className="hidden" ref={storyFileRef} onChange={handleStoryUpload} />
        </div>
        {stories.map((s: any) => (
          <div key={s.user.id} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer" onClick={() => setActiveStory(s)}>
            <div className="w-16 h-16 rounded-full border-2 border-brand-500 p-0.5 hover:scale-105 transition">
              <div className="w-full h-full rounded-full overflow-hidden"><Avatar src={s.user.avatar_url} name={s.user.display_name} size="full" /></div>
            </div>
            <span className="text-[10px] text-ink-secondary text-center w-16 truncate">
              {console.log('STORY DEBUG:', { storyUserId: s.user.user_id, currentUserId: user.id })}
              {console.log('STORY DEBUG:', { storyUserId: s.user.user_id, currentUserId: user.id })}
              {s.user.user_id === user.id ? (
                <span className="text-blue-400 font-bold">(you)</span>
              ) : (
                s.user.display_name
              )}
            </span>
          </div>
        ))}
      </div>

      <div className="my-4 flex justify-between items-center p-4 rounded-2xl cursor-pointer hover:brightness-110 transition explore-royal" onClick={() => navigate('/explore')}>
        <div className="flex flex-col">
          <span className="text-3xl text-blue-300 font-clash transition tracking-wider">EXPLORE</span>
          <span className="text-[10px] text-blue-200/70 transition mt-1">Discover new vibes ✨</span>
        </div>
      </div>

      <div className="my-4 p-4 border-2 border-red-800 rounded-2xl bg-surface-card/50 shadow-[0_0_15px_rgba(153,27,27,0.3)]">
        <div className="flex justify-between items-center mb-3">
          <label className="cursor-pointer flex items-center gap-2 text-brand-400 text-sm font-semibold bg-surface-raised px-3 py-1.5 rounded-lg hover:bg-white/10 transition border border-white/5">
            <span className="text-xl">📷</span><span>Upload Image</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) { const reader = new FileReader(); reader.onloadend = () => setPostImage(reader.result as string); reader.readAsDataURL(file); }
            }} />
          </label>
          <button onClick={() => setShowCategoryModal(true)} className="flex items-center gap-1 text-xs bg-surface-raised px-3 py-1.5 rounded-lg text-ink-secondary hover:text-white transition border border-white/5">
            <span>🏷️</span><span>{selectedCategories.length > 0 ? `${selectedCategories.length} Tags` : 'Add Tags'}</span>
          </button>
        </div>
        <textarea className="w-full bg-surface-raised text-white p-3 rounded-xl resize-none outline-none text-sm placeholder-ink-tertiary mb-2" placeholder="What's happening on VIBRIBE?" value={newPostText} onChange={e => setNewPostText(e.target.value)} />
        {postImage && (
          <div className="relative mb-3">
            <img src={postImage} className="w-full max-h-60 object-cover rounded-xl" />
            <button onClick={() => setPostImage(null)} className="absolute top-2 right-2 bg-black/50 text-white rounded-full w-8 h-8 flex items-center justify-center">✕</button>
          </div>
        )}
        <div className="flex justify-end items-center mt-2">
          <button onClick={handleCreatePost} disabled={isPosting || (!newPostText.trim() && !postImage)} className="bg-brand-500 text-black px-6 py-2 rounded-xl font-bold text-sm disabled:opacity-50">{isPosting ? 'Posting...' : 'Post'}</button>
            {user?.tier === 'bronze' && <p className="text-[10px] text-ink-tertiary text-right mt-1">Only Silver & Premium can post</p>}
        </div>
      </div>

      <div className="space-y-4">
        {posts.map(post => {
          let bgClass = 'bg-surface-card';
          if (post.tier === 'gold') bgClass = 'bg-surface-card border border-yellow-500/30';
          else if (post.tier === 'silver') bgClass = 'bg-surface-card post-bg-silver border border-gray-400/30';
          else if (post.tier === 'bronze') bgClass = 'bg-surface-card post-bg-bronze border border-orange-700/30';

          return (
            <div key={post.id} className={`${bgClass} rounded-2xl p-4`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={post.tier === 'gold' ? 'p-[2px] rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : ''}>
                   <Avatar src={post.avatarUrl} name={post.displayName} size="md" tier={post.tier} isOnline={isUserOnline(post.last_seen)} />
                </div>
                <div>
                  <p className="font-bold text-sm text-white flex items-center gap-1">
                    {post.displayName}
                    {post.tier === 'gold' && <span className="text-[10px] bg-yellow-500 text-black px-1.5 py-0.5 rounded-full font-bold">PRO</span>}
                  </p>
                  <p className="text-xs text-ink-tertiary">@{post.username}</p>
                </div>
              </div>
              <p className="text-sm text-gray-200 mb-3 whitespace-pre-wrap">{post.content}</p>
              {post.mediaUrl && (
                <img src={post.mediaUrl.startsWith('data:') ? post.mediaUrl : `http://${window.location.hostname}:5000${post.mediaUrl}`} className="w-full rounded-xl mb-3 object-cover max-h-96" />
              )}
              <div className="flex items-center gap-4 text-ink-secondary mt-3 pt-3 border-t border-white/10">
                <button onClick={() => handleLike(post.id)} className="flex items-center gap-1 hover:text-red-500 transition">
                  {post.likes?.includes(user.id) ? '❤️' : '🤍'} <span className="text-xs">{post.likes?.length || 0}</span>
                </button>
                <button onClick={() => openComments(post)} className="flex items-center gap-1 hover:text-blue-400 transition">
                  💬 <span className="text-xs">{post.comments_count || 0}</span>
                </button>
                <button className="flex items-center gap-1 hover:text-purple-400 transition">
                  👁️ <span className="text-xs">{post.views || 0}</span>
                </button>
                <div className="flex items-center gap-3 ml-auto">
                  <button onClick={() => handleShare(post)} className="hover:text-green-400 transition text-lg">📤</button>
                  <button onClick={() => handleSavePost(post.id)} className="hover:text-yellow-400 transition text-lg">📑</button>
                  {post.userId === user.id && (
                    <button onClick={async () => {
                      if(window.confirm('Delete this post?')) { const res = await deletePost(post.id); if(res.success) { toast.success('Post deleted 🗑️'); loadData(); } }
                    }} className="hover:text-red-500 transition text-lg">🗑️</button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
