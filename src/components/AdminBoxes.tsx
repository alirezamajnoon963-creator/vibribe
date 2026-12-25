
import { useState, useEffect } from 'react';
import { toast } from './Toast';

const API_URL = `http://${window.location.hostname}:5000/api`;

function getAuthHeaders(): Record<string, string> {
  const raw = localStorage.getItem('vb_auth');
  if (!raw) return { 'Content-Type': 'application/json' };
  const { token } = JSON.parse(raw);
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` };
}

const RARITIES = ['common', 'rare', 'epic', 'galactic'];

export function AdminBoxes({ onClose, onCreated }: { onClose?: () => void, onCreated?: () => void }) {
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    rarity: 'common',
    weight: 100,
    cardIds: [] as number[],
  });

  async function loadCards() {
    const res = await fetch(`${API_URL}/admin/cards`, { headers: getAuthHeaders() });
    const data = await res.json();
    if (data.success) setCards(data.cards);
  }

  useEffect(() => { loadCards(); }, []);

  async function handleCreate() {
    if (!form.name.trim()) return toast.error('Name required');
    if (form.cardIds.length === 0) return toast.error('Select at least one card');
    setLoading(true);
    const res = await fetch(`${API_URL}/admin/boxes`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      toast.success('Box created! 📦');
      setForm({ name: '', rarity: 'common', weight: 100, cardIds: [] });
      if (onCreated) onCreated();
      if (onClose) onClose();
    } else {
      toast.error(data.message || 'Failed');
    }
    setLoading(false);
  }

  return (
    <div className="bg-gray-900 rounded-xl p-6 w-full max-w-md space-y-3 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-white">New Box</h3>
        {onClose && <button onClick={onClose} className="text-gray-400 text-xl">✕</button>}
      </div>

      <div>
        <label className="text-xs text-gray-400">Box Name *</label>
        <input
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          placeholder="Box name"
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1"
        />
      </div>

      <div>
        <label className="text-xs text-gray-400">Box Rarity (visual effect)</label>
        <select
          value={form.rarity}
          onChange={e => setForm({ ...form, rarity: e.target.value })}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1"
        >
          {RARITIES.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      <div>
        <label className="text-xs text-gray-400">Weight (chance in pack)</label>
        <input
          type="number"
          value={form.weight}
          onChange={e => setForm({ ...form, weight: parseInt(e.target.value) || 100 })}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1"
        />
      </div>

      <div>
        <label className="text-xs text-gray-400">Cards inside box ({form.cardIds.length} selected)</label>
        <div className="max-h-48 overflow-y-auto grid grid-cols-2 gap-2 mt-1">
          {cards.map(card => (
            <button
              key={card.id}
              onClick={() => {
                const exists = form.cardIds.includes(card.id);
                setForm({
                  ...form,
                  cardIds: exists ? form.cardIds.filter(id => id !== card.id) : [...form.cardIds, card.id]
                });
              }}
              className={`p-2 rounded-lg border text-xs text-left ${
                form.cardIds.includes(card.id)
                  ? 'border-yellow-500 bg-yellow-600/30 text-white'
                  : 'border-gray-700 bg-gray-800 text-gray-300'
              }`}
            >
              <p className="font-bold truncate">{card.name}</p>
              <p className="text-[10px] text-gray-400 capitalize">{card.rarity}</p>
            </button>
          ))}
          {cards.length === 0 && <p className="text-gray-500 text-xs col-span-2">No cards yet. Create cards first!</p>}
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        {onClose && (
          <button onClick={onClose} className="flex-1 py-2 bg-gray-700 text-white rounded-lg">Cancel</button>
        )}
        <button
          onClick={handleCreate}
          disabled={loading}
          className="flex-1 py-2 bg-yellow-600 text-white rounded-lg font-bold disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create Box'}
        </button>
      </div>
    </div>
  );
}
