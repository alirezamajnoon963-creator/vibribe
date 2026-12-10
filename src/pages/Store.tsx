import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../store/auth';
import { buyPack, getPacks } from '../lib/api';
import { toast } from '../components/Toast';
import { Button } from '../components/Button';

export function Store() {
  const { user, setUser } = useAuth();
  const [packs, setPacks] = useState<any[]>([]);
  const [loading, setLoading] = useState<number | null>(null);
  const [reward, setReward] = useState<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getPacks().then(setPacks);
  }, []);

  async function handleBuy(packId: number) {
    if (!user) return;
    setLoading(packId);
    const res = await buyPack(user.id, packId.toString());

    if (res.success) {
      if (res.duplicate) {
        setUser({ ...user, actBalance: user.actBalance + res.reward });
        toast.success(`You already own this! Refunded ${res.reward} ACT.`);
      } else {
        setUser(res.user);
        setReward(res.item);
        toast.success('Pack Opened Successfully! 🎉');
      }
    } else {
      toast.error(res.message);
    }
    setLoading(null);
  }

  function getRarityColor(rarity: string) {
    if (rarity === 'Legendary') return 'text-yellow-400 border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.5)]';
    if (rarity === 'Epic') return 'text-purple-400 border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.4)]';
    if (rarity === 'Special') return 'text-blue-400 border-blue-400';
    return 'text-gray-400 border-gray-400';
  }

  if (!user) return null;

  return (
    <div className="px-0 py-6 max-w-lg mx-auto">
      <div className="px-4 card p-6 mb-8 text-center bg-surface-raised relative overflow-hidden">
        <p className="text-sm text-ink-secondary mb-1 relative z-10">Your Wallet</p>
        <h1 className="text-5xl font-bold text-emerald-400 mb-2 relative z-10 drop-shadow-[0_0_10px_rgba(0,178,95,0.5)]">
          {user.actBalance.toFixed(2)} <span className="text-xl text-white">ACT</span>
        </h1>
      </div>

      <div className="flex justify-between items-center px-4 mb-4">
        <h2 className="text-xl font-bold text-brand-400 flex items-center gap-2"><span>🎁</span> <span className="font-clash tracking-wide text-2xl"><span className="font-clash">Featured Packs</span></span></h2>
        <span className="text-xs text-ink-tertiary">Swipe left ➡️</span>
      </div>
      
      {/* اسکرول افقی */}
      <div ref={scrollRef} className="flex overflow-x-auto gap-4 px-4 pb-6 snap-x snap-mandatory hide-scrollbar">
        {packs.map(pack => (
          <div key={pack.id} className="snap-center shrink-0 w-72 card flex flex-col justify-between border border-white/5 hover:border-brand-500/50 transition-colors bg-surface-card rounded-2xl overflow-hidden shadow-xl">
            
            {/* عکس افقی (Landscape) */}
            <div className="w-full h-36 bg-gray-800 relative">
              {pack.image_url ? (
                <img 
                  src={`http://${window.location.hostname}:5000${pack.image_url}`} 
                  alt={pack.name} 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-500 to-purple-600 text-4xl">🎁</div>
              )}
              <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-xs font-bold text-gold-500 border border-white/10">
                {pack.price} ACT
              </div>
            </div>

            {/* اطلاعات */}
            <div className="p-4 flex flex-col flex-1">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-white leading-tight">{pack.name}</h3>
                <span className="text-[10px] bg-surface-raised border border-white/10 px-2 py-0.5 rounded-full text-ink-secondary whitespace-nowrap">{pack.size} Items</span>
              </div>
              <p className="text-xs text-ink-tertiary line-clamp-2 mb-4 flex-1">
                {pack.description || 'No description available for this pack.'}
              </p>
              
              <Button 
                onClick={() => handleBuy(pack.id)} 
                loading={loading === pack.id} 
                disabled={user.actBalance < pack.price} 
                className="w-full py-2.5 text-sm font-bold"
              >
                <span className="font-clash">Open Pack</span>
              </Button>
            </div>
          </div>
        ))}
        {packs.length === 0 && <p className="text-gray-500 px-4">No packs available right now.</p>}
      </div>

      {/* Reward Modal */}
      {reward && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-6" onClick={() => setReward(null)}>
          <h2 className="text-3xl font-bold text-white mb-8 animate-bounce">NEW ITEM!</h2>
          <div className={`w-64 h-80 rounded-3xl border-4 flex flex-col items-center justify-center p-4 bg-surface-base ${getRarityColor(reward.rarity)}`}>
            <div className="w-24 h-24 mb-4 rounded-xl overflow-hidden flex items-center justify-center">
              {reward.image_url ? (
                 <img src={`http://${window.location.hostname}:5000${reward.image_url}`} alt={reward.name} className="w-full h-full object-cover" />
              ) : (
                 <span className="text-6xl">{reward.type === 'card' ? '🃏' : '🖼️'}</span>
              )}
            </div>
            <h3 className="text-xl font-bold text-white text-center">{reward.name}</h3>
            <p className={`text-sm font-bold mt-2 ${getRarityColor(reward.rarity).split(' ')[0]}`}>{reward.rarity.toUpperCase()}</p>
            <p className="text-xs text-white/50 mt-1 capitalize">{reward.type}</p>
          </div>
          <p className="text-white/50 text-sm mt-8">Tap anywhere to close</p>
        </div>
      )}
    </div>
  );
}
