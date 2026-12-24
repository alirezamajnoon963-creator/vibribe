import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import {
  getChannel,
  getChannelPosts,
  createChannelPost,
  deleteChannelPost,
  likeChannelPost,
  getPostComments,
  addPostComment,
  toggleSubscribe,
  toggleSocial,
  updateChannel,
  deleteChannel,
  uploadVideoBase64,
  uploadChannelImage,
  getChannelSubscribers,
  addChannelAdmin,
  removeChannelAdmin,
  createPlaylist,
  getChannelPlaylists,
  addToPlaylist
} from '../lib/channelsApi';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { toast } from '../components/Toast';

export function ChannelDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const channelId = parseInt(id || '0');

  const [channel, setChannel] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'posts' | 'about'>('posts');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [openComments, setOpenComments] = useState<number | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [commentText, setCommentText] = useState('');

  const [postForm, setPostForm] = useState({ title: '', content: '', mediaUrl: '' });
  const [showUploadVideo, setShowUploadVideo] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [showAdmins, setShowAdmins] = useState(false);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [imgUploading, setImgUploading] = useState<'avatar' | 'banner' | null>(null);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [showAddToPlaylist, setShowAddToPlaylist] = useState<number | null>(null);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showUploadVideo && fileInputRef.current) {
      fileInputRef.current.value = '';
      setVideoFile(null);
      setUploadProgress(0);
    }
  }, [showUploadVideo]);
  const [settingsForm, setSettingsForm] = useState({ name: '', description: '', avatarUrl: '', bannerUrl: '' });

  async function load() {
    if (!channelId || !user) return;
    setLoading(true);
    const res = await getChannel(channelId, user.id);
    if (res.success) {
      setChannel(res.channel);
      setRole(res.role);
      // لود کردن playlists
      const pl = await getChannelPlaylists(channelId);
      setPlaylists(pl || []);
      setSettingsForm({
        name: res.channel.name,
        description: res.channel.description || '',
        avatarUrl: res.channel.avatar_url || '',
        bannerUrl: res.channel.banner_url || ''
      });
      if (res.channel.social_enabled) {
        const p = await getChannelPosts(channelId);
        setPosts(p);
      }
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, [channelId, user]);

  function shareChannel() {
    const url = `${window.location.origin}/#/channel/${channelId}`;
    if (navigator.share) {
      navigator.share({ title: channel?.name || 'Channel', url }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(url);
      toast.success('Channel link copied! 🔗');
    }
  }

  async function handleSubscribe() {
    const res = await toggleSubscribe(channelId);
    if (res.success) {
      toast.success(res.subscribed ? 'Subscribed! 🔔' : 'Unsubscribed');
      load();
    } else {
      toast.error(res.message || 'Failed');
    }
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!postForm.content.trim() && !postForm.mediaUrl.trim()) return;
    const res = await createChannelPost(channelId, {
      title: postForm.title || undefined,
      content: postForm.content,
      mediaUrl: postForm.mediaUrl || undefined,
      mediaType: postForm.mediaUrl ? 'image' : 'text'
    });
    if (res.success) {
      toast.success('Post created! 📝');
      setShowCreatePost(false);
      setPostForm({ title: '', content: '', mediaUrl: '' });
      load();
    } else {
      toast.error(res.message || 'Failed');
    }
  }

  async function handleLike(postId: number) {
    const res = await likeChannelPost(channelId, postId);
    if (res.success) {
      setPosts(posts.map(p => p.id === postId
        ? { ...p, likes_count: (p.likes_count || 0) + (res.liked ? 1 : -1) }
        : p));
    }
  }

  async function handleDeletePost(postId: number) {
    if (!confirm('Delete this post?')) return;
    const res = await deleteChannelPost(channelId, postId);
    if (res.success) {
      toast.success('Deleted');
      setPosts(posts.filter(p => p.id !== postId));
    }
  }

  async function openCommentsFor(postId: number) {
    setOpenComments(postId);
    const c = await getPostComments(channelId, postId);
    setComments(c);
  }

  async function submitComment(postId: number) {
    if (!commentText.trim()) return;
    const res = await addPostComment(channelId, postId, commentText);
    if (res.success) {
      setCommentText('');
      const c = await getPostComments(channelId, postId);
      setComments(c);
      setPosts(posts.map(p => p.id === postId
        ? { ...p, comments_count: (p.comments_count || 0) + 1 }
        : p));
    }
  }

  async function handleToggleSocial() {
    const res = await toggleSocial(channelId, !channel.social_enabled);
    if (res.success) {
      toast.success(res.channel.social_enabled ? 'Social enabled' : 'Social disabled');
      load();
    }
  }

  async function handleUpdateSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await updateChannel(channelId, settingsForm);
    if (res.success) {
      toast.success('Updated!');
      setShowSettings(false);
      load();
    } else {
      toast.error(res.message || 'Failed');
    }
  }

  async function handleDeleteChannel() {
    if (!confirm('Delete this channel permanently?')) return;
    const res = await deleteChannel(channelId);
    if (res.success) {
      toast.success('Channel deleted');
      nav('/messages');
    }
  }


        async function handleUploadVideo(e: React.FormEvent) {
    e.preventDefault();
    if (!videoFile) {
      toast.error('Please select a video first');
      return;
    }
    setUploading(true);
    setUploadProgress(0);
    
    const res = await uploadVideoBase64(
      channelId,
      videoFile,
      postForm.title || 'Untitled Video',
      postForm.content,
      (percent) => setUploadProgress(percent)
    );
    
    if (res.success) {
      toast.success('Video uploaded! 🎬');
      setShowUploadVideo(false);
      setVideoFile(null);
      setPostForm({ title: '', content: '', mediaUrl: '' });
      load();
    } else {
      toast.error(res.message || 'Upload failed');
    }
    setUploading(false);
  }

  async function handleOpenAdmins() {
    setShowAdmins(true);
    setAdminLoading(true);
    const subs = await getChannelSubscribers(channelId);
    setSubscribers(subs);
    setAdminLoading(false);
  }

  async function handleMakeAdmin(userId: number) {
    const res = await addChannelAdmin(channelId, userId);
    if (res.success) {
      toast.success('Admin added! 👑');
      const subs = await getChannelSubscribers(channelId);
      setSubscribers(subs);
    } else {
      toast.error(res.message || 'Failed');
    }
  }

  async function handleRemoveAdmin(userId: number) {
    const res = await removeChannelAdmin(channelId, userId);
    if (res.success) {
      toast.success('Admin removed');
      const subs = await getChannelSubscribers(channelId);
      setSubscribers(subs);
    } else {
      toast.error(res.message || 'Failed');
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgUploading(type);
    const res = await uploadChannelImage(channelId, file, type);
    if (res.success) {
      toast.success(`${type === 'avatar' ? 'Avatar' : 'Banner'} updated! 🎨`);
      load();
    } else {
      toast.error(res.message || 'Upload failed');
    }
    setImgUploading(null);
  }

  async function handleCreatePlaylist(e: React.FormEvent) {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    const res = await createPlaylist(channelId, newPlaylistName.trim());
    if (res.success) {
      toast.success('Playlist created! 📺');
      setShowCreatePlaylist(false);
      setNewPlaylistName('');
      // دوباره playlists رو لود کن
      const pl = await getChannelPlaylists(channelId);
      setPlaylists(pl || []);
    } else {
      toast.error(res.message || 'Failed');
    }
  }

  if (loading) return <div className="p-8 text-center text-ink-tertiary">Loading...</div>;
  if (!channel) return <div className="p-8 text-center text-ink-tertiary">Channel not found</div>;

  const isOwner = role === 'owner';
  const isAdmin = role === 'admin';
  const canPost = isOwner || isAdmin;
  const isSubscribed = role !== null && role !== 'owner';

  return (
    <div className="pb-28">
      {/* Banner */}
      <div className="h-32 bg-gradient-to-br from-purple-600 to-pink-500 relative"
           style={channel.banner_url ? { backgroundImage: `url(${channel.banner_url.startsWith('http') ? channel.banner_url : `http://${window.location.hostname}:5000${channel.banner_url}`})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}>
      </div>

      {/* Header */}
      <div className="px-4 -mt-12 relative">
        <div className="flex items-end gap-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-3xl font-bold text-white border-4 border-surface-base overflow-hidden">
            {channel.avatar_url ? (
              <img src={channel.avatar_url.startsWith('http') ? channel.avatar_url : `http://${window.location.hostname}:5000${channel.avatar_url}`} alt={channel.name} className="w-full h-full object-cover" />
            ) : (
              channel.name.charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex-1 pb-2">
            <h1 className="text-xl font-bold">{channel.name}</h1>
            <p className="text-xs text-ink-tertiary">{channel.subscriber_count || 0} subscribers</p>
          </div>
        </div>

        <p className="text-sm text-ink-secondary mt-3">{channel.description || 'No description'}</p>

        {/* Action buttons */}
        <div className="flex gap-2 mt-4">
          {!isOwner && (
            <button onClick={handleSubscribe}
              className={`flex-1 py-2 rounded-lg font-bold text-sm transition ${isSubscribed ? 'bg-surface-raised text-white' : 'bg-brand-500 text-black'}`}>
              {isSubscribed ? 'Subscribed ✓' : 'Subscribe'}
            </button>
          )}
          <button onClick={() => nav(`/channel/${channelId}/chat`)} className="flex-1 py-2 rounded-lg bg-surface-raised text-white font-bold text-sm border border-white/10">
            💬 Message
          </button>
          <button onClick={shareChannel} className="px-3 py-2 rounded-lg bg-surface-raised text-white text-sm border border-white/10" title="Share channel">
            🔗
          </button>
          {isOwner && (
            <button onClick={() => setShowSettings(true)}
              className="px-4 py-2 rounded-lg bg-surface-raised text-white text-sm border border-white/10">
              ⚙️
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex bg-surface-raised rounded-xl p-1 mt-6">
          <button onClick={() => setTab('posts')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg ${tab === 'posts' ? 'bg-brand-500 text-black' : 'text-ink-tertiary'}`}>
            Posts
          </button>
          <button onClick={() => setTab('about')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg ${tab === 'about' ? 'bg-brand-500 text-black' : 'text-ink-tertiary'}`}>
            About
          </button>
        </div>

        {/* Playlists Section */}
        <div className="mt-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-sm">📺 Playlists</h3>
            {isOwner && (
              <button onClick={() => setShowCreatePlaylist(true)} className="text-xs text-brand-400 font-bold">+ New</button>
            )}
          </div>
          {playlists.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {playlists.map(pl => (
                <a key={pl.id} href={`#/playlist/${pl.id}?channel=${channelId}`} className="min-w-[120px] bg-surface-raised border border-white/10 rounded-lg p-2 text-center">
                  <p className="text-xs font-bold text-white truncate">{pl.name}</p>
                  <p className="text-[10px] text-ink-tertiary">{pl.item_count} videos</p>
                </a>
              ))}
            </div>
          ) : (
            <p className="text-xs text-ink-tertiary">No playlists yet.</p>
          )}
        </div>

        {/* Posts tab */}
        {tab === 'posts' && (
          <div className="mt-4 space-y-3">
            {!channel.social_enabled ? (
              <div className="text-center text-ink-tertiary mt-10">
                <p className="text-5xl mb-4">🔒</p>
                <p className="text-sm">Social section is disabled for this channel.</p>
                {isOwner && (
                  <button onClick={handleToggleSocial} className="mt-4 px-4 py-2 rounded-lg bg-brand-500 text-black font-bold text-sm">
                    Enable Social Section
                  </button>
                )}
              </div>
            ) : (
              <>
                {canPost && (
                  <div className="flex gap-2">
                  <button onClick={() => setShowCreatePost(true)}
                    className="flex-1 py-3 rounded-lg bg-brand-500 text-black font-bold text-sm">
                    + New Post
                  </button>
                  <button onClick={() => setShowUploadVideo(true)}
                    className="flex-1 py-3 rounded-lg bg-purple-500 text-white font-bold text-sm">
                    🎬 New Video
                  </button>
                  
                  
                </div>
                )}
                {posts.length === 0 ? (
                  <p className="text-center text-ink-tertiary mt-10">No posts yet.</p>
                ) : (
                  posts.map(p => (
                    <div key={p.id} className="card p-4 space-y-2">
                      {p.title && <h3 className="font-bold text-sm">{p.title}</h3>}
                      {p.content && <p className="text-sm whitespace-pre-wrap">{p.content}</p>}
                      {p.media_url && p.media_type === 'video' ? (
                        <video src={`http://${window.location.hostname}:5000${p.media_url}`} controls className="rounded-lg max-h-64 w-full" />
                      ) : p.media_url ? (
                        <img src={p.media_url} alt="post" className="rounded-lg max-h-64 object-cover" />
                      ) : null}
                      <div className="flex items-center gap-4 text-xs text-ink-tertiary pt-2 border-t border-white/5">
                        <button onClick={() => handleLike(p.id)} className="hover:text-brand-400">
                          ❤️ {p.likes_count || 0}
                        </button>
                        <button onClick={() => openCommentsFor(p.id)} className="hover:text-brand-400">
                          💬 {p.comments_count || 0}
                        </button>
                        <span>👁 {p.views || 0}</span>
                        {canPost && (
                          <button onClick={() => setShowAddToPlaylist(p.id)} className="hover:text-brand-400" title="Add to playlist">
                            📺
                          </button>
                        )}
                        {isOwner && (
                          <button onClick={() => handleDeletePost(p.id)} className="ml-auto hover:text-red-400">
                            🗑
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        )}

        {/* About tab */}
        {tab === 'about' && (
          <div className="mt-4 card p-4 space-y-2 text-sm">
            <p><span className="text-ink-tertiary">Owner:</span> {channel.owner_username} ({channel.owner_name})</p>
            <p><span className="text-ink-tertiary">Created:</span> {new Date(channel.created_at).toLocaleDateString()}</p>
            <p><span className="text-ink-tertiary">Visibility:</span> {channel.is_public ? 'Public' : 'Private'}</p>
            <p><span className="text-ink-tertiary">Social:</span> {channel.social_enabled ? 'Enabled' : 'Disabled'}</p>
          </div>
        )}
      </div>

      {/* Comments modal */}
      {openComments !== null && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-4" onClick={() => setOpenComments(null)}>
          <div className="card w-full max-w-md max-h-[70vh] flex flex-col mb-16" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b border-white/10">
              <h3 className="font-bold">Comments</h3>
              <button onClick={() => setOpenComments(null)} className="text-ink-tertiary">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {comments.length === 0 ? <p className="text-center text-ink-tertiary text-sm">No comments yet.</p> : comments.map(c => (
                <div key={c.id} className="flex gap-2">
                  <Avatar src={c.avatar_url} name={c.display_name} size="sm" />
                  <div className="flex-1">
                    <p className="text-xs font-bold">{c.display_name}</p>
                    <p className="text-sm">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-white/10 flex gap-2">
              <input value={commentText} onChange={e => setCommentText(e.target.value)}
                placeholder="Add comment..." className="input-base flex-1 text-sm" />
              <button onClick={() => submitComment(openComments)} className="px-4 rounded-lg bg-brand-500 text-black font-bold text-sm">
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Post modal */}
      {showCreatePost && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="card w-full max-w-sm p-6 space-y-4">
            <h3 className="font-bold text-lg">New Post</h3>
            <form onSubmit={handleCreatePost} className="space-y-3">
              <input type="text" placeholder="Title (optional)" className="input-base"
                value={postForm.title} onChange={e => setPostForm({ ...postForm, title: e.target.value })} />
              <textarea placeholder="Content" className="input-base min-h-[80px]"
                value={postForm.content} onChange={e => setPostForm({ ...postForm, content: e.target.value })} />
              <input type="text" placeholder="Media URL (optional)" className="input-base"
                value={postForm.mediaUrl} onChange={e => setPostForm({ ...postForm, mediaUrl: e.target.value })} />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowCreatePost(false)} className="btn-ghost py-2 flex-1">Cancel</button>
                <Button type="submit" className="py-2 flex-1">Post</Button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* Upload Video Modal */}
      {showUploadVideo && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4">
          <div className="bg-surface-card border border-white/10 w-full max-w-sm rounded-2xl p-6">
            <h3 className="font-bold text-lg text-white mb-4">Upload Video</h3>
            <form onSubmit={handleUploadVideo} className="space-y-4">
              <input type="text" placeholder="Video Title" className="input-base w-full"
                value={postForm.title} onChange={e => setPostForm({ ...postForm, title: e.target.value })} />
              <textarea placeholder="Description" className="input-base w-full min-h-[60px]"
                value={postForm.content} onChange={e => setPostForm({ ...postForm, content: e.target.value })} />

              <div className="bg-black/50 p-4 rounded-xl border border-white/10 text-center">
                <input 
                  type="file" 
                  accept="video/*"
                  className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-brand-500 file:text-black hover:file:bg-brand-400 cursor-pointer"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setVideoFile(f);
                      
                    }
                  }} 
                />
                {videoFile && (
                  <p className="text-brand-400 text-xs mt-2 font-bold">Selected: {videoFile.name}</p>
                )}
              </div>

              {uploading && (
                <div className="w-full bg-black rounded-full h-2">
                  <div className="bg-brand-500 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowUploadVideo(false)} disabled={uploading} className="flex-1 py-3 rounded-xl bg-surface-raised text-white font-bold">Cancel</button>
                <button type="submit" disabled={uploading} className="flex-1 py-3 rounded-xl bg-brand-500 text-black font-bold">
                  {uploading ? `Saving ${uploadProgress}%` : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Settings modal (owner only) */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="card w-full max-w-sm p-6 space-y-4 my-8">
            <h3 className="font-bold text-lg">Channel Settings</h3>
            <form onSubmit={handleUpdateSettings} className="space-y-3">
              <input type="text" placeholder="Name" className="input-base"
                value={settingsForm.name} onChange={e => setSettingsForm({ ...settingsForm, name: e.target.value })} />
              <textarea placeholder="Description" className="input-base min-h-[60px]"
                value={settingsForm.description} onChange={e => setSettingsForm({ ...settingsForm, description: e.target.value })} />
              <div className="space-y-1">
                <label className="text-xs text-ink-tertiary">Channel Avatar</label>
                <input type="file" accept="image/*" id="avatar-upload" className="hidden"
                  onChange={e => handleImageUpload(e, 'avatar')} />
                <label htmlFor="avatar-upload" className="block w-full py-2 rounded-lg bg-surface-raised text-center text-sm border border-white/10 cursor-pointer">
                  {imgUploading === 'avatar' ? 'Uploading...' : '📷 Upload Avatar'}
                </label>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-ink-tertiary">Channel Banner</label>
                <input type="file" accept="image/*" id="banner-upload" className="hidden"
                  onChange={e => handleImageUpload(e, 'banner')} />
                <label htmlFor="banner-upload" className="block w-full py-2 rounded-lg bg-surface-raised text-center text-sm border border-white/10 cursor-pointer">
                  {imgUploading === 'banner' ? 'Uploading...' : '🖼 Upload Banner'}
                </label>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowSettings(false)} className="btn-ghost py-2 flex-1">Cancel</button>
                <Button type="submit" className="py-2 flex-1">Save</Button>
              </div>
            </form>
            <hr className="border-white/10" />
            <div className="space-y-2">
              <button onClick={handleToggleSocial}
                className="w-full py-2 rounded-lg bg-surface-raised text-white text-sm border border-white/10">
                {channel.social_enabled ? '🔒 Disable Social Section' : '🔓 Enable Social Section'}
              </button>
              <button onClick={handleOpenAdmins}
                className="w-full py-2 rounded-lg bg-yellow-500/20 text-yellow-400 text-sm border border-yellow-500/30">
                👑 Manage Admins
              </button>
              <button onClick={handleDeleteChannel}
                className="w-full py-2 rounded-lg bg-red-500/20 text-red-400 text-sm border border-red-500/30">
                🗑 Delete Channel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admins Modal */}
      {showAdmins && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="card w-full max-w-sm p-6 space-y-4 mb-20">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Manage Admins</h3>
              <button onClick={() => setShowAdmins(false)} className="text-ink-tertiary">✕</button>
            </div>
            
            {adminLoading ? (
              <p className="text-center text-ink-tertiary">Loading...</p>
            ) : (
              <div className="max-h-80 overflow-y-auto space-y-2">
                {subscribers.map(sub => (
                  <div key={sub.id} className="flex items-center gap-3 p-2 rounded-lg bg-surface-raised">
                    <Avatar src={sub.avatar_url} name={sub.display_name || sub.username} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate">{sub.display_name || sub.username}</p>
                      <p className="text-[10px] text-ink-tertiary">@{sub.username}</p>
                    </div>
                    {sub.role === 'owner' ? (
                      <span className="text-xs text-yellow-400 font-bold">Owner</span>
                    ) : sub.role === 'admin' ? (
                      <button onClick={() => handleRemoveAdmin(sub.id)} className="text-xs px-2 py-1 rounded bg-red-500/20 text-red-400">
                        Remove
                      </button>
                    ) : (
                      <button onClick={() => handleMakeAdmin(sub.id)} className="text-xs px-2 py-1 rounded bg-brand-500 text-black font-bold">
                        Make Admin
                      </button>
                    )}
                  </div>
                ))}
                {subscribers.length === 0 && (
                  <p className="text-center text-ink-tertiary text-sm">No subscribers yet.</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}


      {/* Add To Playlist Modal */}
      {showAddToPlaylist !== null && (
        <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4" onClick={() => setShowAddToPlaylist(null)}>
          <div className="bg-surface-card rounded-2xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">Add to Playlist</h3>
            {playlists.length === 0 ? (
              <p className="text-center text-ink-tertiary text-sm py-4">No playlists yet. Create one first.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {playlists.map(pl => (
                  <button
                    key={pl.id}
                    onClick={async () => {
                      const res = await addToPlaylist(channelId, pl.id, showAddToPlaylist);
                      if (res.success) {
                        toast.success(`Added to ${pl.name} 📺`);
                        const updated = await getChannelPlaylists(channelId);
                        setPlaylists(updated || []);
                        setShowAddToPlaylist(null);
                      } else {
                        toast.error(res.message || 'Failed to add');
                      }
                    }}
                    className="w-full flex justify-between items-center p-3 rounded-lg bg-surface-raised border border-white/10 hover:border-brand-400 transition text-left"
                  >
                    <span className="text-sm font-bold text-white truncate">{pl.name}</span>
                    <span className="text-[10px] text-ink-tertiary">{pl.item_count} videos</span>
                  </button>
                ))}
              </div>
            )}
            <button onClick={() => setShowAddToPlaylist(null)} className="mt-4 w-full py-2 bg-surface-raised text-white rounded-lg">Cancel</button>
          </div>
        </div>
      )}

      {/* Create Playlist Modal */}
      {showCreatePlaylist && (
        <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4" onClick={() => setShowCreatePlaylist(false)}>
          <div className="bg-surface-card rounded-2xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">New Playlist</h3>
            <form onSubmit={handleCreatePlaylist} className="space-y-3">
              <input value={newPlaylistName} onChange={e => setNewPlaylistName(e.target.value.slice(0, 50))} maxLength={50} placeholder="Playlist name (max 50)" className="input-base w-full" />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowCreatePlaylist(false)} className="flex-1 py-2 bg-surface-raised text-white rounded-lg">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-brand-500 text-black font-bold rounded-lg">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
