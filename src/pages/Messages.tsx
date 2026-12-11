import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { getChats, getUserGroups, createGroup } from '../lib/api';
import { getUserChannels, createChannel, discoverChannels, toggleSubscribe, pinChannel, muteChannel } from '../lib/channelsApi';
import { Avatar } from '../components/Avatar';
import { isUserOnline } from '../lib/timeUtils';
import { toast } from '../components/Toast';
import { Button } from '../components/Button';

export function Messages() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [activeTab, setActiveTab] = useState<'private' | 'groups' | 'channels'>('private');
  const [chats, setChats] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [discover, setDiscover] = useState<any[]>([]);
  
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [showDiscover, setShowDiscover] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [channelForm, setChannelForm] = useState({ name: '', desc: '', socialEnabled: true });
  const [loading, setLoading] = useState(false);

  async function loadData() {
    if (!user) return;
    getChats(user.id).then(setChats);
    getUserGroups(user.id).then(setGroups);
    getUserChannels(user.id).then(setChannels);
  }

  useEffect(() => { loadData(); }, [user]);

  async function handleCreateGroup(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !groupName.trim()) return;
    setLoading(true);
    const res = await createGroup(groupName, user.id);
    if (res.success) { toast.success('Group created! 🎉'); setShowCreateGroup(false); setGroupName(''); loadData(); }
    setLoading(false);
  }

  async function handleCreateChannel(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !channelForm.name.trim()) return;
    setLoading(true);
    const res = await createChannel({ name: channelForm.name, description: channelForm.desc, socialEnabled: channelForm.socialEnabled });
    if (res.success) { toast.success('Channel created! 📢'); setShowCreateChannel(false); setChannelForm({ name: '', desc: '', socialEnabled: true }); loadData(); }
    setLoading(false);
  }

  function handleDiscover() {
    nav('/channels/discover');
  }

  async function handleSubscribe(channelId: number) {
    if (!user) return;
    const res = await toggleSubscribe(channelId);
    if (res.success) {
      toast.success(res.subscribed ? 'Subscribed! 🔔' : 'Unsubscribed');
      const d = await discoverChannels();
      setDiscover(d);
      loadData();
    }
  }


  async function handlePinChannel(e: React.MouseEvent, id: number, current: boolean) {
    e.preventDefault();
    const res = await pinChannel(id, !current);
    if (res.success) loadData();
  }

  async function handleMuteChannel(e: React.MouseEvent, id: number, current: boolean) {
    e.preventDefault();
    const res = await muteChannel(id, !current);
    if (res.success) loadData();
  }

  if (!user) return null;

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">Messages</h1>
        <div className="flex gap-2">
          {activeTab === 'groups' && (
            <button onClick={() => setShowCreateGroup(true)} className="w-10 h-10 rounded-full bg-brand-500 text-black flex items-center justify-center text-2xl font-bold shadow-glow hover:scale-105 transition">+</button>
          )}
          {activeTab === 'channels' && (
            <>
              <button onClick={handleDiscover} className="px-3 h-10 rounded-full bg-surface-raised text-white flex items-center justify-center text-sm font-bold border border-white/10 shadow-lg hover:bg-white/10 transition">Discover</button>
              <button onClick={() => setShowCreateChannel(true)} className="w-10 h-10 rounded-full bg-brand-500 text-black flex items-center justify-center text-2xl font-bold shadow-glow hover:scale-105 transition">+</button>
            </>
          )}
        </div>
      </div>

      <div className="flex bg-surface-raised rounded-xl p-1 mb-6">
        {(['private', 'groups', 'channels'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-2 text-xs font-bold capitalize rounded-lg transition ${activeTab === tab ? 'bg-brand-500 text-black' : 'text-ink-tertiary'}`}>{tab}</button>
        ))}
      </div>

      <div className="space-y-3">
        {activeTab === 'private' && (
          chats.length === 0 ? (
            <p className="text-center text-ink-tertiary mt-10">No private chats yet.</p>
          ) : (
            chats.map((chat) => (
              <Link key={chat.partner.id} to={`/chat/${chat.partner.username}`} className="card p-4 flex items-center gap-4 hover:bg-surface-raised transition">
                <Avatar src={chat.partner.avatarUrl} name={chat.partner.displayName} size="md" tier={chat.partner.tier} isOnline={isUserOnline(chat.partner.lastSeen)} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm truncate">{chat.partner.displayName}</h3>
                  <p className="text-xs text-ink-tertiary truncate">{chat.lastMessage}</p>
                </div>
              </Link>
            ))
          )
        )}

        {activeTab === 'groups' && (
          groups.length === 0 ? (
            <div className="text-center text-ink-tertiary mt-10">
               <p className="text-5xl mb-4">👥</p>
               <p className="text-sm">No groups yet. Create one!</p>
            </div>
          ) : (
            groups.map((g) => (
              <Link key={g.id} to={`/group/${g.id}`} className="card p-4 flex items-center gap-4 hover:bg-surface-raised transition">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-lg font-bold text-white shadow-lg">
                  {g.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm truncate">{g.name}</h3>
                  <p className="text-xs text-ink-tertiary">{g.member_count} members</p>
                </div>
              </Link>
            ))
          )
        )}

        {activeTab === 'channels' && (
          channels.length === 0 ? (
             <div className="text-center text-ink-tertiary mt-10">
               <p className="text-5xl mb-4">📢</p>
               <p className="text-sm">No channels yet. Create or Discover one!</p>
             </div>
          ) : (
            channels.map((ch) => (
              <Link key={ch.id} to={`/channel/${ch.id}`} className="card p-4 flex items-center gap-4 hover:bg-surface-raised transition">
                <div className="relative w-12 h-12 shrink-0">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-lg font-bold text-white shadow-lg overflow-hidden">
                    {ch.avatar_url ? (
                      <img src={ch.avatar_url.startsWith('http') ? ch.avatar_url : `http://${window.location.hostname}:5000${ch.avatar_url}`} className="w-full h-full object-cover" />
                    ) : ch.name.charAt(0).toUpperCase()}
                  </div>
                  {ch.is_pinned && (
                    <span className="absolute -top-1 -right-1 text-xs">📌</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm truncate">{ch.name}</h3>
                  <p className="text-xs text-ink-tertiary">{ch.subscriber_count} subscribers</p>
                </div>
                <div className="flex items-center gap-0">
                  <button onClick={(e) => handlePinChannel(e, ch.id, ch.is_pinned)} className="p-1 text-sm hover:scale-110 transition" title="Pin">
                    {ch.is_pinned ? '📍' : '📌'}
                  </button>
                  <button onClick={(e) => handleMuteChannel(e, ch.id, ch.is_muted)} className="p-1 text-sm hover:scale-110 transition" title="Mute">
                    {ch.is_muted ? '🔇' : '🔊'}
                  </button>
                </div>
              </Link>
            ))
          )
        )}
      </div>

      {/* Create Group Modal */}
      {showCreateGroup && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="card w-full max-w-sm p-6 space-y-4">
            <h3 className="font-bold text-lg">Create New Group</h3>
            <form onSubmit={handleCreateGroup} className="space-y-4">
              <input type="text" placeholder="Group Name" className="input-base" value={groupName} onChange={e => setGroupName(e.target.value)} required />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowCreateGroup(false)} className="btn-ghost py-2 flex-1">Cancel</button>
                <Button type="submit" loading={loading} className="py-2 flex-1">Create</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Channel Modal */}
      {showCreateChannel && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="card w-full max-w-sm p-6 space-y-4">
            <h3 className="font-bold text-lg">Create New Channel</h3>
            <form onSubmit={handleCreateChannel} className="space-y-4">
              <input type="text" placeholder="Channel Name" className="input-base" value={channelForm.name} onChange={e => setChannelForm({...channelForm, name: e.target.value})} required />
              <input type="text" placeholder="Description" className="input-base" value={channelForm.desc} onChange={e => setChannelForm({...channelForm, desc: e.target.value})} />
              <label className="flex items-center gap-3 p-3 rounded-lg bg-surface-raised border border-white/10 cursor-pointer">
                <input type="checkbox" checked={channelForm.socialEnabled} onChange={e => setChannelForm({...channelForm, socialEnabled: e.target.checked})} className="w-5 h-5 rounded accent-brand-500" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-white">Enable Social Section</p>
                  <p className="text-xs text-ink-tertiary">Allow posts, likes, and comments (like YouTube). If off, channel becomes chat-only.</p>
                </div>
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowCreateChannel(false)} className="btn-ghost py-2 flex-1">Cancel</button>
                <Button type="submit" loading={loading} className="py-2 flex-1">Create</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Discover Channels Modal */}
      {showDiscover && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col p-4 overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">Discover Channels</h2>
            <button onClick={() => setShowDiscover(false)} className="text-white bg-white/10 px-4 py-2 rounded-lg">Close</button>
          </div>
          <div className="space-y-4">
            {discover.map(ch => (
              <div key={ch.id} className="card p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-bold">
                    {ch.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">{ch.name}</h3>
                    <p className="text-xs text-ink-tertiary">{ch.subscriber_count} subscribers</p>
                  </div>
                </div>
                <button onClick={() => handleSubscribe(ch.id)} className="px-4 py-1.5 rounded-lg text-xs font-bold bg-brand-500 text-black hover:bg-brand-400 transition">
                  {channels.some(c => c.id === ch.id) ? 'Subscribed ✓' : 'Subscribe'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
