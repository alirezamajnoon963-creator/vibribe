
import { useState, useEffect } from 'react';
import { useAuth } from '../store/auth';
import { toast } from '../components/Toast';
import { PackOpening } from '../components/PackOpening';

const API_URL = `http://${window.location.hostname}:5000/api`;

function getAuthHeaders() {
  const raw = localStorage.getItem('vb_auth');
  if (!raw) return { 'Content-Type': 'application/json' };
  const { token } = JSON.parse(raw);
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` };
}

function timeLeft(expiresAt: string | null) {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  return `${days} day(s) ${hours} hr(s)`;
}

export function PackStore() {
  const { user, setUser } = useAuth();
  const [packs, setPacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState<any>(null);
  const [selectedPack, setSelectedPack] = useState<any>(null);
  const [showCards, setShowCards] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/packs`);
      const data = await res.json();
      if (data.success) setPacks(data.packs);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function openPack(pack: any, count: 1 | 10) {
    const price = count === 10 ? pack.price_10 : pack.price_1;
    if (!user || (user.actBalance || 0) < price) {
      return toast.error('Not enough ACT!');
    }
    const confirmed = confirm(`Open ${count === 10 ? '10×' : '1×'} pack for ${price} ACT?`);
    if (!confirmed) return;

    setOpening({ pack, count, result: null });
    try {
      const res = await fetch(`${API_URL}/packs/${pack.id}/open`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ count })
      });
      const data = await res.json();
      if (data.success) {
        setOpening({ pack, count, result: data });
        if (user) setUser({ ...user, actBalance: data.newBalance });
      } else {
        toast.error(data.message || 'Failed');
        setOpening(null);
      }
    } catch (e) {
      toast.error('Network error');
      setOpening(null);
    }
  }

  async function handleDoubleClick(pack: any) {
    setSelectedPack(pack);
    setShowCards(true);
  }

  if (loading) return <div className="p-8 text-center text-ink-tertiary">Loading...</div>;

  return (
    <div className="px-4 py-6 pb-24 min-h-screen">
      <div className="flex justify-between items-center mb-6 max-w-lg mx-auto">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
          Store
        </h1>
        <button
          onClick={() => window.location.href = '#/collection'}
          className="px-4 py-2 rounded-lg bg-yellow-500/20 border border-yellow-500/40 text-yellow-400 text-sm font-bold"
        >
          🃏 My Collection
        </button>
      </div>

      {packs.length === 0 ? (
        <p className="text-center text-ink-tertiary">No packs available yet.</p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory custom-scrollbar">
          {packs.map(pack => (
            <div
              key={pack.id}
              className="min-w-[300px] snap-start rounded-2xl overflow-hidden bg-surface-card border border-white/10"
              onDoubleClick={() => handleDoubleClick(pack)}
            >
              {/* Poster image - eFootball style */}
              <div className="relative aspect-video bg-gradient-to-br from-purple-900 via-black to-pink-900 overflow-hidden">
                {pack.poster_url ? (
                  <img src={pack.poster_url.startsWith('http') ? pack.poster_url : `http://${window.location.hostname}:5000${pack.poster_url}`} alt={pack.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl">🎁</div>
                )}
                <div className="absolute top-2 left-2 bg-black/70 rounded-lg px-2 py-1">
                  <p className="text-[10px] text-yellow-400 font-bold">📦 {pack.size || 50} Cards</p>
                </div>
                <div className="absolute top-2 right-2 bg-black/70 rounded-lg px-2 py-1">
                  <p className="text-[10px] text-white font-bold">Limited</p>
                </div>
              </div>

              {/* Pack info */}
              <div className="p-3">
                <p className="text-[10px] text-purple-400 font-bold uppercase">Pack</p>
                <h3 className="font-bold text-white text-lg">{pack.name}</h3>
                {pack.description && (
                  <p className="text-[10px] text-ink-tertiary mt-1 line-clamp-2">{pack.description}</p>
                )}
                {pack.expires_at && (
                  <p className="text-[10px] text-red-400 mt-1">
                    Ends in: {timeLeft(pack.expires_at)}
                  </p>
                )}

                {/* Buttons - eFootball style */}
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => openPack(pack, 1)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition"
                  >
                    <span className="text-xs text-white/70">👤 ×1</span>
                    <span className="text-sm font-bold text-yellow-400">💰 {pack.price_1}</span>
                  </button>
                  <button
                    onClick={() => openPack(pack, 10)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition"
                  >
                    <span className="text-xs text-white/70">👤 ×10</span>
                    <span className="text-sm font-bold text-yellow-400">💰 {pack.price_10}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pack Opening */}
      {opening && opening.result && (
        <PackOpening
          cards={opening.result.cards}
          rewards={opening.result.rewards || []}
          onClose={() => setOpening(null)}
        />
      )}

      {/* Pack Cards Preview */}
      {showCards && selectedPack && (
        <div className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-4" onClick={() => setShowCards(false)}>
          <div className="bg-surface-card rounded-xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-white">{selectedPack.name} - Cards</h3>
              <button onClick={() => setShowCards(false)} className="text-white text-2xl">✕</button>
            </div>
            <PackCardsList packId={selectedPack.id} />
          </div>
        </div>
      )}
    </div>
  );
}

function PackCardsList({ packId }: { packId: number }) {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    fetch(`${API_URL}/packs/${packId}`).then(r => r.json()).then(d => {
      if (d.success) setData(d);
    });
  }, [packId]);
  if (!data) return <p className="text-gray-400">Loading...</p>;
  return (
    <div>
      <p className="text-xs text-gray-400 mb-2">Cards ({data.cards.length})</p>
      <div className="grid grid-cols-3 gap-2 mb-4">
        {data.cards.map((c: any) => (
          <div key={c.id} className="bg-gray-800 rounded-lg p-2 text-center">
            <p className="text-white text-xs font-bold">{c.name}</p>
            <p className="text-[10px] text-gray-400 capitalize">{c.rarity}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-400 mb-2">Boxes ({data.boxes.length})</p>
      <div className="grid grid-cols-3 gap-2">
        {data.boxes.map((b: any) => (
          <div key={b.id} className="bg-gray-800 rounded-lg p-2 text-center">
            <p className="text-yellow-400 text-xs font-bold">{b.name}</p>
            <p className="text-[10px] text-gray-400 capitalize">{b.rarity}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
