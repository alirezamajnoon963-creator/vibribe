
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { discoverChannels, toggleSubscribe, getUserChannels } from '../lib/channelsApi';
import { toast } from '../components/Toast';

export function DiscoverChannels() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [channels, setChannels] = useState<any[]>([]);
  const [myChannels, setMyChannels] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const [list, mine] = await Promise.all([
      discoverChannels(search),
      user ? getUserChannels(user.id) : Promise.resolve([])
    ]);
    setChannels(list);
    setMyChannels(mine || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, [user, search]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    load();
  }

  async function handleSubscribe(channelId: number) {
    const res = await toggleSubscribe(channelId);
    if (res.success) {
      toast.success(res.subscribed ? 'Subscribed! 🔔' : 'Unsubscribed');
      load();
    } else {
      toast.error(res.message || 'Failed');
    }
  }

  const isSubscribed = (id: number) => myChannels.some(c => c.id === id);

  return (
    <div className="px-4 py-6 max-w-lg mx-auto pb-24 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
        Discover Channels
      </h1>

      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Search channels..."
          className="input-base flex-1"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <button type="submit" className="px-4 rounded-lg bg-brand-500 text-black font-bold text-sm">
          Search
        </button>
      </form>

      {loading ? (
        <p className="text-center text-ink-tertiary mt-10">Loading...</p>
      ) : channels.length === 0 ? (
        <div className="text-center text-ink-tertiary mt-10">
          <p className="text-5xl mb-4">🔍</p>
          <p className="text-sm">No channels found. Try a different search!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {channels.map(ch => (
            <div key={ch.id} className="card p-4 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-bold shrink-0 overflow-hidden">
                {ch.avatar_url ? (
                  <img src={ch.avatar_url} alt={ch.name} className="w-full h-full object-cover" />
                ) : (
                  ch.name.charAt(0).toUpperCase()
                )}
              </div>
              <div
                className="flex-1 min-w-0 cursor-pointer"
                onClick={() => nav(`/channel/${ch.id}`)}
              >
                <h3 className="font-bold text-sm truncate">{ch.name}</h3>
                <p className="text-xs text-ink-tertiary truncate">
                  {ch.subscriber_count || 0} subscribers · {ch.owner_name}
                </p>
                {ch.description && (
                  <p className="text-[10px] text-ink-tertiary truncate mt-1">{ch.description}</p>
                )}
              </div>
              <button
                onClick={() => handleSubscribe(ch.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
                  isSubscribed(ch.id)
                    ? 'bg-surface-raised text-white border border-white/10'
                    : 'bg-brand-500 text-black'
                }`}
              >
                {isSubscribed(ch.id) ? 'Subscribed ✓' : 'Subscribe'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
