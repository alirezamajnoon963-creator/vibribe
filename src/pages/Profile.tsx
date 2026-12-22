import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { toast } from '../components/Toast';
import { updateProfile, getUserByUsername, toggleFollow, getFollowStats, isFollowing, applyTheme, getAllItems, getSavedPosts, getSavedStories, getPosts, getStories, getSavedVideos, getWatchHistory } from '../lib/api';
import { useAuth } from '../store/auth';
import { Avatar } from '../components/Avatar';
import { useFont } from '../hooks/useFont';
import { compressImage } from '../lib/imageUtils';
import { formatLastSeen, isUserOnline } from '../lib/timeUtils';

export function Profile() {
  const fontClass = useFont();
  const nav = useNavigate();
  const { username } = useParams();
  const { user: currentUser, setUser } = useAuth();

  const [profileUser, setProfileUser] = useState<any>(null);
  const [isLive, setIsLive] = useState(false);
  const [liveStreamId, setLiveStreamId] = useState<number | null>(null);
  const [stats, setStats] = useState({ followers: 0, following: 0 });
  const [following, setFollowing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showThemes, setShowThemes] = useState(false);
  const [showCollection, setShowCollection] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [form, setForm] = useState({ displayName: '', bio: '' });
  const [saving, setSaving] = useState(false);
  
  const [allItems, setAllItems] = useState<any[]>([]);
  const [userStories, setUserStories] = useState<any[]>([]);
  const [savedPostsData, setSavedPostsData] = useState<any[]>([]);
  const [savedStoriesData, setSavedStoriesData] = useState<any[]>([]);
  const [savedVideosData, setSavedVideosData] = useState<any[]>([]);
  const [historyData, setHistoryData] = useState<any[]>([]);

  const isOwnProfile = !username || username === currentUser?.username;

  async function checkLive(userId: number) {
    try {
      const res = await fetch(`http://${window.location.hostname}:5000/api/live/active/list`);
      const data = await res.json();
      if (data.success) {
        const live = data.liveUsers.find((u: any) => u.host_id === userId);
        if (live) { setIsLive(true); setLiveStreamId(live.stream_id); }
      }
    } catch {}
  }

  async function loadData() {
    if (!currentUser) return nav('/login');
    
    const itemsData = await getAllItems();
    setAllItems(itemsData);

    const allStories = await getStories();
    const targetUserId = isOwnProfile ? currentUser.id : profileUser?.id;
    console.log('STORY LOAD DEBUG:', { targetUserId, totalStories: allStories.length, storyUsers: allStories.map(s => s.user?.user_id) });
    setUserStories(allStories.filter(st => st.user?.user_id === targetUserId));

    if (isOwnProfile) {
      setProfileUser(currentUser);
      setForm({ displayName: currentUser.displayName, bio: currentUser.bio || '' });
      
      const savedPostIds = await getSavedPosts(currentUser.id);
      const allPosts = await getPosts();
      setSavedPostsData(allPosts.filter(p => savedPostIds.includes(p.id)));
      setSavedStoriesData(await getSavedStories(currentUser.id));
      setSavedVideosData(await getSavedVideos());
      setHistoryData(await getWatchHistory());
    } else {
      const res = await getUserByUsername(username!);
      if (res.success) checkLive(res.data.user.id);
      if (!res.success) { toast.error('User not found'); return nav('/'); }
      setProfileUser(res.data.user);
    }
    
    const targetId = isOwnProfile ? currentUser.id : (await getUserByUsername(username!)).data.user.id;
    if (targetId) {
      const s = await getFollowStats(targetId);
      setStats(s);
      if (!isOwnProfile) setFollowing(await isFollowing(targetId, currentUser.id));
    }
  }

  useEffect(() => { loadData(); }, [username, currentUser, isOwnProfile, nav]);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    try {
      const compressed = await compressImage(file);
      const res = await updateProfile(currentUser.id, { avatarUrl: compressed });
      if (res.success) { setUser(res.data.user); setProfileUser(res.data.user); toast.success('Profile picture updated! 📸'); }
    } catch { toast.error('Failed to upload image'); }
  }

  async function save() {
    setSaving(true);
    try {
      const res = await updateProfile(currentUser!.id, form);
      if (res.success) { setUser(res.data!.user); setProfileUser(res.data!.user); setEditing(false); toast.success('Profile saved!'); }
    } finally { setSaving(false); }
  }

  async function handleFollow() {
    if (!currentUser || !profileUser) return;
    setFollowing(!following);
    await toggleFollow(profileUser.id, currentUser.id);
    const s = await getFollowStats(profileUser.id);
    setStats(s);
  }

  async function equipItem(itemId: string, type: 'card' | 'background') {
    if (!currentUser) return;
    const patch = type === 'card' ? { equippedCard: itemId } : { equippedBackground: itemId };
    const res = await updateProfile(currentUser.id, patch);
    if (res.success) {
      setUser(res.data.user); setProfileUser(res.data.user); toast.success(`${type} equipped! ✨`);
    }
  }

  async function handleThemeChange(themeId: string) {
    if (!currentUser) return;
    const res = await applyTheme(currentUser.id, themeId);
    if (res.success) {
      setUser(res.data.user); setProfileUser(res.data.user); setShowThemes(false); toast.success('Theme applied! ✨');
    }
  }

  if (!profileUser) return <div className="p-8 text-center text-ink-tertiary">Loading...</div>;

  let bgClass = 'bg-grad-glow';
  if (profileUser.equippedBackground === 'bg_neon') bgClass = 'bg-gradient-to-br from-blue-600 to-purple-900 border-b-4 border-blue-500';
  if (profileUser.equippedBackground === 'bg_galaxy') bgClass = 'bg-black bg-[url("https://www.transparenttextures.com/patterns/stardust.png")] border-b-4 border-purple-500';
  if (profileUser.activeTheme === 'theme_gold') bgClass = 'bg-grad-gold';

  const nameFont = profileUser.activeTheme === 'theme_gold' ? 'font-luxury text-yellow-500' : profileUser.activeTheme === 'theme_neon' ? 'font-cyber text-neon-pink' : 'font-sans';
  
  // افکت ملایم برای پروفایل موقع باز شدن مودال‌ها
  const blurEffect = (showCollection || showSaved || showHistory) ? 'opacity-30 blur-[2px] pointer-events-none scale-[0.98]' : '';

  return (
    <div className="max-w-md mx-auto min-h-screen relative overflow-hidden pb-10">
      <div className={`h-40 w-full absolute top-0 left-0 rounded-b-3xl transition-all duration-500 ${bgClass}`}></div>

      <div className={`relative px-6 pt-16 flex flex-col items-center transition-all duration-500 ${blurEffect}`}>
        {isOwnProfile && !showCollection && !showSaved && !showHistory && (
          <div className="w-full mb-6">
            <Link to="/search" className="flex items-center justify-center gap-3 w-full bg-surface-raised border border-white/5 rounded-2xl p-3 hover:border-brand-500/50 transition group shadow-lg">
              <span className="text-xl text-ink-tertiary group-hover:text-brand-400 transition">🔍</span>
              <span className="text-sm text-ink-tertiary group-hover:text-brand-400 transition">Search for people...</span>
            </Link>
          </div>
        )}

        <div className="relative mb-4">
          <div className={profileUser.tier === "gold" ? "pro-card p-1 rounded-full" : ""}><Avatar src={profileUser.avatarUrl} name={profileUser.displayName} size="xl" tier={profileUser.tier} isOnline={profileUser.isOnline} /></div>
          {isOwnProfile && (
            <label className="absolute bottom-0 right-0 bg-brand-500 text-black w-8 h-8 rounded-full flex items-center justify-center cursor-pointer shadow-lg hover:bg-brand-400 transition">
              📷
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </label>
          )}
        </div>

        <div className="text-center w-full mb-4">
          <h2 className={`text-3xl font-bold flex items-center justify-center gap-2 ${nameFont} font-clash`}>
            {profileUser.displayName}
            {isLive && (
              <span
                onClick={() => liveStreamId && nav(`/live/${liveStreamId}`)}
                className="ml-2 text-xs bg-red-600 text-white px-2 py-0.5 rounded-full font-bold animate-pulse cursor-pointer"
              >
                🔴 LIVE
              </span>
            )}
            {(profileUser.tier === 'gold' || profileUser.tier === 'premium' || profileUser.tier === 'PRO') && (
              <span className="text-xs bg-gold-500 text-black px-2 py-0.5 rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)] font-clash tracking-widest">⭐ PRO</span>
            )}
          </h2>
          <p className="text-ink-secondary text-sm mt-1">@{profileUser.username}</p>
        </div>

        {profileUser.bio && <p className={`text-ink-secondary text-sm text-center mb-4 px-4 leading-relaxed ${fontClass}`}>{profileUser.bio}</p>}

        {isOwnProfile ? (
          <div className="flex flex-col items-center gap-3 mb-6 w-full">
            <button onClick={() => setEditing(!editing)} className="text-brand-400 font-bold bg-brand-400/10 px-6 py-2 rounded-full hover:bg-brand-400/20 transition">{editing ? 'Cancel Edit' : 'Edit Profile'}</button>
            <div className="flex gap-3">
              <button onClick={() => setShowThemes(true)} className="w-12 h-12 flex items-center justify-center text-xl bg-surface-raised border border-white/10 rounded-2xl hover:text-brand-400 shadow-lg">🎨</button>
              <button onClick={() => setShowCollection(true)} className="w-12 h-12 flex items-center justify-center text-xl bg-surface-raised border border-white/10 rounded-2xl hover:text-brand-400 shadow-lg">🎒</button>
              <button onClick={() => setShowSaved(true)} className="w-12 h-12 flex items-center justify-center text-xl bg-surface-raised border border-white/10 rounded-2xl hover:text-brand-400 shadow-lg">🔖</button>
              <button onClick={() => setShowHistory(true)} className="w-12 h-12 flex items-center justify-center text-xl bg-surface-raised border border-white/10 rounded-2xl hover:text-brand-400 shadow-lg font-bold">H</button>
            </div>
          </div>
        ) : (
          <div className="flex gap-3 mb-6 w-full max-w-xs">
             <Button onClick={handleFollow} variant={following ? "ghost" : "primary"} className="py-2 flex-1 rounded-xl">{following ? 'Following' : 'Follow'}</Button>
             <Link to={`/chat/${profileUser.username}`} className="flex-1 text-center bg-purple-600/20 border border-purple-500/30 hover:bg-purple-600/40 text-purple-300 font-semibold py-2 rounded-xl transition flex items-center justify-center">Message</Link>
          </div>
        )}

        {editing && isOwnProfile && (
          <div className="card p-5 mb-6 w-full space-y-4 bg-surface-raised rounded-2xl">
            <Input label="Display Name" value={form.displayName} onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))} />
            <textarea className="input-base resize-none h-24 bg-surface-base text-white p-3 rounded-xl w-full" value={form.bio} maxLength={160} placeholder="Tell us about yourself..." onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} />
            <Button onClick={save} loading={saving} className="w-full">Save Changes</Button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 w-full mb-4">
          <div className="card p-4 text-center bg-surface-raised/50 backdrop-blur-md">
            <p className="text-2xl font-bold text-brand-400 font-clash tracking-wider">{stats.followers}</p>
            <p className="text-xs text-ink-tertiary font-clash tracking-wider mt-1">Followers</p>
          </div>
          <div className="card p-4 text-center bg-surface-raised/50 backdrop-blur-md">
            <p className="text-2xl font-bold text-brand-400 font-clash tracking-wider">{stats.following}</p>
            <p className="text-xs text-ink-tertiary font-clash tracking-wider mt-1">Following</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 w-full">
          <div className="card p-4 text-center bg-surface-raised/50 backdrop-blur-md border border-emerald-500/20">
            <p className="text-2xl font-bold text-emerald-400">{profileUser.actBalance?.toFixed(2) || '0.00'}</p>
            <p className="text-xs text-ink-tertiary mt-1 font-bold">ACT</p>
          </div>
          <div className="card p-4 text-center bg-surface-raised/50 backdrop-blur-md border border-gold-500/20">
            <p className="text-2xl font-bold text-gold-500">{profileUser.loginStreak || 0}🔥</p>
            <p className="text-xs text-ink-tertiary mt-1 font-bold">Streak</p>
          </div>
        </div>
      </div>

      {/* Collection Modal */}
      {showCollection && isOwnProfile && (
        <div className="fixed inset-0 z-50 flex flex-col p-4 pt-24 animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div className="max-w-md w-full mx-auto flex flex-col h-full bg-surface-card/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center mb-6 shrink-0">
              <h2 className="text-xl font-bold text-white font-clash tracking-wide">My Collection</h2>
              <button onClick={() => setShowCollection(false)} className="text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm transition">Close</button>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {profileUser.inventory && profileUser.inventory.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {profileUser.inventory.map((itemId: string) => {
                    const itemData = allItems.find(i => i.id.toString() === itemId);
                    const itemName = itemData ? itemData.name : `Item #${itemId}`;
                    const itemImage = itemData ? `http://${window.location.hostname}:5000${itemData.image_url}` : null;
                    const itemType = itemData ? itemData.type : 'Unknown';
                    const itemRarity = itemData ? itemData.rarity : 'Common';
                    const isBg = itemType.toLowerCase().includes('background');
                    const equipped = isBg ? profileUser.equippedBackground === itemId : profileUser.equippedCard === itemId;

                    return (
                      <div key={itemId} className={`bg-surface-base rounded-2xl p-3 flex flex-col items-center justify-center text-center border-2 transition ${equipped ? 'border-brand-500 shadow-[0_0_20px_rgba(0,206,209,0.4)]' : 'border-white/5 hover:border-white/20'}`}>
                        <div className="w-16 h-16 mb-2 rounded-xl overflow-hidden flex items-center justify-center bg-black/50 shadow-inner">
                          {itemImage ? <img src={itemImage} alt={itemName} className="w-full h-full object-cover" /> : <span className="text-3xl">{isBg ? '🖼️' : '🃏'}</span>}
                        </div>
                        <p className="font-bold text-sm text-white w-full truncate">{itemName}</p>
                        <p className={`text-[10px] font-bold mt-1 ${itemRarity === 'Legendary' ? 'text-yellow-400' : itemRarity === 'Epic' ? 'text-purple-400' : 'text-gray-400'}`}>{itemRarity}</p>
                        <p className="text-[10px] text-ink-tertiary mb-3 capitalize">{itemType}</p>
                        {equipped ? <span className="text-xs text-brand-400 font-bold bg-brand-400/10 py-1.5 px-3 rounded-lg w-full">Equipped ✓</span> : <button onClick={() => equipItem(itemId, isBg ? 'background' : 'card')} className="text-xs bg-surface-raised hover:bg-white/10 py-1.5 px-3 rounded-lg w-full font-bold transition text-gray-300 hover:text-white">Equip</button>}
                      </div>
                    );
                  })}
                </div>
              ) : ( 
                <div className="flex flex-col items-center justify-center h-full text-ink-tertiary">
                  <span className="text-6xl mb-4 opacity-50">🕸️</span>
                  <p className="font-clash tracking-wider text-2xl">Empty Collection</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Saved Library Modal */}
      {showSaved && isOwnProfile && (
        <div className="fixed inset-0 z-50 flex flex-col p-4 pt-24 animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div className="max-w-md w-full mx-auto flex flex-col h-full bg-surface-card/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center mb-6 shrink-0">
              <h2 className="text-xl font-bold text-white font-clash tracking-wide">Saved Library</h2>
              <button onClick={() => setShowSaved(false)} className="text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm transition">Close</button>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
              <div>
                <h3 className="text-sm font-bold text-gray-400 mb-3">Saved Posts</h3>
                {savedPostsData.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {savedPostsData.map(post => (
                      <div key={post.id} className="aspect-square bg-surface-base rounded-lg overflow-hidden relative">
                        {post.mediaUrl ? (
                          post.mediaUrl.match(/\.(mp4|webm|ogg)$/i) ? (
                            <video src={post.mediaUrl.startsWith('http') ? post.mediaUrl : `http://${window.location.hostname}:5000${post.mediaUrl}`} controls className="w-full h-full object-cover" />
                          ) : (
                            <img src={post.mediaUrl.startsWith('data:') ? post.mediaUrl : `http://${window.location.hostname}:5000${post.mediaUrl}`} className="w-full h-full object-cover" />
                          )
                        ) : (
                          <div className="w-full h-full p-2 text-xs text-gray-400 flex items-center justify-center text-center">{post.content}</div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : <p className="text-xs text-gray-500">No saved posts yet.</p>}
              </div>

              <div>
                <h3 className="text-sm font-bold text-gray-400 mb-3">Saved Stories</h3>
                {savedStoriesData.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {savedStoriesData.map(story => (
                      <div key={story.id} className="aspect-[9/16] bg-surface-base rounded-lg overflow-hidden relative">
                        {story.media_url?.startsWith('data:video') ? (
                           <video src={story.media_url} className="w-full h-full object-cover" />
                        ) : story.media_url ? (
                          <img src={story.media_url.startsWith('data:') ? story.media_url : `http://${window.location.hostname}:5000${story.media_url}`} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full p-2 text-xs text-gray-400 flex items-center justify-center text-center">{story.content}</div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : <p className="text-xs text-gray-500">No saved stories yet.</p>}
              </div>

              <div>
                <h3 className="text-sm font-bold text-gray-400 mb-3">Saved Videos</h3>
                {savedVideosData.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {savedVideosData.map(video => (
                      <div key={video.id} className="aspect-video bg-surface-base rounded-lg overflow-hidden relative cursor-pointer" onClick={() => window.location.href = `#/watch/${video.id}`}>
                        <video src={video.media_url?.startsWith('http') ? video.media_url : `http://${window.location.hostname}:5000${video.media_url}`} className="w-full h-full object-cover" />
                        <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-1">
                          <p className="text-white text-[10px] truncate">{video.title || video.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-xs text-gray-500">No saved videos yet.</p>}
              </div>


            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistory && isOwnProfile && (
        <div className="fixed inset-0 z-50 flex flex-col p-4 pt-24 animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div className="max-w-md w-full mx-auto flex flex-col h-full bg-surface-card/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center mb-6 shrink-0">
              <h2 className="text-xl font-bold text-white font-clash tracking-wide">🅷 Watch History</h2>
              <button onClick={() => setShowHistory(false)} className="text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm transition">Close</button>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {historyData.length > 0 ? (
                <div className="space-y-3">
                  {historyData.map(video => (
                    <div key={video.id} className="flex gap-2 cursor-pointer bg-surface-base rounded-lg overflow-hidden p-2" onClick={() => window.location.href = `#/watch/${video.id}`}>
                      <div className="w-32 h-20 bg-black rounded-lg overflow-hidden shrink-0">
                        <video src={video.media_url?.startsWith('http') ? video.media_url : `http://${window.location.hostname}:5000${video.media_url}`} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-bold truncate">{video.title || video.content}</p>
                        <p className="text-xs text-gray-400 mt-1">{video.channel_name || video.display_name}</p>
                        <p className="text-xs text-gray-500 mt-1">{new Date(video.watched_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 text-center mt-10">No watch history yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Themes Modal */}
      {showThemes && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="card w-full max-w-sm p-6 space-y-4 bg-surface-raised rounded-3xl border border-white/10 shadow-2xl">
            <h3 className="font-bold text-xl text-center mb-4 font-clash tracking-widest text-white">Choose Theme</h3>
            <button onClick={() => handleThemeChange('default')} className="w-full flex items-center justify-between p-3 rounded-xl border border-white/10 hover:border-brand-500 transition bg-surface-base"><span className="font-bold text-white">Default (Cyan)</span><div className="w-6 h-6 rounded-full bg-grad-brand" /></button>
            <button onClick={() => handleThemeChange('theme_gold')} className={`w-full flex items-center justify-between p-3 rounded-xl border transition bg-surface-base ${profileUser.inventory?.includes('theme_gold') ? 'border-gold-500' : 'border-white/10 opacity-50'}`}><span className="font-luxury font-bold text-gold-500">Gold Luxury</span><div className="w-6 h-6 rounded-full bg-grad-gold shadow-gold" /></button>
            <button onClick={() => handleThemeChange('theme_neon')} className={`w-full flex items-center justify-between p-3 rounded-xl border transition bg-surface-base ${profileUser.inventory?.includes('theme_neon') ? 'border-neon-pink' : 'border-white/10 opacity-50'}`}><span className="font-cyber font-bold text-neon-pink">Cyber Neon</span><div className="w-6 h-6 rounded-full bg-grad-neon shadow-neon" /></button>
            <button onClick={() => setShowThemes(false)} className="w-full py-3 mt-4 bg-gray-700 hover:bg-gray-600 rounded-xl font-bold text-white transition">Close</button>
          </div>
        </div>
      )}

        {/* User Stories Section */}
        {userStories.length > 0 && (
          <div className="mt-8">
            <h3 className="text-sm font-bold text-white mb-3 px-4">Stories</h3>
            <div className="flex overflow-x-auto gap-3 px-4 pb-4 custom-scrollbar">
              {userStories.map(story => (
                <div key={story.id} className="shrink-0 w-32 h-48 rounded-xl bg-black border border-white/10 overflow-hidden relative">
                  {story.mediaUrl ? (
                    <video src={story.mediaUrl} className="w-full h-full object-cover" autoPlay loop muted playsInline />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-surface-raised text-2xl">📝</div>
                  )}
                  <div className="absolute bottom-2 left-2 right-2 text-[10px] text-white bg-black/50 p-1 rounded truncate">
                    {story.content || 'Story'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
    </div>
  );
}
