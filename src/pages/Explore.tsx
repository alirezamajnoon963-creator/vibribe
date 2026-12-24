import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../store/auth';
import { getPosts, toggleLikePost, getComments, addComment, trackView, getStories, createStory, addSearchHistory, getSearchHistory, deleteSearchHistory, clearSearchHistory } from '../lib/api';
import { getExploreVideos, getLongVideos } from '../lib/channelsApi';
import { toast } from '../components/Toast';
import { Avatar } from '../components/Avatar';

const LONG_CATEGORIES = ['All', 'Shooter', 'MOBA', 'Battle Royale', 'Horror and Survival', 'Open World', 'Sport and Racing', 'Other'];
const SHORT_CATEGORIES = ['All', 'Highlights', 'Tutorials', 'Funny Moment', 'Esports', 'Speedruns', 'News', 'IRL', 'Other'];

export function Explore() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'long' | 'shorts' | 'stream'>('long');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState<any[]>([]);
  const [showSearchHistory, setShowSearchHistory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [posts, setPosts] = useState<any[]>([]);
  const [longVideos, setLongVideos] = useState<any[]>([]);
  const [sortBy, setSortBy] = useState<'newest' | 'views' | 'likes'>('newest');
  const [periodFilter, setPeriodFilter] = useState<'all' | 'today' | 'week' | 'month' | 'year'>('all');
  const [liveStreams, setLiveStreams] = useState<any[]>([]);
  const [channelVideos, setChannelVideos] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const storyFileRef = useRef<HTMLInputElement>(null);

  const [activePostForComments, setActivePostForComments] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);

  async function loadData() {
    if (!user) return;
    try {
      const [fetchedPosts, fetchedStories, fetchedChannelVideos] = await Promise.all([getPosts(), getStories(), getExploreVideos()]);
      const fetchedLong = await getLongVideos({ sort: sortBy, period: periodFilter });
      setLongVideos(fetchedLong);
      fetch(`http://${window.location.hostname}:5000/api/live`).then(r => r.json()).then(d => { if (d.success) setLiveStreams(d.streams); }).catch(() => {});
      setPosts(fetchedPosts || []);
      setStories(fetchedStories || []);
      setChannelVideos(fetchedChannelVideos || []);
    } catch (e) { console.error(e); }
  }

  useEffect(() => { loadData(); }, [user, sortBy, periodFilter]);

  async function handleStoryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    toast.info('Uploading short...');
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      const res = await createStory(user, 'Short Video 🎬', base64);
      if (res.success) { toast.success('Short uploaded!'); loadData(); }
      else toast.error('Upload failed!');
    };
  }

  async function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim().length >= 2) {
      await addSearchHistory(searchQuery.trim());
      const h = await getSearchHistory();
      setSearchHistory(h);
    }
    setShowSearchHistory(false);
  }

  async function loadSearchHistory() {
    const h = await getSearchHistory();
    setSearchHistory(h);
  }

  async function handleSelectHistory(q: string) {
    setSearchQuery(q);
    setShowSearchHistory(false);
  }

  async function handleDeleteHistory(id: number, e: React.MouseEvent) {
    e.stopPropagation();
    await deleteSearchHistory(id);
    loadSearchHistory();
  }

  async function handleClearHistory() {
    await clearSearchHistory();
    setSearchHistory([]);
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
      if (res.success) {
        setNewComment('');
        const updated = await getComments(activePostForComments.id);
        setComments(updated || []);
      }
    } catch { toast.error('Network error'); } finally { setIsCommenting(false); }
  }

  const currentCategories = activeTab === 'long' ? LONG_CATEGORIES : SHORT_CATEGORIES;
  const mappedChannelVideos = channelVideos.map(v => ({
      id: 'ch-' + v.id,
      mediaUrl: `http://${window.location.hostname}:5000${v.media_url}`,
      content: v.title || v.content,
      displayName: v.channel_name,
      avatarUrl: v.channel_avatar,
      views: v.views || 0,
      likes: [],
      comments_count: 0,
      categories: ['All'],
      isChannelVideo: true,
      channelId: v.channel_id
    }));
    
    const filteredLongPosts = longVideos.filter(v => {
      if (searchQuery && !v.title?.toLowerCase().includes(searchQuery.toLowerCase()) && !v.channel_name?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  
  const shortPosts = posts.filter(p => p.mediaUrl && p.mediaUrl.match(/\.(mp4|webm|ogg)$/i) && p.categories && (p.categories.includes('Highlights') || p.categories.includes('Tutorials') || p.categories.includes('Funny Moment')));
  const allShorts = [...shortPosts, ...stories];

  return (
    <div className="max-w-lg mx-auto relative pb-20 bg-surface-base min-h-screen">
      
      <div className="sticky top-0 z-30 bg-surface-base/90 backdrop-blur-md pt-4 px-4 border-b border-white/5">
        
        <div className="flex justify-between gap-2 mb-4 h-12">
          <button onClick={() => { setActiveTab('long'); setSelectedCategory('All'); }} className={`tab-box ${activeTab === 'long' ? 'active-effect' : 'opacity-60 grayscale hover:grayscale-0'}`}>
            <span>Long Videos</span>
          </button>
          <button onClick={() => { setActiveTab('shorts'); setSelectedCategory('All'); }} className={`tab-box ${activeTab === 'shorts' ? 'active-effect' : 'opacity-60 grayscale hover:grayscale-0'}`}>
             <span>Shorts</span>
          </button>
          <button onClick={() => { setActiveTab('stream'); setSelectedCategory('All'); }} className={`tab-box flex-none w-[80px] ${activeTab === 'stream' ? 'active-effect' : 'opacity-60 grayscale hover:grayscale-0'}`}>
             <span>Stream</span>
          </button>
        </div>

        <div className="pb-3 flex gap-2">
          <div className="relative w-full">
            <form onSubmit={handleSearchSubmit}>
              <input
                type="text"
                placeholder="Search..."
                className="input-base py-2 text-sm rounded-full w-full"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => { setShowSearchHistory(true); loadSearchHistory(); }}
                onBlur={() => setTimeout(() => setShowSearchHistory(false), 200)}
              />
            </form>
            {showSearchHistory && searchHistory.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-surface-card border border-white/10 rounded-xl shadow-lg z-50 max-h-64 overflow-y-auto">
                <div className="flex justify-between items-center p-2 border-b border-white/10">
                  <span className="text-xs text-ink-tertiary">Recent Searches</span>
                  <button onClick={handleClearHistory} className="text-xs text-red-400">Clear All</button>
                </div>
                {searchHistory.map(h => (
                  <div
                    key={h.id}
                    onClick={() => handleSelectHistory(h.query)}
                    className="flex items-center justify-between p-2 hover:bg-white/5 cursor-pointer"
                  >
                    <span className="text-sm text-white">🔍 {h.query}</span>
                    <button onClick={(e) => handleDeleteHistory(h.id, e)} className="text-xs text-ink-tertiary">✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        {activeTab === 'long' && (
          <>
            <select value={sortBy} onChange={e => setSortBy(e.target.value as any)} className="bg-surface-raised text-white text-xs rounded-full px-3 py-1 border border-white/10">
              <option value="newest">Newest</option>
              <option value="views">Most Viewed</option>
              <option value="likes">Most Liked</option>
            </select>
            <select value={periodFilter} onChange={e => setPeriodFilter(e.target.value as any)} className="bg-surface-raised text-white text-xs rounded-full px-3 py-1 border border-white/10">
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </>
        )}
          {activeTab === 'shorts' && (
            <>
              <button onClick={() => storyFileRef.current?.click()} className="bg-brand-500 text-black w-10 h-10 rounded-full flex items-center justify-center text-2xl font-bold shrink-0">+</button>
              <input type="file" accept="video/*" className="hidden" ref={storyFileRef} onChange={handleStoryUpload} />
            </>
          )}
        </div>

        {activeTab !== 'stream' && (
          <div className="flex overflow-x-auto gap-2 pb-3 custom-scrollbar">
            {currentCategories.map(cat => (
              <button key={cat} onClick={() => setSelectedCategory(cat)} className={`whitespace-nowrap px-3 py-1 rounded-full text-xs transition ${selectedCategory === cat ? 'bg-brand-500 text-black font-bold' : 'bg-surface-raised text-ink-secondary hover:bg-white/10'}`}>
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {activeTab === 'long' && (
        <div className="p-4 flex flex-col gap-4">
          {filteredLongPosts.length === 0 ? (
            <div className="flex flex-col items-center justify-center mt-20 text-ink-tertiary">
              <span className="text-4xl mb-2">🎬</span><p>No long videos found.</p>
            </div>
          ) : (
            filteredLongPosts.map(post => (
              <div key={post.id} className="flex flex-col gap-2 bg-surface-card border border-white/5 rounded-xl p-2">
                <div className="w-full aspect-video bg-black rounded-lg overflow-hidden shadow-sm border border-white/10">
                  <div className="w-full h-full relative cursor-pointer" onClick={() => window.location.href = `#/watch/${post.id}`}>
                  <video src={post.media_url?.startsWith("http") ? post.media_url : `http://${window.location.hostname}:5000${post.media_url}`} className="w-full h-full object-cover pointer-events-none" />
                  <div className="absolute inset-0 flex items-start justify-center pt-20">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center shadow-2xl" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="white" viewBox="0 0 24 24" className="w-8 h-8 ml-1 drop-shadow-lg">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  </div>
                </div>
                </div>
                <div className="flex gap-2 mt-1">
                  <Avatar
                    src={post.channel_avatar
                      ? (post.channel_avatar.startsWith('http') || post.channel_avatar.startsWith('data:')
                          ? post.channel_avatar
                          : `http://${window.location.hostname}:5000${post.channel_avatar}`)
                      : null}
                    name={post.channel_name}
                    size="md"
                  />
                  <div className="flex-1">
                    <h3 className="font-bold text-white text-sm leading-tight">{post.title || post.content || 'Untitled Video'}</h3>
                    <p className="text-xs text-ink-tertiary mt-1">{post.channel_name}</p>
                    <p className="text-xs text-ink-tertiary">👁️ {post.views || 0} views</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-ink-secondary mt-2 ml-14">
                  <button disabled className="flex items-center gap-1 text-ink-tertiary text-sm">❤️ {post.likes?.length || 0}</button>
                  <button disabled className="flex items-center gap-1 text-ink-tertiary text-sm">💬 {post.comments_count || 0}</button>
                  <button onClick={() => window.location.href = `#/channel/${post.channel_id}`} className="flex items-center gap-1 hover:text-brand-400 transition text-sm">📢 Channel</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'shorts' && (
        <div className="snap-y snap-mandatory overflow-y-auto h-[calc(100vh-200px)] bg-black">
          {allShorts.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-full text-ink-tertiary">
              <span className="text-4xl mb-2">📱</span><p>No shorts found.</p>
            </div>
          ) : (
            allShorts.map(post => (
              <div key={post.id} className="relative w-full h-full snap-start flex items-center justify-center bg-black">
                <video src={post.mediaUrl || post.media_url} autoPlay loop controls={false} className="w-full h-full object-contain" onClick={(e) => { const v = e.currentTarget; v.paused ? v.play() : v.pause(); }} playsInline />
                <div className="absolute bottom-20 left-4 right-16 text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <Avatar src={post.avatarUrl || post.avatar_url} name={post.displayName || post.display_name} size="sm" />
                    <span className="font-bold text-sm">{post.displayName || post.display_name}</span>
                  </div>
                  <p className="text-sm">{post.content}</p>
                </div>
                <div className="absolute bottom-20 right-4 flex flex-col items-center gap-6">
                  <button onClick={() => handleLike(post.id)} className="flex flex-col items-center text-white hover:text-red-500 transition"><span className="text-3xl">{post.likes?.includes(user.id) ? '❤️' : '🤍'}</span><span className="text-xs">{post.likes?.length || 0}</span></button>
                  <button onClick={() => openComments(post)} className="flex flex-col items-center text-white hover:text-blue-400 transition"><span className="text-3xl">💬</span><span className="text-xs">{post.comments_count || 0}</span></button>
                  <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Copied!'); }} className="flex flex-col items-center text-white hover:text-green-400 transition"><span className="text-3xl">📤</span><span className="text-xs">Share</span></button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'stream' && (
        <div className="p-4 space-y-4">
          <button
            onClick={() => window.location.href = '#/live/host'}
            className="w-full py-3 bg-red-600 text-white font-bold rounded-xl"
          >
            🔴 Go Live
          </button>

          {liveStreams.length === 0 ? (
            <div className="flex flex-col items-center justify-center mt-10 text-ink-tertiary">
              <span className="text-4xl mb-2 text-emerald-500">🔴</span>
              <p className="text-white font-bold mb-2">No Live Streams</p>
              <p className="text-sm text-center">Be the first to go live!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {liveStreams.map(stream => (
                <div
                  key={stream.id}
                  onClick={() => window.location.href = `#/live/${stream.id}`}
                  className="card p-4 flex items-center gap-3 cursor-pointer hover:bg-surface-raised"
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden">
                    {stream.avatar_url ? (
                      <img src={stream.avatar_url} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gray-700 flex items-center justify-center text-white text-xl">
                        {(stream.display_name || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white text-sm truncate">{stream.title}</p>
                    <p className="text-xs text-ink-tertiary">{stream.display_name}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-red-500 text-xs font-bold">🔴 LIVE</span>
                    <p className="text-xs text-ink-tertiary mt-1">👁 {stream.viewer_count}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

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
                    <Avatar src={c.avatar_url} name={c.display_name} size="sm" />
                    <div className="bg-surface-raised rounded-xl p-3 flex-1">
                      <p className="font-bold text-xs text-white mb-1">{c.display_name}</p>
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
    </div>
  );
}
