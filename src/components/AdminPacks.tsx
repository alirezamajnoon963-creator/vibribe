
import { useState, useEffect } from 'react';
import { toast } from './Toast';
import { AdminBoxes } from './AdminBoxes';
import { ImageUploader } from './ImageUploader';
import { AdminCards } from './AdminCards';

const API_URL = `http://${window.location.hostname}:5000/api`;

function getAuthHeaders(): Record<string, string> {
  const raw = localStorage.getItem('vb_auth');
  if (!raw) return { 'Content-Type': 'application/json' };
  const { token } = JSON.parse(raw);
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` };
}

const EXPIRY_OPTIONS = [
  { label: '3 days', days: 3 },
  { label: '5 days', days: 5 },
  { label: '7 days', days: 7 },
  { label: '10 days', days: 10 },
  { label: '14 days', days: 14 },
  { label: '20 days', days: 20 },
  { label: '21 days', days: 21 },
  { label: '30 days', days: 30 },
  { label: '40 days', days: 40 },
];

export function AdminPacks() {
  const [packs, setPacks] = useState<any[]>([]);
  const [cards, setCards] = useState<any[]>([]);
  const [boxes, setBoxes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [showPackForm, setShowPackForm] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [showBoxModal, setShowBoxModal] = useState(false);

  const [packForm, setPackForm] = useState({
    name: '',
    description: '',
    poster_url: '',
    price_1: 5,
    price_10: 45,
    expires_days: 7,
    size: 50,
    cardIds: [] as number[],
    boxIds: [] as number[],
  });

  // برای ساخت کارت
  const [cardForm, setCardForm] = useState({
    name: '',
    image_url: '',
    rarity: 'common',
    weight: 100,
    extra_act: 0,
    extra_account: '',
    extra_promote: '',
    extra_chance: 0,
  });

  // برای ساخت باکس
  const [boxForm, setBoxForm] = useState({
    name: '',
    rarity: 'common',
    cardIds: [] as number[],
  });

  async function load() {
    const [packsRes, cardsRes, boxesRes] = await Promise.all([
      fetch(`${API_URL}/admin/packs`, { headers: getAuthHeaders() }).then(r => r.json()),
      fetch(`${API_URL}/admin/cards`, { headers: getAuthHeaders() }).then(r => r.json()),
      fetch(`${API_URL}/admin/boxes`, { headers: getAuthHeaders() }).then(r => r.json()),
    ]);
    if (packsRes.success) setPacks(packsRes.packs);
    if (cardsRes.success) setCards(cardsRes.cards);
    if (boxesRes.success) setBoxes(boxesRes.boxes);
  }

  useEffect(() => { load(); }, []);

  async function handleCreatePack() {
    if (!packForm.name.trim()) return toast.error('Name required');
    if (packForm.cardIds.length === 0 && packForm.boxIds.length === 0) {
      return toast.error('Add at least one card or box');
    }
    setLoading(true);
    const res = await fetch(`${API_URL}/admin/packs`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        name: packForm.name,
        description: packForm.description,
        poster_url: packForm.poster_url,
        price_1: packForm.price_1,
        price_10: packForm.price_10,
        expires_days: packForm.expires_days,
        size: packForm.size,
        cardIds: packForm.cardIds,
        boxIds: packForm.boxIds,
      }),
    });
    const data = await res.json();
    if (data.success) {
      toast.success('Pack created!');
      setShowPackForm(false);
      setPackForm({ name: '', description: '', poster_url: '', price_1: 5, price_10: 45, expires_days: 7, size: 50, cardIds: [], boxIds: [] });
      load();
    } else {
      toast.error(data.message || 'Failed');
    }
    setLoading(false);
  }

  async function handleCreateCard() {
    if (!cardForm.name.trim()) return toast.error('Name required');
    setLoading(true);
    const res = await fetch(`${API_URL}/admin/cards`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(cardForm),
    });
    const data = await res.json();
    if (data.success) {
      toast.success('Card created!');
      setCardForm({ name: '', image_url: '', rarity: 'common', weight: 100, extra_act: 0, extra_account: '', extra_promote: '', extra_chance: 0 });
      setShowCardModal(false);
      load();
    } else {
      toast.error(data.message || 'Failed');
    }
    setLoading(false);
  }

  async function handleCreateBox() {
    if (!boxForm.name.trim()) return toast.error('Name required');
    if (boxForm.cardIds.length === 0) return toast.error('Add at least one card');
    setLoading(true);
    const res = await fetch(`${API_URL}/admin/boxes`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(boxForm),
    });
    const data = await res.json();
    if (data.success) {
      toast.success('Box created!');
      setBoxForm({ name: '', rarity: 'common', cardIds: [] });
      setShowBoxModal(false);
      load();
    } else {
      toast.error(data.message || 'Failed');
    }
    setLoading(false);
  }

  async function handleDeletePack(id: number) {
    if (!confirm('Delete this pack?')) return;
    const res = await fetch(`${API_URL}/admin/packs/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
    const data = await res.json();
    if (data.success) { toast.success('Deleted'); load(); }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Packs</h2>
        <button onClick={() => setShowPackForm(!showPackForm)} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-500">
          {showPackForm ? 'Cancel' : '+ New Pack'}
        </button>
      </div>

      {/* Pack Form */}
      {showPackForm && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6 space-y-4">
          <h3 className="text-lg font-bold text-white">Create New Pack</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400">Name *</label>
              <input value={packForm.name} onChange={e => setPackForm({...packForm, name: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1" />
            </div>
            <div>
              <label className="text-xs text-gray-400">Description (max 2 lines)</label>
              <input value={packForm.description} onChange={e => setPackForm({...packForm, description: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1" maxLength={200} />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-gray-400">Poster URL</label>
              <ImageUploader value={packForm.poster_url} onChange={(url) => setPackForm({...packForm, poster_url: url})} label="Upload Poster" />
            </div>
            <div>
              <label className="text-xs text-gray-400">Price ×1 (ACT)</label>
              <input type="number" value={packForm.price_1} onChange={e => setPackForm({...packForm, price_1: parseInt(e.target.value) || 5})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1" />
            </div>
            <div>
              <label className="text-xs text-gray-400">Price ×10 (ACT)</label>
              <input type="number" value={packForm.price_10} onChange={e => setPackForm({...packForm, price_10: parseInt(e.target.value) || 45})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1" />
            </div>
            <div>
              <label className="text-xs text-gray-400">Pack Size (number of cards)</label>
              <select value={packForm.size} onChange={e => setPackForm({...packForm, size: parseInt(e.target.value)})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1">
                <option value={50}>50 Cards</option>
                <option value={100}>100 Cards</option>
                <option value={150}>150 Cards</option>
                <option value={200}>200 Cards</option>
                <option value={250}>250 Cards</option>
                <option value={300}>300 Cards</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400">Expires in</label>
              <select value={packForm.expires_days} onChange={e => setPackForm({...packForm, expires_days: parseInt(e.target.value)})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white mt-1">
                {EXPIRY_OPTIONS.map(o => <option key={o.days} value={o.days}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {/* Add Card / Add Box buttons */}
          <div className="flex gap-3">
            <button onClick={() => setShowCardModal(true)} className="px-4 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-500">
              + Add Card
            </button>
            <button onClick={() => setShowBoxModal(true)} className="px-4 py-2 bg-yellow-600 text-white rounded-lg font-bold hover:bg-yellow-500">
              + Add Box
            </button>
          </div>

          {/* Selected cards/boxes preview */}
          <div className="text-xs text-gray-400">
            Selected: {packForm.cardIds.length} cards, {packForm.boxIds.length} boxes
          </div>

          {/* Card picker */}
          <div className="border border-gray-800 rounded-lg p-3 max-h-48 overflow-y-auto">
            <p className="text-xs text-gray-400 mb-2">Available Cards (click to toggle)</p>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
              {cards.map(card => (
                <button
                  key={card.id}
                  onClick={() => {
                    const exists = packForm.cardIds.includes(card.id);
                    setPackForm({ ...packForm, cardIds: exists ? packForm.cardIds.filter(id => id !== card.id) : [...packForm.cardIds, card.id] });
                  }}
                  className={`p-2 rounded-lg border text-xs ${packForm.cardIds.includes(card.id) ? 'border-blue-500 bg-blue-600/30' : 'border-gray-700 bg-gray-800'}`}
                >
                  {card.name}
                </button>
              ))}
            </div>
          </div>

          {/* Box picker */}
          <div className="border border-gray-800 rounded-lg p-3 max-h-32 overflow-y-auto">
            <p className="text-xs text-gray-400 mb-2">Available Boxes (click to toggle)</p>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
              {boxes.map(box => (
                <button
                  key={box.id}
                  onClick={() => {
                    const exists = packForm.boxIds.includes(box.id);
                    setPackForm({ ...packForm, boxIds: exists ? packForm.boxIds.filter(id => id !== box.id) : [...packForm.boxIds, box.id] });
                  }}
                  className={`p-2 rounded-lg border text-xs ${packForm.boxIds.includes(box.id) ? 'border-yellow-500 bg-yellow-600/30' : 'border-gray-700 bg-gray-800'}`}
                >
                  {box.name}
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleCreatePack} disabled={loading} className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-500 disabled:opacity-50">
            {loading ? 'Creating...' : 'Create Pack'}
          </button>
        </div>
      )}

      {/* Packs list */}
      <div className="space-y-3">
        {packs.map(pack => (
          <div key={pack.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex justify-between items-center">
            <div>
              <p className="font-bold text-white">{pack.name}</p>
              <p className="text-xs text-gray-400">{pack.description}</p>
              <p className="text-xs text-gray-500 mt-1">Price: {pack.price_1} ACT (×1) / {pack.price_10} ACT (×10)</p>
            </div>
            <button onClick={() => handleDeletePack(pack.id)} className="text-red-500 hover:text-red-400">🗑</button>
          </div>
        ))}
        {packs.length === 0 && <p className="text-gray-500 text-center py-10">No packs yet. Create your first one!</p>}
      </div>

      {/* Card modal */}
      {showCardModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setShowCardModal(false)}>
          <div className="bg-gray-900 rounded-xl p-6 w-full max-w-md space-y-3 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-white">New Card</h3>
            <input value={cardForm.name} onChange={e => setCardForm({...cardForm, name: e.target.value})} placeholder="Name" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white" />
            <ImageUploader value={cardForm.image_url} onChange={(url) => setCardForm({...cardForm, image_url: url})} label="Upload Card Image" />
            <select value={cardForm.rarity} onChange={e => setCardForm({...cardForm, rarity: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white">
              <option value="common">Common</option>
              <option value="rare">Rare</option>
              <option value="epic">Epic</option>
              <option value="galactic">Galactic</option>
            </select>
            <input type="number" value={cardForm.weight} onChange={e => setCardForm({...cardForm, weight: parseInt(e.target.value) || 100})} placeholder="Weight" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white" />
            <div>
              <label className="text-xs text-gray-400">Extra ACT</label>
              <select value={cardForm.extra_act} onChange={e => setCardForm({...cardForm, extra_act: parseInt(e.target.value)})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white">
                <option value={0}>None</option>
                <option value={5}>5 ACT</option>
                <option value={10}>10 ACT</option>
                <option value={15}>15 ACT</option>
                <option value={30}>30 ACT</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400">Extra Account</label>
              <select value={cardForm.extra_account} onChange={e => setCardForm({...cardForm, extra_account: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white">
                <option value="">None</option>
                <option value="gold_1w">Gold 1 week</option>
                <option value="gold_2w">Gold 2 weeks</option>
                <option value="gold_1m">Gold 1 month</option>
                <option value="gold_2m">Gold 2 months</option>
                <option value="gold_3m">Gold 3 months</option>
                <option value="silver_1w">Silver 1 week</option>
                <option value="silver_2w">Silver 2 weeks</option>
                <option value="silver_1m">Silver 1 month</option>
                <option value="silver_2m">Silver 2 months</option>
                <option value="silver_3m">Silver 3 months</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400">Extra Promote</label>
              <select value={cardForm.extra_promote} onChange={e => setCardForm({...cardForm, extra_promote: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white">
                <option value="">None</option>
                <option value="promote_2_6h">+2% for 6h</option>
                <option value="promote_3_6h">+3% for 6h</option>
                <option value="promote_5_12h">+5% for 12h</option>
                <option value="promote_6_12h">+6% for 12h</option>
                <option value="promote_7_24h">+7% for 24h</option>
                <option value="promote_8_24h">+8% for 24h</option>
                <option value="promote_9_30h">+9% for 30h</option>
                <option value="promote_10_40h">+10% for 40h</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400">Extra Chance</label>
              <select value={cardForm.extra_chance} onChange={e => setCardForm({...cardForm, extra_chance: parseInt(e.target.value)})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white">
                <option value={0}>None</option>
                <option value={1}>1 more chance</option>
                <option value={2}>2 more chance</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowCardModal(false)} className="flex-1 py-2 bg-gray-700 text-white rounded-lg">Cancel</button>
              <button onClick={handleCreateCard} disabled={loading} className="flex-1 py-2 bg-purple-600 text-white rounded-lg font-bold">Create</button>
            </div>
          </div>
        </div>
      )}

      {/* Box modal */}
      
      {/* Box Modal */}
      {showBoxModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setShowBoxModal(false)}>
          <AdminBoxes onClose={() => setShowBoxModal(false)} onCreated={load} />
        </div>
      )}

    </div>
  );
}
