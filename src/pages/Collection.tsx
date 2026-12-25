
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toggleCardFavorite } from '../lib/api';

const API_URL = `http://${window.location.hostname}:5000/api`;

function getAuthHeaders(): Record<string, string> {
  const raw = localStorage.getItem('vb_auth');
  if (!raw) return { 'Content-Type': 'application/json' };
  const { token } = JSON.parse(raw);
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` };
}

const RARITY_COLORS = {
  common: 'bg-gray-800',
  rare: 'bg-gradient-to-br from-purple-600 to-purple-900',
  epic: 'bg-gradient-to-br from-green-600 to-green-900',
  galactic: 'bg-gradient-to-br from-yellow-600 to-black',
};

const RARITY_BORDER = {
  common: 'border-gray-600',
  rare: 'border-purple-500',
  epic: 'border-green-500',
  galactic: 'border-yellow-500',
};

export function Collection() {
  const nav = useNavigate();
  const [cards, setCards] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ total: 0, common: 0, rare: 0, epic: 0, galactic: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [filterRarity, setFilterRarity] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showFavorites, setShowFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'rarity' | 'name'>('date');

  async function handleFavorite(cardId: number, e: React.MouseEvent) {
    e.stopPropagation();
    const res = await toggleCardFavorite(cardId);
    if (res.success) {
      setCards(prev => prev.map(c => c.id === cardId ? { ...c, is_favorite: res.is_favorite } : c));
      load();
    }
  }

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/user/cards`, { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        setCards(data.cards);
        setStats(data.stats);
      }
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  if (loading) return <div className="p-8 text-center text-ink-tertiary">Loading...</div>;

  const filteredCards = cards.filter(c => {
    if (filterRarity !== 'all' && c.rarity !== filterRarity) return false;
    if (showFavorites && !c.is_favorite) return false;
    if (searchQuery && !c.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'rarity') {
      const order = { galactic: 0, epic: 1, rare: 2, common: 3 };
      return (order[a.rarity as keyof typeof order] || 3) - (order[b.rarity as keyof typeof order] || 3);
    }
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    return new Date(b.obtained_at).getTime() - new Date(a.obtained_at).getTime();
  });

  return (
    <div className="px-4 py-6 max-w-lg mx-auto pb-24 min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => nav(-1)} className="text-xl">←</button>
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
          My Collection
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-2 mb-6">
        <div className="card p-3 text-center">
          <p className="text-2xl font-bold text-white">{stats.total}</p>
          <p className="text-[10px] text-ink-tertiary">Total</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-2xl font-bold text-gray-400">{stats.common}</p>
          <p className="text-[10px] text-ink-tertiary">Common</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-2xl font-bold text-purple-400">{stats.rare}</p>
          <p className="text-[10px] text-ink-tertiary">Rare</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-2xl font-bold text-green-400">{stats.epic}</p>
          <p className="text-[10px] text-ink-tertiary">Epic</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-2xl font-bold text-yellow-400">{stats.galactic}</p>
          <p className="text-[10px] text-ink-tertiary">Galactic</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="mb-4 space-y-2">
        <input
          type="text"
          placeholder="Search cards..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full input-base text-sm"
        />
        <div className="flex gap-2 overflow-x-auto pb-1 items-center">
          {['all', 'common', 'rare', 'epic', 'galactic'].map(r => (
            <button
              key={r}
              onClick={() => setFilterRarity(r)}
              className={`px-3 py-1 rounded-full text-xs capitalize whitespace-nowrap ${
                filterRarity === r ? 'bg-brand-500 text-black font-bold' : 'bg-surface-raised text-ink-tertiary'
              }`}
            >
              {r}
            </button>
          ))}
          <button
            onClick={() => setShowFavorites(!showFavorites)}
            className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${
              showFavorites ? 'bg-yellow-500 text-black font-bold' : 'bg-surface-raised text-ink-tertiary'
            }`}
          >
            ⭐ Favorites
          </button>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="px-3 py-1 rounded-full text-xs bg-surface-raised text-ink-tertiary border border-white/10"
          >
            <option value="date">Newest</option>
            <option value="rarity">Rarity</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {/* Cards Grid */}
      {cards.length === 0 ? (
        <div className="text-center text-ink-tertiary mt-20">
          <p className="text-5xl mb-4">🃏</p>
          <p className="text-sm">No cards yet. Open packs to collect cards!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filteredCards.map(card => (
            <div
              key={card.id}
              onClick={() => setSelectedCard(card)}
              className={`rounded-xl p-3 cursor-pointer border-2 ${RARITY_BORDER[card.rarity as keyof typeof RARITY_BORDER]} ${RARITY_COLORS[card.rarity as keyof typeof RARITY_COLORS]} transition hover:scale-105`}
            >
              {card.image_url ? (
                <img src={card.image_url.startsWith('http') ? card.image_url : `http://${window.location.hostname}:5000${card.image_url}`} alt={card.name} className="w-full aspect-square object-cover rounded-lg" />
              ) : (
                <div className="w-full aspect-square flex items-center justify-center text-5xl">🃏</div>
              )}
              <p className="text-white font-bold text-sm mt-2 truncate">{card.name}</p>
              <p className="text-white/70 text-[10px] capitalize">{card.rarity}</p>
              <button
                onClick={(e) => handleFavorite(card.id, e)}
                className="absolute top-2 right-2 text-lg"
              >
                {card.is_favorite ? '⭐' : '☆'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Card Detail Modal */}
      {selectedCard && (
        <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4" onClick={() => setSelectedCard(null)}>
          <div className={`rounded-2xl p-6 w-full max-w-sm border-2 ${RARITY_BORDER[selectedCard.rarity as keyof typeof RARITY_BORDER]} ${RARITY_COLORS[selectedCard.rarity as keyof typeof RARITY_COLORS]}`} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold text-white">{selectedCard.name}</h2>
              <button onClick={() => setSelectedCard(null)} className="text-white text-2xl">✕</button>
            </div>
            {selectedCard.image_url && (
              <img src={selectedCard.image_url.startsWith('http') ? selectedCard.image_url : `http://${window.location.hostname}:5000${selectedCard.image_url}`} alt={selectedCard.name} className="w-full aspect-square object-cover rounded-xl mb-4" />
            )}
            <div className="space-y-2 text-sm">
              <p className="text-white/80"><span className="text-white/50">Rarity:</span> <span className="capitalize font-bold">{selectedCard.rarity}</span></p>
              {selectedCard.extra_act > 0 && <p className="text-green-300">💰 +{selectedCard.extra_act} ACT</p>}
              {selectedCard.extra_account && <p className="text-yellow-300">👑 {selectedCard.extra_account}</p>}
              {selectedCard.extra_promote && <p className="text-blue-300">📢 {selectedCard.extra_promote}</p>}
              {selectedCard.extra_chance > 0 && <p className="text-pink-300">🎲 +{selectedCard.extra_chance} chance</p>}
              {!selectedCard.extra_act && !selectedCard.extra_account && !selectedCard.extra_promote && !selectedCard.extra_chance && (
                <p className="text-white/50 text-xs">No extra rewards</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
