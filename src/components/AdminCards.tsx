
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

const EXTRA_ACCOUNTS = [
  '', 'gold_1w', 'gold_2w', 'gold_1m', 'gold_2m', 'gold_3m',
  'silver_1w', 'silver_2w', 'silver_1m', 'silver_2m', 'silver_3m'
];

const EXTRA_PROMOTES = [
  '', 'promote_2_6h', 'promote_3_6h', 'promote_5_12h', 'promote_6_12h',
  'promote_7_24h', 'promote_8_24h', 'promote_9_30h', 'promote_10_40h'
];

export function AdminCards() {
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: '',
    image_url: '',
    rarity: 'common',
    weight: 100,
    extra_act: 0,
    extra_account: '',
    extra_promote: '',
    extra_chance: 0
  });

  async function load() {
    const res = await fetch(`${API_URL}/admin/cards`, { headers: getAuthHeaders() });
    const data = await res.json();
    if (data.success) setCards(data.cards);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate() {
    if (!form.name.trim()) return toast.error('Name required');
    setLoading(true);
    const res = await fetch(`${API_URL}/admin/cards`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(form)
    });
    const data = await res.json();
    if (data.success) {
      toast.success('Card created!');
      setShowForm(false);
      setForm({ name: '', image_url: '', rarity: 'common', weight: 100, extra_act: 0, extra_account: '', extra_promote: '', extra_chance: 0 });
      load();
    } else {
      toast.error(data.message || 'Failed');
    }
    setLoading(false);
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this card?')) return;
    const res = await fetch(`${API_URL}/admin/cards/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
    const data = await res.json();
    if (data.success) { toast.success('Deleted'); load(); }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Cards</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-500">
          {showForm ? 'Cancel' : '+ New Card'}
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6 space-y-4">
          <h3 className="text-lg font-bold text-white">Create New Card</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400">Name *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1" placeholder="Card name" />
            </div>
            <div>
              <label className="text-xs text-gray-400">Rarity</label>
              <select value={form.rarity} onChange={e => setForm({...form, rarity: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1">
                {RARITIES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-gray-400">Image URL (Base64 or external)</label>
              <input value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1" placeholder="https://... or data:image/..." />
            </div>
            <div>
              <label className="text-xs text-gray-400">Weight (probability)</label>
              <input type="number" value={form.weight} onChange={e => setForm({...form, weight: parseInt(e.target.value) || 100})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1" />
            </div>
            <div>
              <label className="text-xs text-gray-400">Extra ACT</label>
              <select value={form.extra_act} onChange={e => setForm({...form, extra_act: parseInt(e.target.value)})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1">
                <option value={0}>None</option>
                <option value={5}>5 ACT</option>
                <option value={10}>10 ACT</option>
                <option value={15}>15 ACT</option>
                <option value={30}>30 ACT</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400">Extra Account</label>
              <select value={form.extra_account} onChange={e => setForm({...form, extra_account: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1">
                {EXTRA_ACCOUNTS.map(a => <option key={a} value={a}>{a || 'None'}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400">Extra Promote</label>
              <select value={form.extra_promote} onChange={e => setForm({...form, extra_promote: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1">
                {EXTRA_PROMOTES.map(p => <option key={p} value={p}>{p || 'None'}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400">Extra Chances</label>
              <select value={form.extra_chance} onChange={e => setForm({...form, extra_chance: parseInt(e.target.value)})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1">
                <option value={0}>None</option>
                <option value={1}>1 more chance</option>
                <option value={2}>2 more chance</option>
              </select>
            </div>
          </div>

          <button onClick={handleCreate} disabled={loading} className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-500 disabled:opacity-50">
            {loading ? 'Creating...' : 'Create Card'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map(card => (
          <div key={card.id} className="bg-gray-900 border border-gray-800 rounded-xl p-3 relative">
            <div className={`aspect-square rounded-lg mb-2 flex items-center justify-center text-4xl overflow-hidden ${
              card.rarity === 'galactic' ? 'bg-gradient-to-br from-yellow-600 to-black' :
              card.rarity === 'epic' ? 'bg-gradient-to-br from-green-600 to-green-900' :
              card.rarity === 'rare' ? 'bg-gradient-to-br from-purple-600 to-purple-900' :
              'bg-gray-800'
            }`}>
              {card.image_url ? <img src={card.image_url} className="w-full h-full object-cover" /> : '🃏'}
            </div>
            <p className="font-bold text-white text-sm truncate">{card.name}</p>
            <p className="text-xs text-gray-400 capitalize">{card.rarity} · w:{card.weight}</p>
            {card.extra_act > 0 && <p className="text-[10px] text-green-400">+{card.extra_act} ACT</p>}
            {card.extra_account && <p className="text-[10px] text-yellow-400">{card.extra_account}</p>}
            {card.extra_promote && <p className="text-[10px] text-blue-400">{card.extra_promote}</p>}
            {card.extra_chance > 0 && <p className="text-[10px] text-pink-400">+{card.extra_chance} chance</p>}
            <button onClick={() => handleDelete(card.id)} className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 text-xs">✕</button>
          </div>
        ))}
        {cards.length === 0 && <p className="text-gray-500 col-span-full text-center py-10">No cards yet. Create your first one!</p>}
      </div>
    </div>
  );
}
