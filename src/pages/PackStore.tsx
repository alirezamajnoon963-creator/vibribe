
import { useState, useEffect } from 'react';
import { useAuth } from '../store/auth';
import { toast } from '../components/Toast';
import { PackOpening } from '../components/PackOpening';

const API_URL = `http://${window.location.hostname}:5000/api`;

function getAuthHeaders(): Record<string, string> {
  const raw = localStorage.getItem('vb_auth');
  if (!raw) return { 'Content-Type': 'application/json' };
  const { token } = JSON.parse(raw);
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` };
}

function timeLeft(expiresAt: string | null) {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function preciseTimeLeft(until: string) {
  const diff = Math.max(0, new Date(until).getTime() - Date.now());
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${h}h ${m}m ${s}s`;
}

export function PackStore() {
  const { user, setUser } = useAuth();
  const [packs, setPacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState<any>(null);
  const [selectedPack, setSelectedPack] = useState<any>(null);
  const [showCards, setShowCards] = useState(false);
  const [promoteOptions, setPromoteOptions] = useState<any[]>([]);
  const [promoteStatus, setPromoteStatus] = useState<{ active: boolean; until: string | null; boost: number }>({ active: false, until: null, boost: 0 });
  const [cryptoPackages, setCryptoPackages] = useState<any[]>([]);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [activePayment, setActivePayment] = useState<any>(null);
  const [paymentStatus, setPaymentStatus] = useState<string>('pending');
  const [cryptoWallet, setCryptoWallet] = useState<string>('');
  const [cryptoNetwork, setCryptoNetwork] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [, setTick] = useState(0);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/packs`);
      const data = await res.json();
      if (data.success) setPacks(data.packs);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  useEffect(() => {
    load();
    fetch(`${API_URL}/act/options`).then(r => r.json()).then(d => { if (d.success) setPromoteOptions(d.options); }).catch(() => {});
    fetch(`${API_URL}/crypto/packages`).then(r => r.json()).then(d => { if (d.success) { setCryptoPackages(d.packages); setCryptoWallet(d.wallet); setCryptoNetwork(d.network); } }).catch(() => {});
  }, []);

  useEffect(() => {
    const tickInterval = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(tickInterval);
  }, []);

  useEffect(() => {
    if (user) {
      fetch(`${API_URL}/act/promote-status/${user.id}`).then(r => r.json()).then(d => {
        if (d.success) setPromoteStatus({ active: d.active, until: d.promote_until, boost: d.promote_boost });
      }).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (!activePayment || paymentStatus === 'confirmed') return;
    const iv = setInterval(async () => {
      try {
        const r = await fetch(`${API_URL}/crypto/payment-status/${activePayment.id}`);
        const d = await r.json();
        if (d.success && d.payment?.status === 'confirmed') {
          setPaymentStatus('confirmed');
          toast.success(`Payment confirmed! +${d.payment.act_amount} ACT 🎉`);
          setUser({ ...user, actBalance: (user.actBalance || 0) + Number(d.payment.act_amount) });
          clearInterval(iv);
        }
      } catch {}
    }, 5000);
    return () => clearInterval(iv);
  }, [activePayment, paymentStatus]);

  async function createCryptoPayment(packageId: string) {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/crypto/create-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, packageId })
      });
      const data = await res.json();
      if (data.success) {
        setActivePayment(data.payment);
        setPaymentStatus('pending');
        setShowBuyModal(true);
        setCopied(false);
      } else toast.error(data.message || 'Failed');
    } catch { toast.error('Network error'); }
  }

  function copyWallet() {
    navigator.clipboard?.writeText(cryptoWallet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handlePromote(optionId: number) {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/act/promote`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ userId: user.id, optionId })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Promoted! 🚀');
        setPromoteStatus({ active: true, until: data.promote_until, boost: data.promote_boost });
        setUser({ ...user, actBalance: (user.actBalance || 0) - (promoteOptions.find(o => o.id === optionId)?.cost || 0) });
      } else toast.error(data.message || 'Failed');
    } catch { toast.error('Network error'); }
  }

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

      {/* Promote Content Section */}
      <div className="max-w-lg mx-auto mt-8">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold text-white">🚀 Promote Content</h2>
          {promoteStatus.active && promoteStatus.until && (
            <span className="text-[11px] text-yellow-300">
              Active • {preciseTimeLeft(promoteStatus.until)} left (+{promoteStatus.boost}%)
            </span>
          )}
        </div>
        <p className="text-xs text-ink-tertiary mb-3">Boost visibility of all your posts, stories, and channel videos.</p>
        <div className="space-y-2">
          {promoteOptions.map(opt => (
            <button
              key={opt.id}
              onClick={() => handlePromote(opt.id)}
              className="w-full flex justify-between items-center p-3 rounded-xl bg-surface-card border border-white/10 hover:border-yellow-400 transition"
            >
              <div className="text-left">
                <p className="text-sm font-bold text-white">+{opt.boost}% for {opt.hours}h</p>
              </div>
              <span className="text-yellow-400 font-bold text-sm">{opt.cost} ACT</span>
            </button>
          ))}
        </div>
      </div>

      {/* Buy ACT Section */}
      <div className="max-w-lg mx-auto mt-8">
        <h2 className="text-lg font-bold text-white mb-3">💰 Buy ACT</h2>
        <p className="text-xs text-ink-tertiary mb-3">Pay with USDT (TRC20) via Trust Wallet. Auto-confirmed.</p>
        <div className="grid grid-cols-2 gap-3">
          {cryptoPackages.map(pkg => (
            <button
              key={pkg.id}
              onClick={() => createCryptoPayment(pkg.id)}
              className="p-4 rounded-xl bg-surface-card border border-white/10 hover:border-emerald-400 transition text-left"
            >
              <p className="text-lg font-bold text-emerald-400">{pkg.act} ACT</p>
              <p className="text-xs text-ink-tertiary">${pkg.usdt} USDT</p>
            </button>
          ))}
        </div>
      </div>

      {/* Buy ACT Modal */}
      {showBuyModal && activePayment && (
        <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4" onClick={() => { if (paymentStatus !== 'pending') setShowBuyModal(false); }}>
          <div className="bg-surface-card rounded-2xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-white">Pay with USDT</h3>
              {paymentStatus !== 'pending' && (
                <button onClick={() => setShowBuyModal(false)} className="text-ink-tertiary text-xl">✕</button>
              )}
            </div>
            <p className="text-sm text-ink-secondary mb-1">Send exactly:</p>
            <p className="text-2xl font-bold text-emerald-400 mb-4">{activePayment.amount_usdt} USDT</p>
            <p className="text-xs text-ink-tertiary mb-1">To this TRC20 address:</p>
            <div className="bg-surface-raised rounded-lg p-3 mb-3 flex items-center justify-between gap-2">
              <span className="text-xs text-white break-all font-mono">{cryptoWallet}</span>
              <button onClick={copyWallet} className="text-brand-400 text-xs font-bold shrink-0">
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <p className="text-[10px] text-ink-tertiary mb-3">Network: TRC20 • Package: {activePayment.act_amount} ACT</p>
            {paymentStatus === 'pending' ? (
              <div className="text-center text-yellow-300 text-xs py-2">
                ⏳ Waiting for payment... (auto-checking)
              </div>
            ) : (
              <div className="text-center text-emerald-400 text-sm font-bold py-2">
                ✅ Payment confirmed!
              </div>
            )}
          </div>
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
