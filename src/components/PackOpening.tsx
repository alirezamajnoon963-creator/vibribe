import { useState, useEffect } from 'react';

const RARITY_CONFIG = {
  common: { bg: 'bg-gray-800', border: 'border-gray-600', glow: '' },
  rare: { bg: 'bg-gradient-to-br from-purple-700 to-purple-950', border: 'border-purple-400', glow: 'pack-card-rare pack-card-shine' },
  epic: { bg: 'bg-gradient-to-br from-green-500 to-green-800', border: 'border-green-300', glow: 'pack-card-epic pack-card-shine' },
  galactic: { bg: 'bg-gradient-to-br from-black via-yellow-900 to-black', border: 'border-yellow-400', glow: 'pack-card-galactic pack-card-shine' },
};

function Particles({ rarity }: { rarity: string }) {
  if (rarity === 'common') return null;
  const color = rarity === 'rare' ? '#a855f7' : rarity === 'epic' ? '#22c55e' : '#facc15';
  const count = rarity === 'galactic' ? 20 : rarity === 'epic' ? 12 : 8;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="particle"
          style={{
            left: `${Math.random() * 100}%`,
            bottom: '0%',
            backgroundColor: color,
            animationDelay: `${Math.random() * 1.5}s`,
            animationDuration: `${1 + Math.random() * 1.5}s`,
          }}
        />
      ))}
    </>
  );
}

export function PackOpening({ cards, rewards, onClose }: { cards: any[], rewards: any[], onClose: () => void }) {
  const [revealed, setRevealed] = useState<number>(0);
  const [opening, setOpening] = useState(true);

  useEffect(() => {
    const t1 = setTimeout(() => setOpening(false), 1500);
    return () => clearTimeout(t1);
  }, []);

  useEffect(() => {
    if (opening) return;
    if (revealed >= cards.length) return;
    const delay = cards.length > 5 ? 300 : 700;
    const t = setTimeout(() => setRevealed(r => r + 1), delay);
    return () => clearTimeout(t);
  }, [revealed, opening, cards.length]);

  function skip() {
    setOpening(false);
    setRevealed(cards.length);
  }

  return (
    <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden">
      {opening && (
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-40 h-56 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center text-8xl animate-bounce shadow-[0_0_100px_rgba(168,85,247,1)]">
              🎁
            </div>
            <Particles rarity="epic" />
          </div>
          <p className="text-white text-2xl font-bold mt-6 animate-pulse">Opening...</p>
        </div>
      )}

      {!opening && (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 overflow-y-auto">
          {revealed < cards.length && (
            <div className="fixed top-6 left-6 bg-black/70 rounded-lg px-3 py-1">
              <p className="text-white text-sm font-bold">Card {revealed} / {cards.length}</p>
            </div>
          )}
          <div className="flex flex-col items-center gap-6">
            {cards.map((card, idx) => {
              const cfg = RARITY_CONFIG[card.rarity as keyof typeof RARITY_CONFIG] || RARITY_CONFIG.common;
              const isRevealed = idx < revealed;
              return (
                <div key={card.id} className={isRevealed ? 'pack-card-enter' : 'opacity-0'}>
                  <div className={`relative rounded-2xl p-4 border-2 w-64 ${cfg.border} ${cfg.bg} ${cfg.glow}`}>
                    <Particles rarity={card.rarity} />
                    {card.image_url ? (
                      <img src={card.image_url.startsWith('http') ? card.image_url : `http://${window.location.hostname}:5000${card.image_url}`} alt={card.name} className="w-full aspect-square object-cover rounded-xl" />
                    ) : (
                      <div className="w-full aspect-square flex items-center justify-center text-6xl">🃏</div>
                    )}
                    <p className="text-white font-bold text-sm mt-2 text-center truncate">{card.name}</p>
                    <p className="text-white/80 text-[10px] text-center capitalize font-bold">{card.rarity}</p>
                    {card.extra_act > 0 && <p className="text-green-300 text-[10px] text-center">+{card.extra_act} ACT</p>}
                  </div>
                </div>
              );
            })}
          </div>

          {revealed >= cards.length && (
            <div className="mt-6 w-full max-w-md">
              {/* Summary */}
              <div className="bg-gray-900 border border-white/10 rounded-xl p-4 mb-4">
                <p className="text-white font-bold text-sm mb-2">📊 Summary</p>
                <div className="flex gap-3 text-xs">
                  {(() => {
                    const counts: any = {};
                    cards.forEach(c => { counts[c.rarity] = (counts[c.rarity] || 0) + 1; });
                    return Object.entries(counts).map(([rarity, count]) => (
                      <span key={rarity} className="text-white/70 capitalize">{Number(count)} {rarity}</span>
                    ));
                  })()}
                </div>
              </div>
              {rewards && rewards.length > 0 && (
                <div className="bg-gray-900 border border-yellow-500/30 rounded-xl p-4 mb-4">
                  <p className="text-yellow-400 font-bold text-sm mb-2">🎁 Extra Rewards</p>
                  {rewards.map((r, i) => (
                    <p key={i} className="text-xs text-yellow-300">• {r.type}: {r.value}</p>
                  ))}
                </div>
              )}
              <button
                onClick={onClose}
                className="px-8 py-2 bg-brand-500 text-black font-bold rounded-xl text-sm mx-auto block"
              >
                Continue
              </button>
            </div>
          )}
        </div>
      )}

      {!opening && revealed < cards.length && (
        <button
          onClick={skip}
          className="absolute top-6 right-6 px-4 py-2 bg-white/10 text-white rounded-lg font-bold text-sm"
        >
          Skip →
        </button>
      )}
    </div>
  );
}
