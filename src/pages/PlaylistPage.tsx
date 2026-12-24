
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { getPlaylistDetails, removeFromPlaylist, deletePlaylist, sendChannelMessage } from '../lib/channelsApi';
import { sendMessage, getChats } from '../lib/api';
import { getUserChannels } from '../lib/channelsApi';
import { toast } from '../components/Toast';

export function PlaylistPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const channelId = parseInt(searchParams.get('channel') || '0');
  const nav = useNavigate();
  const [playlist, setPlaylist] = useState<any>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareTarget, setShareTarget] = useState<'chat' | 'channel'>('chat');
  const [shareRecipient, setShareRecipient] = useState('');
  const [shareChannelId, setShareChannelId] = useState('');
  const [chatList, setChatList] = useState<any[]>([]);
  const [channelList, setChannelList] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      if (!id) return;
      setLoading(true);
      const res = await getPlaylistDetails(channelId, parseInt(id));
      if (res.success) {
        setPlaylist(res.playlist);
        setVideos(res.videos);
      }
      setLoading(false);
    }
    load();
  }, [id]);

  function sharePlaylistExternal() {
    const url = `${window.location.origin}/#/playlist/${id}?channel=${channelId}`;
    if (navigator.share) {
      navigator.share({ title: playlist?.name || 'Playlist', url }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(url);
      toast.success('Playlist link copied! 🔗');
    }
  }

  async function handleShareInternal() {
    const link = `${window.location.origin}/#/playlist/${id}?channel=${channelId}`;
    if (shareTarget === 'chat') {
      const receiverId = parseInt(shareRecipient);
      if (!receiverId) return toast.error('Enter a valid user ID');
      const res = await sendMessage(useAuth.getState().user?.id, receiverId, `📺 Playlist: ${playlist?.name}\n${link}`);
      if (res.success) {
        toast.success('Playlist sent in chat! 📤');
        setShowShareModal(false);
      } else toast.error('Failed to send');
    } else {
      const chId = parseInt(shareChannelId);
      if (!chId) return toast.error('Enter a valid channel ID');
      const res = await sendChannelMessage(chId, `📺 Playlist: ${playlist?.name}\n${link}`);
      if (res.success) {
        toast.success('Playlist sent to channel! 📤');
        setShowShareModal(false);
      } else toast.error('Failed to send');
    }
  }

  async function handleRemoveVideo(postId: number) {
    const res = await removeFromPlaylist(channelId, parseInt(id!), postId);
    if (res.success) {
      toast.success('Removed from playlist');
      const updated = await getPlaylistDetails(channelId, parseInt(id!));
      if (updated.success) {
        setPlaylist(updated.playlist);
        setVideos(updated.videos);
      }
    } else {
      toast.error(res.message || 'Failed to remove');
    }
  }

  async function handleDeletePlaylist() {
    if (!confirm('Delete this playlist?')) return;
    const res = await deletePlaylist(channelId, parseInt(id!));
    if (res.success) {
      toast.success('Playlist deleted');
      nav(-1);
    } else {
      toast.error(res.message || 'Failed to delete');
    }
  }

  if (loading) return <div className="p-8 text-center text-ink-tertiary">Loading...</div>;
  if (!playlist) return <div className="p-8 text-center text-ink-tertiary">Playlist not found</div>;

  return (
    <div className="px-4 py-6 max-w-lg mx-auto pb-24 min-h-screen">
      <button onClick={() => nav(-1)} className="text-xl mb-4">←</button>
      <div className="flex justify-between items-start mb-2">
        <h1 className="text-2xl font-bold text-white">{playlist.name}</h1>
        <div className="flex gap-3 items-center">
          <button onClick={sharePlaylistExternal} className="text-blue-400 hover:text-blue-300" title="Share externally">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
            </svg>
          </button>
          <button onClick={async () => {
            setShowShareModal(true);
            const u = useAuth.getState().user;
            if (u) {
              getChats(u.id).then(setChatList).catch(() => {});
              getUserChannels(u.id).then(setChannelList).catch(() => {});
            }
          }} className="text-green-400 hover:text-green-300" title="Send in app">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
            </svg>
          </button>
          <button onClick={handleDeletePlaylist} className="text-red-400 hover:text-red-300" title="Delete playlist">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </div>
      {playlist.description && <p className="text-sm text-ink-tertiary mb-4">{playlist.description}</p>}
      <p className="text-xs text-ink-tertiary mb-6">{videos.length} videos</p>

      <div className="space-y-2">
        {videos.map((v, idx) => (
          <div key={v.id} className="flex gap-2 bg-surface-card p-2 rounded-lg items-center">
            <div onClick={() => nav(`/watch/${v.id}`)} className="w-32 h-20 bg-black rounded overflow-hidden shrink-0 cursor-pointer">
              {v.media_type === 'video' ? (
                <video src={v.media_url?.startsWith('http') ? v.media_url : `http://${window.location.hostname}:5000${v.media_url}`} className="w-full h-full object-cover" />
              ) : v.media_url ? (
                <img src={v.media_url?.startsWith('http') ? v.media_url : `http://${window.location.hostname}:5000${v.media_url}`} className="w-full h-full object-cover" />
              ) : null}
            </div>
            <div onClick={() => nav(`/watch/${v.id}`)} className="flex-1 min-w-0 cursor-pointer">
              <p className="text-sm font-bold text-white truncate">{v.title || v.content}</p>
              <p className="text-xs text-ink-tertiary">{v.channel_name}</p>
            </div>
            <button onClick={() => handleRemoveVideo(v.id)} className="text-red-400 text-lg px-3 self-center" title="Remove from playlist">✕</button>
          </div>
        ))}
      </div>

      {showShareModal && (
        <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4" onClick={() => setShowShareModal(false)}>
          <div className="bg-surface-card rounded-2xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">Send Playlist</h3>
            <div className="flex gap-2 mb-4">
              <button onClick={() => setShareTarget('chat')} className={`flex-1 py-2 rounded-lg text-sm font-bold ${shareTarget === 'chat' ? 'bg-brand-500 text-black' : 'bg-surface-raised text-white'}`}>💬 Chat</button>
              <button onClick={() => setShareTarget('channel')} className={`flex-1 py-2 rounded-lg text-sm font-bold ${shareTarget === 'channel' ? 'bg-brand-500 text-black' : 'bg-surface-raised text-white'}`}>📢 Channel</button>
            </div>
            {shareTarget === 'chat' ? (
              <select value={shareRecipient} onChange={e => setShareRecipient(e.target.value)} className="input-base w-full mb-3">
              <option value="">Select a chat...</option>
              {chatList.map(c => (
                <option key={c.partner.id} value={c.partner.id}>{c.partner.displayName || c.partner.username}</option>
              ))}
            </select>
            ) : (
              <select value={shareChannelId} onChange={e => setShareChannelId(e.target.value)} className="input-base w-full mb-3">
              <option value="">Select a channel...</option>
              {channelList.map(ch => (
                <option key={ch.id} value={ch.id}>{ch.name}</option>
              ))}
            </select>
            )}
            <div className="flex gap-2">
              <button onClick={() => setShowShareModal(false)} className="flex-1 py-2 bg-surface-raised text-white rounded-lg">Cancel</button>
              <button onClick={handleShareInternal} className="flex-1 py-2 bg-brand-500 text-black font-bold rounded-lg">Send</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
