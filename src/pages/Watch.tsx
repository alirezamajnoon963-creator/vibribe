import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { getPosts, getComments, addComment, toggleLikePost, trackView, toggleLikeComment, getCommentReplies, toggleDislikeVideo, toggleSaveVideo, isVideoSaved, addToWatchHistory, setVideoChapters } from '../lib/api';
import { toggleSubscribe, getChannelUserSettings, getLongVideos, likeChannelPost, addPostComment, getChannelCommentReplies, getPostComments, getVideoPlaylists } from '../lib/channelsApi';
import { Avatar } from '../components/Avatar';
import { toast } from '../components/Toast';

const API_URL = `http://${window.location.hostname}:5000/api`;

export function Watch() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const postId = parseInt(id || '0');

  const [post, setPost] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replies, setReplies] = useState<{ [key: number]: any[] }>({});
  const [openReplies, setOpenReplies] = useState<{ [key: number]: boolean }>({});
  const [loading, setLoading] = useState(true);
  const [subscribed, setSubscribed] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [videoPlaylists, setVideoPlaylists] = useState<any[]>([]);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [currentQuality, setCurrentQuality] = useState<string>('original');
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [liked, setLiked] = useState(false);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [videoEnded, setVideoEnded] = useState(false);
  const [showChaptersModal, setShowChaptersModal] = useState(false);
  const [chaptersForm, setChaptersForm] = useState<Array<{time: number, title: string}>>([]);
  const [isChannelAdmin, setIsChannelAdmin] = useState(false);

  async function load() {
    if (!postId) return;
    setLoading(true);
    try {
      // اول از getLongVideos (ویدیوهای کانال)
      const longVideos = await getLongVideos();
      let found = longVideos.find((v: any) => v.id === postId);
      
      // اگه پیدا نشد، از getPosts (ویدیوهای معمولی)
      if (!found) {
        const allPosts = await getPosts();
        found = allPosts.find((p: any) => p.id === postId);
      }

      if (found) {
        setPost(found);
        // برای کانال از getPostComments، برای معمولی از getComments
        let c;
        if (found.channel_id) {
          c = await getPostComments(found.channel_id, postId);
        } else {
          c = await getComments(postId);
        }
        setComments(c || []);
        // ویدیوهای مرتبط
        setRelated(longVideos.filter((v: any) => v.id !== postId).slice(0, 10));
      }
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  useEffect(() => { load(); }, [postId]);

  useEffect(() => {
    if (postId && user) isVideoSaved(postId).then(setSaved);
    if (postId) getVideoPlaylists(postId).then(setVideoPlaylists);
  }, [postId, user]);

  useEffect(() => {
    if (postId && post) getVideoPlaylists(postId).then(setPlaylists);
  }, [postId, post]);

  useEffect(() => {
    if (post?.channel_id && user) {
      getChannelUserSettings(post.channel_id).then((res: any) => {
        if (res.success && res.role) {
          setIsChannelAdmin(res.role === 'owner' || res.role === 'admin');
        }
      }).catch(() => {});
    }
  }, [post, user]);

  // یه بار trackView (جدا از load)
  useEffect(() => {
    if (postId) {
      trackView(postId);
      if (user) addToWatchHistory(postId);
    }
  }, [postId, user]);

  useEffect(() => {
    if (post?.channel_id && user) {
      getChannelUserSettings(post.channel_id).then((res: any) => {
        if (res.success) {
          // چک کن که role هست یا نه (member/owner/admin)
          if (res.role === 'member' || res.role === 'admin' || res.role === 'owner') {
            setSubscribed(true);
          }
        }
      }).catch(() => {});
    }
  }, [post, user]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, post]);

  useEffect(() => {
    if (videoRef.current && post) {
      const urls = post.media_urls || {};
      const newUrl = currentQuality === 'original'
        ? (post.media_url || post.mediaUrl)
        : urls[currentQuality];
      if (newUrl) {
        const fullUrl = newUrl.startsWith('http') ? newUrl : `http://${window.location.hostname}:5000${newUrl}`;
        if (videoRef.current.src !== fullUrl) {
          const wasPlaying = !videoRef.current.paused;
          videoRef.current.src = fullUrl;
          if (wasPlaying) videoRef.current.play().catch(() => {});
        }
      }
    }
  }, [currentQuality, post]);

  const qualityOptions = ['480p', '720p', '1080p', 'original'];

  const speeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  function openChaptersModal() {
    setChaptersForm(post.chapters || []);
    setShowChaptersModal(true);
  }

  function addChapter() {
    setChaptersForm([...chaptersForm, { time: 0, title: '' }]);
  }

  function updateChapter(idx: number, field: 'time' | 'title', value: any) {
    const updated = [...chaptersForm];
    if (field === 'time') updated[idx].time = parseFloat(value) || 0;
    else updated[idx].title = value;
    setChaptersForm(updated);
  }

  function removeChapter(idx: number) {
    setChaptersForm(chaptersForm.filter((_, i) => i !== idx));
  }

  async function saveChapters() {
    if (!post?.channel_id) return;
    const res = await setVideoChapters(post.channel_id, post.id, chaptersForm);
    if (res.success) {
      toast.success('Chapters saved! 📑');
      setShowChaptersModal(false);
      load();
    } else {
      toast.error(res.message || 'Failed');
    }
  }

  async function handleDislike() {
    if (!user || !post) return;
    if (post.channel_id) {
      const res = await toggleDislikeVideo(post.id);
      if (res.success) {
        setDisliked(res.disliked);
        if (res.disliked) setLiked(false);
        load();
      }
    }
  }

  async function handleLike() {
    if (!user || !post) return;
    if (post.channel_id) {
      const res = await likeChannelPost(post.channel_id, post.id);
      if (res.success) {
        setLiked(res.liked);
        if (res.liked) setDisliked(false);
      }
    } else {
      await toggleLikePost(post.id, user.id);
    }
    load();
  }

  async function handleComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || !user || !post) return;
    const res = post.channel_id
      ? await addPostComment(post.channel_id, post.id, newComment)
      : await addComment(post.id, user, newComment);
    if (res.success) {
      setNewComment('');
      const c = post.channel_id
        ? await getPostComments(post.channel_id, post.id)
        : await getComments(post.id);
      setComments(c || []);
    }
  }

  async function handleSubscribe() {
    if (!post?.channel_id || !user) return;
    const res = await toggleSubscribe(post.channel_id);
    if (res.success) {
      setSubscribed(res.subscribed);
      toast.success(res.subscribed ? 'Subscribed! 🔔' : 'Unsubscribed');
    } else {
      toast.error(res.message || 'Failed');
    }
  }

  async function handleLikeComment(commentId: number) {
    if (!user) return;
    const res = await toggleLikeComment(commentId);
    if (res.success) {
      const c = await getComments(postId);
      setComments(c || []);
    }
  }

  async function toggleReplies(commentId: number) {
    const isOpen = openReplies[commentId];
    if (isOpen) {
      setOpenReplies(prev => ({ ...prev, [commentId]: false }));
    } else {
      if (!replies[commentId]) await loadReplies(commentId);
      setOpenReplies(prev => ({ ...prev, [commentId]: true }));
    }
  }

  async function loadReplies(commentId: number) {
    const r = post?.channel_id
      ? await getChannelCommentReplies(post.channel_id, post.id, commentId)
      : await getCommentReplies(commentId);
    setReplies(prev => ({ ...prev, [commentId]: r }));
  }

  async function handleReply(commentId: number) {
    if (!replyText.trim() || !user || !post) return;
    const res = post.channel_id
      ? await addPostComment(post.channel_id, post.id, replyText, commentId)
      : await addComment(post.id, user, replyText, commentId);
    if (res.success) {
      setReplyText('');
      setReplyingTo(null);
      loadReplies(commentId);
    }
  }

  async function handleSave() {
    if (!post || !user) return;
    const res = await toggleSaveVideo(post.id);
    if (res.success) {
      setSaved(res.saved);
      toast.success(res.saved ? 'Saved to Watch Later 🔖' : 'Removed from Watch Later');
    }
  }

  function share() {
    if (navigator.share) {
      navigator.share({ title: post.content, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied! 🔗');
    }
  }

  if (loading) return <div className="p-8 text-center text-ink-tertiary">Loading...</div>;
  if (!post) return <div className="p-8 text-center text-ink-tertiary">Video not found</div>;

  const mediaUrl = post.media_url || post.mediaUrl;
  const isVideo = mediaUrl && mediaUrl.match(/\.(mp4|webm|ogg)$/i);

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* Video Player */}
      <div className="relative w-full aspect-video bg-black">
        <button
          onClick={() => nav(-1)}
          className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-sm rounded-full w-10 h-10 flex items-center justify-center text-white"
        >
          ←
        </button>

        {/* Quality + Speed Buttons */}
        <div className="absolute top-4 right-4 z-10 flex gap-2">
          {/* Quality */}
          {post?.media_urls && Object.keys(post.media_urls).length > 1 && (
            <div className="relative">
              <button
                onClick={() => { setShowQualityMenu(!showQualityMenu); setShowSpeedMenu(false); }}
                className="bg-black/60 backdrop-blur-sm rounded-full px-3 h-10 flex items-center justify-center text-white text-sm font-bold"
              >
                {currentQuality === 'original' ? 'Auto' : currentQuality}
              </button>
              {showQualityMenu && (
                <div className="mt-1 bg-black/90 backdrop-blur-sm rounded-xl p-1 min-w-[90px] absolute right-0">
                  {qualityOptions.filter(q => q === 'original' || post.media_urls[q]).map(q => (
                    <button
                      key={q}
                      onClick={() => { setCurrentQuality(q); setShowQualityMenu(false); }}
                      className={`w-full px-3 py-1.5 text-sm text-left rounded-lg whitespace-nowrap ${currentQuality === q ? 'bg-brand-500 text-black font-bold' : 'text-white hover:bg-white/10'}`}
                    >
                      {q === 'original' ? 'Auto' : q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {/* Speed */}
          <div className="relative">
            <button
              onClick={() => { setShowSpeedMenu(!showSpeedMenu); setShowQualityMenu(false); }}
              className="bg-black/60 backdrop-blur-sm rounded-full px-3 h-10 flex items-center justify-center text-white text-sm font-bold"
            >
              {playbackRate}x
            </button>
            {showSpeedMenu && (
              <div className="mt-1 bg-black/90 backdrop-blur-sm rounded-xl p-1 min-w-[80px] absolute right-0">
                {speeds.map(s => (
                  <button
                    key={s}
                    onClick={() => { setPlaybackRate(s); setShowSpeedMenu(false); }}
                    className={`w-full px-3 py-1.5 text-sm text-left rounded-lg ${playbackRate === s ? 'bg-brand-500 text-black font-bold' : 'text-white hover:bg-white/10'}`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        {isVideo ? (
          <video
            ref={videoRef}
            src={mediaUrl?.startsWith('http') ? mediaUrl : `http://${window.location.hostname}:5000${mediaUrl}`}
            controls
            autoPlay
            playsInline
            className="w-full h-full object-contain"
            onEnded={() => setVideoEnded(true)}
          />
        ) : post.mediaUrl ? (
          <img src={mediaUrl} className="w-full h-full object-contain" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">🎬</div>
        )}

        {/* End Screen Overlay */}
        {videoEnded && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center p-4 z-20">
            <h2 className="text-white text-xl font-bold mb-4">Up next</h2>
            <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
              {related.slice(0, 2).map(r => (
                <div
                  key={r.id}
                  onClick={() => { window.location.href = `#/watch/${r.id}`; }}
                  className="cursor-pointer"
                >
                  <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden">
                    {r.media_url && (
                      <video src={r.media_url.startsWith('http') ? r.media_url : `http://${window.location.hostname}:5000${r.media_url}`} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <p className="text-white text-xs font-bold mt-1 line-clamp-2">{r.title || r.content}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={() => {
                  setVideoEnded(false);
                  if (videoRef.current) { videoRef.current.currentTime = 0; videoRef.current.play(); }
                }}
                className="px-4 py-2 bg-white text-black font-bold rounded-lg text-sm"
              >
                🔄 Replay
              </button>
              <button
                onClick={() => setVideoEnded(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg text-sm"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Title + Info */}
      <div className="p-4 bg-white text-black">
        <div className="flex items-center gap-2 flex-wrap">
          <h1 className="text-lg font-bold leading-tight">{post.title || post.content || 'Untitled'}</h1>
          {videoPlaylists.length > 0 && (
            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-bold whitespace-nowrap">📺 In Playlist</span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-600 mt-2">
          <span>{post.views || 0} views</span>
          <span>·</span>
          <span>{new Date(post.created_at || post.createdAt || Date.now()).toLocaleDateString()}</span>
        </div>

        {/* Channel + Actions */}
        <div className="flex items-center justify-between mt-4 pb-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Link to={`/profile/${post.username}`}>
              <Avatar src={post.avatarUrl} name={post.channel_name || post.displayName} size="md" tier={post.tier} />
            </Link>
            <div>
              <p className="font-bold text-sm">{post.channel_name || post.displayName}</p>
              <p className="text-xs text-gray-600">@{post.username || post.channel_name}</p>
            </div>
            <button onClick={handleSubscribe} className={`ml-3 px-4 py-1.5 rounded-full text-sm font-bold ${subscribed ? 'bg-gray-200 text-black' : 'bg-black text-white'}`}>
              {subscribed ? 'Subscribed' : 'Subscribe'}
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
          <button onClick={handleLike} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-sm whitespace-nowrap">
            <svg xmlns="http://www.w3.org/2000/svg" fill={post.likes?.includes(user?.id) ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.633 10.5c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 012.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 00.322-1.672V3a.75.75 0 01.75-.75A2.25 2.25 0 0116.5 4.5c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 01-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 00-1.423-.23H5.904M14.25 9h2.25M5.904 18.75c.083.205.173.405.27.602.197.4-.078.898-.523.898h-.908c-.889 0-1.713-.518-1.972-1.368a12 12 0 01-.521-3.507c0-1.553.295-3.036.831-4.398C3.387 10.203 4.167 9.75 5 9.75h1.053c.472 0 .745.556.5.96a8.958 8.958 0 00-1.302 4.665c0 1.194.232 2.333.654 3.375z" />
            </svg>
            <span>{post.likes?.length || 0}</span>
          </button>
          <button onClick={handleDislike} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-sm whitespace-nowrap">
            <svg xmlns="http://www.w3.org/2000/svg" fill={disliked ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 15h2.25m8.024-9.75c.011.05.028.1.052.148.591 1.2.924 2.55.924 3.977a8.96 8.96 0 01-.999 4.125m.023-8.25c-.076-.365.183-.75.575-.75h.908c.889 0 1.713.518 1.972 1.368.339 1.11.521 2.287.521 3.507 0 1.553-.295 3.036-.831 4.398-.306.774-1.086 1.227-1.918 1.227h-1.053c-.472 0-.745-.556-.5-.96a8.95 8.95 0 00.303-.54m.023-8.25H16.48a4.5 4.5 0 01-1.423-.23l-3.114-1.04a4.5 4.5 0 00-1.423-.23H6.504c-.618 0-1.217.247-1.605.729A11.95 11.95 0 002.25 12c0 .434.023.863.068 1.285C2.427 14.306 3.346 15 4.372 15h3.126c.618 0 .991.724.725 1.282A7.471 7.471 0 007.5 19.5a2.25 2.25 0 002.25 2.25.75.75 0 00.75-.75v-.633c0-.573.11-1.14.322-1.672.304-.76.93-1.33 1.653-1.715a9.04 9.04 0 002.86-2.4c.498-.634 1.226-1.08 2.032-1.08h.384" />
            </svg>
          </button>
          <button onClick={share} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-sm whitespace-nowrap">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
            </svg>
            <span>Share</span>
          </button>
          <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-sm whitespace-nowrap">
            <svg xmlns="http://www.w3.org/2000/svg" fill={saved ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
            </svg>
            <span>Save</span>
          </button>
        </div>

        {/* Playlists containing this video */}
        {playlists.length > 0 && (
          <div className="mt-4">
            <h3 className="font-bold text-sm mb-2">📺 Playlists</h3>
            <div className="flex flex-wrap gap-2">
              {playlists.map(pl => (
                <a
                  key={pl.id}
                  href={`#/playlist/${pl.id}`}
                  className="px-3 py-1 bg-gray-100 rounded-lg text-xs hover:bg-gray-200"
                >
                  {pl.name.length > 15 ? pl.name.slice(0, 15) + '...' : pl.name}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Chapters */}
        {post.chapters && post.chapters.length > 0 && (
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-sm">Chapters</h3>
              {isChannelAdmin && (
                <button onClick={openChaptersModal} className="text-xs text-blue-600 font-bold">
                  ✏️ Edit
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {post.chapters.map((ch: any, idx: number) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.currentTime = ch.time;
                      videoRef.current.play();
                    }
                  }}
                  className="px-3 py-1 bg-gray-100 rounded-lg text-xs hover:bg-gray-200"
                >
                  <span className="font-mono">{Math.floor(ch.time / 60)}:{String(Math.floor(ch.time % 60)).padStart(2, '0')}</span>
                  <span className="ml-1">{ch.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Comments */}
        <div className="mt-6">
          <h3 className="font-bold text-lg mb-2">Comments {comments.length}</h3>
          <form onSubmit={handleComment} className="flex gap-2 mb-4">
            <Avatar src={user?.avatarUrl} name={user?.displayName} size="sm" />
            <input
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 bg-transparent border-b border-gray-300 py-1 text-sm focus:outline-none"
            />
            {newComment && <button type="submit" className="text-blue-600 font-bold text-sm">Send</button>}
          </form>
          <div className="space-y-4">
            {comments.map(c => (
              <div key={c.id} className="space-y-2">
                <div className="flex gap-2">
                  <Avatar src={c.avatar_url} name={c.display_name} size="sm" />
                  <div className="flex-1">
                    <p className="text-xs font-bold">{c.display_name} <span className="text-gray-500 font-normal">· {new Date(c.created_at || c.createdAt || Date.now()).toLocaleDateString()}</span></p>
                    <p className="text-sm mt-0.5">{c.content}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <button onClick={() => handleLikeComment(c.id)} className="text-xs text-gray-600 hover:text-black flex items-center gap-1">
                        👍 {c.likes?.length || 0}
                      </button>
                      <button onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)} className="text-xs text-gray-600 hover:text-black">
                        💬 Reply
                      </button>
                      {(c.replies_count > 0 || replies[c.id]?.length > 0) && (
                        <button onClick={() => toggleReplies(c.id)} className="text-xs text-gray-600 hover:text-black flex items-center gap-1">
                          {openReplies[c.id] ? '▲' : '▼'} {c.replies_count || replies[c.id]?.length || 0}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                {replyingTo === c.id && (
                  <div className="ml-10 flex gap-2">
                    <input value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Reply..." className="flex-1 bg-transparent border-b border-gray-300 py-1 text-sm" />
                    <button onClick={() => handleReply(c.id)} className="text-blue-600 font-bold text-sm">Send</button>
                  </div>
                )}
                {(openReplies[c.id] && replies[c.id]?.length > 0) && (
                  <div className="ml-10 space-y-2">
                    {replies[c.id].map(r => (
                      <div key={r.id} className="flex gap-2">
                        <Avatar src={r.avatar_url} name={r.display_name} size="sm" />
                        <div className="flex-1">
                          <p className="text-xs font-bold">{r.display_name}</p>
                          <p className="text-sm">{r.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related Videos */}
      <div className="p-4 bg-black">
        <h3 className="font-bold text-white mb-3">Up next</h3>
        <div className="space-y-3">
          {related.map(r => (
            <div key={r.id} onClick={() => nav(`/watch/${r.id}`)} className="flex gap-2 cursor-pointer">
              <div className="w-40 h-24 bg-gray-900 rounded-lg overflow-hidden shrink-0">
                {r.mediaUrl && (
                  <video src={r.mediaUrl.startsWith('http') ? r.mediaUrl : `http://${window.location.hostname}:5000${r.mediaUrl}`} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white line-clamp-2">{r.content || 'Untitled'}</p>
                <p className="text-xs text-gray-400 mt-1">{r.displayName}</p>
                <p className="text-xs text-gray-400">{r.views || 0} views</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Chapters Edit Modal */}
      {showChaptersModal && (
        <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4" onClick={() => setShowChaptersModal(false)}>
          <div className="bg-surface-card rounded-2xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">Edit Chapters</h3>
            <div className="space-y-2 mb-4">
              {chaptersForm.map((ch, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Time (s)"
                    value={ch.time}
                    onChange={e => updateChapter(idx, 'time', e.target.value)}
                    className="w-20 bg-surface-base border border-white/10 rounded-lg px-2 py-1 text-white text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Title"
                    value={ch.title}
                    onChange={e => updateChapter(idx, 'title', e.target.value)}
                    className="flex-1 bg-surface-base border border-white/10 rounded-lg px-2 py-1 text-white text-sm"
                  />
                  <button onClick={() => removeChapter(idx)} className="text-red-500 text-lg">✕</button>
                </div>
              ))}
            </div>
            <button onClick={addChapter} className="w-full py-2 mb-3 border border-dashed border-white/20 rounded-lg text-sm text-ink-tertiary">
              + Add Chapter
            </button>
            <div className="flex gap-2">
              <button onClick={() => setShowChaptersModal(false)} className="flex-1 py-2 bg-surface-raised text-white rounded-lg">Cancel</button>
              <button onClick={saveChapters} className="flex-1 py-2 bg-blue-600 text-white font-bold rounded-lg">Save</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
