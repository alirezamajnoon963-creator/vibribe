
import { useState, useEffect } from 'react';
import { useAuth } from '../store/auth';
import { toast } from '../components/Toast';

const API_URL = `http://${window.location.hostname}:5000/api`;

function getAuthHeaders() {
  const raw = localStorage.getItem('vb_auth');
  if (!raw) return { 'Content-Type': 'application/json' };
  const { token } = JSON.parse(raw);
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` };
}

export function PackStore() {
  const { user, setUser } = useAuth();
  const [packs, setPacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState<any>(null); // { pack, count, result }
  const [showCards, setShowCards] = useState(false);
  const [selectedPack, setSelectedPack] = useState<any>(null);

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
        // Update user ACT balance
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

  if (loading) return <div className="p-8 text-center text-ink-tertiary">Loading...</div>;

  return (
    <div className="px-4 py-6 max-w-lg mx-auto pb-24 min-h-screen">
      <div className="flex justify-between items-center mb-6">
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
        <div className="space-y-4">
          {packs.map(pack => (
            <div key={pack.id} className="card p-4">
              <div className="flex gap-4">
                {pack.poster_url && (
                  <div
                    className="w-24 h-32 rounded-xl overflow-hidden bg-black cursor-pointer"
                    onDoubleClick={() => { setSelectedPack(pack); setShowCards(true); }}
                  >
                    <img src={pack.poster_url} alt={pack.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-white">{pack.name}</h3>
                  {pack.description && (
                    <p className="text-[10px] text-ink-tertiary mt-1">{pack.description}</p>
                  )}
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => openPack(pack, 1)}
                      className="flex-1 py-2 rounded-lg bg-brand-500 text-black font-bold text-sm"
                    >
                      ×1 ({pack.price_1} ACT)
                    </button>
                    <button
                      onClick={() => openPack(pack, 10)}
                      className="flex-1 py-2 rounded-lg bg-purple-500 text-white font-bold text-sm"
                    >
                      ×10 ({pack.price_10} ACT)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pack Opening Result Modal */}
      {opening && opening.result && (
        <div className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-4">
          <div className="max-w-lg w-full">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white">You got {opening.result.cards.length} card(s)!</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {opening.result.cards.map((card: any) => (
                <div
                  key={card.id}
                  className={`rounded-xl p-3 ${
                    card.rarity === 'galactic' ? 'bg-gradient-to-br from-yellow-600 to-black' :
                    card.rarity === 'epic' ? 'bg-gradient-to-br from-green-600 to-green-900' :
                    card.rarity === 'rare' ? 'bg-gradient-to-br from-purple-600 to-purple-900' :
                    'bg-gray-800'
                  }`}
                >
                  {card.image_url ? (
                    <img src={card.image_url} alt={card.name} className="w-full aspect-square object-cover rounded-lg" />
                  ) : (
                    <div className="w-full aspect-square flex items-center justify-center text-4xl">🃏</div>
                  )}
                  <p className="text-white font-bold text-sm mt-2">{card.name}</p>
                  <p className="text-white/70 text-xs capitalize">{card.rarity}</p>
                  {card.extra_act > 0 && <p className="text-green-300 text-xs">+{card.extra_act} ACT</p>}
                  {card.extra_account && <p className="text-yellow-300 text-xs">{card.extra_account}</p>}
                </div>
              ))}
            </div>
            {opening.result.rewards && opening.result.rewards.length > 0 && (
              <div className="mt-4 bg-gray-900 rounded-xl p-4">
                <p className="text-white font-bold text-sm mb-2">🎁 Extra Rewards</p>
                {opening.result.rewards.map((r: any, i: number) => (
                  <p key={i} className="text-xs text-yellow-400">• {r.type}: {r.value}</p>
                ))}
              </div>
            )}
            <button
              onClick={() => setOpening(null)}
              className="w-full mt-6 py-3 bg-brand-500 text-black font-bold rounded-xl"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Pack Cards Preview Modal */}
      {showCards && selectedPack && (
        <div className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-4" onClick={() => setShowCards(false)}>
          <div className="bg-gray-900 rounded-xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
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
