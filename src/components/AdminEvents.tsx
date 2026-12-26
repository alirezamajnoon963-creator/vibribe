import { useState, useEffect } from 'react';
import { toast } from './Toast';

const API = `http://${window.location.hostname}:5000/api`;
function authHeaders(): Record<string, string> {
  const raw = localStorage.getItem('vb_auth');
  if (!raw) return { 'Content-Type': 'application/json' };
  try {
    const { token } = JSON.parse(raw);
    return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` };
  } catch { return { 'Content-Type': 'application/json' }; }
}

const MONTHS = ['ژانویه','فوریه','مارس','آوریل','مه','ژوئن','ژوئیه','اوت','سپتامبر','اکتبر','نوامبر','دسامبر'];
const WEEKDAYS = ['د','س','چ','پ','ج','ش','ی']; // یکشنبه تا شنبه

function getMonthDays(year: number, month: number) {
  // month: 1..12
  const first = new Date(year, month - 1, 1);
  const last = new Date(year, month, 0);
  const days: (number | null)[] = [];
  const startDow = first.getDay(); // 0=Sunday
  for (let i = 0; i < startDow; i++) days.push(null);
  for (let d = 1; d <= last.getDate(); d++) days.push(d);
  return days;
}

export function AdminEvents() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [year, setYear] = useState(2027);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('');
  const [description, setDescription] = useState('');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');

  const [actMultiplier, setActMultiplier] = useState<number | null>(null);
  const [loginGift, setLoginGift] = useState<string>('');
  const [loginGiftValue, setLoginGiftValue] = useState<number>(0);
  const [freeChances, setFreeChances] = useState<number>(0);
  const [dailyCapBonus, setDailyCapBonus] = useState<boolean>(false);
  const [notifyBefore, setNotifyBefore] = useState<boolean>(true);
  const [durationDays, setDurationDays] = useState<number>(1);
  const [afterMessage, setAfterMessage] = useState<string>('');

  async function load() {
    const [tRes, eRes] = await Promise.all([
      fetch(`${API}/events/templates`).then(r => r.json()),
      fetch(`${API}/events`).then(r => r.json()),
    ]);
    if (tRes.success) setTemplates(tRes.templates);
    if (eRes.success) setEvents(eRes.events);
  }

  useEffect(() => { load(); }, []);

  function openNew(month: number, day: number, template?: any) {
    const mm = String(month).padStart(2,'0');
    const dd = String(day).padStart(2,'0');
    setTitle(template?.name || '');
    setEmoji(template?.emoji || '');
    setDescription('');
    setStartAt(`${year}-${mm}-${dd}T00:00`);
    setEndAt(`${year}-${mm}-${dd}T23:59`);
    setActMultiplier(null);
    setLoginGift('');
    setLoginGiftValue(0);
    setFreeChances(0);
    setDailyCapBonus(false);
    setNotifyBefore(true);
    setDurationDays(1);
    setAfterMessage('');
    setShowForm(true);
  }

  async function saveEvent() {
    if (!title || !startAt || !endAt) return toast.error('Fill required fields');
    const effects: any[] = [];
    if (actMultiplier) effects.push({ type: 'act_multiplier', value: { multiplier: actMultiplier } });
    if (loginGift === 'act' && loginGiftValue > 0) effects.push({ type: 'login_gift', value: { type: 'act', amount: loginGiftValue } });
    if (loginGift === 'card') effects.push({ type: 'login_gift', value: { type: 'free_card' } });
    if (freeChances > 0) effects.push({ type: 'free_chances', value: { count: freeChances } });
    if (dailyCapBonus) effects.push({ type: 'daily_cap_bonus', value: { bonus: 10 } });
    if (notifyBefore) effects.push({ type: 'notify_before', value: { hours: 24 } });

    try {
      const res = await fetch(`${API}/events`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ title, emoji, description, start_at: startAt, end_at: endAt, effects, duration_days: durationDays, after_message: afterMessage })
      });
      const data = await res.json();
      if (data.success) { toast.success('Event created!'); setShowForm(false); load(); }
      else toast.error(data.message || 'Failed');
    } catch { toast.error('Network error'); }
  }

  // پیدا کردن رویدادهای یه روز خاص
  function eventsOn(month: number, day: number) {
    return events.filter(ev => {
      const d = new Date(ev.start_at);
      return d.getFullYear() === year && d.getMonth() + 1 === month && d.getDate() === day;
    });
  }
  function templateOn(month: number, day: number) {
    return templates.find(t => t.month === month && t.day === day);
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white">📅 Events Calendar {year}</h2>
        <div className="flex gap-2">
          <button onClick={() => setYear(y => y - 1)} className="px-3 py-1 rounded bg-gray-800 text-white">←</button>
          <button onClick={() => setYear(y => y + 1)} className="px-3 py-1 rounded bg-gray-800 text-white">→</button>
        </div>
      </div>

      {/* Calendars grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 12 }, (_, i) => i + 1).map(month => {
          const days = getMonthDays(year, month);
          return (
            <div key={month} className="rounded-2xl bg-gray-900 border border-gray-800 p-4">
              <h3 className="text-center font-bold text-white mb-3">{MONTHS[month - 1]}</h3>
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-gray-500 mb-1">
                {WEEKDAYS.map(w => <div key={w}>{w}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {days.map((d, idx) => {
                  if (d === null) return <div key={idx} />;
                  const tpl = templateOn(month, d);
                  const evs = eventsOn(month, d);
                  const isGreen = !!tpl;
                  const isEvent = evs.length > 0;
                  return (
                    <button
                      key={idx}
                      onClick={() => openNew(month, d, tpl)}
                      className={`aspect-square rounded flex items-center justify-center text-xs font-bold transition
                        ${isEvent ? 'bg-blue-600 text-white' :
                          isGreen ? 'bg-emerald-600 text-white' :
                          'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
              {/* مناسبت‌های این ماه */}
              <div className="mt-3 space-y-1">
                {templates.filter(t => t.month === month).map(t => (
                  <p key={t.id} className="text-[11px] text-emerald-400">{t.emoji} {t.day} {t.name}</p>
                ))}
                {events.filter(ev => new Date(ev.start_at).getMonth() + 1 === month && new Date(ev.start_at).getFullYear() === year).map(ev => (
                  <p key={ev.id} className="text-[11px] text-blue-400">{ev.emoji} {new Date(ev.start_at).getDate()} {ev.title}</p>
                ))}
                {templates.filter(t => t.month === month).length === 0 &&
                 events.filter(ev => new Date(ev.start_at).getMonth() + 1 === month && new Date(ev.start_at).getFullYear() === year).length === 0 && (
                  <p className="text-[11px] text-gray-600">بدون رویداد قطعی</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white mb-4">New Event</h3>
            <div className="space-y-3">
              <div className="flex gap-2">
                <input value={emoji} onChange={e => setEmoji(e.target.value)} placeholder="🎄" className="w-16 px-2 py-2 rounded-lg bg-gray-800 text-white text-center" />
                <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Event title" className="flex-1 px-3 py-2 rounded-lg bg-gray-800 text-white" />
              </div>
              <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" className="w-full px-3 py-2 rounded-lg bg-gray-800 text-white" />
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-xs text-gray-400">Start</label>
                  <input type="datetime-local" value={startAt} onChange={e => setStartAt(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-gray-800 text-white" />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-400">End</label>
                  <input type="datetime-local" value={endAt} onChange={e => setEndAt(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-gray-800 text-white" />
                </div>
              </div>
            </div>

            <hr className="my-4 border-gray-700" />
            <h4 className="text-sm font-bold text-white mb-2">Effects</h4>

            <div className="mb-3">
              <label className="text-xs text-gray-400">ACT Multiplier</label>
              <div className="flex gap-2 mt-1">
                {[1.5, 1.75, 2].map(m => (
                  <button key={m} onClick={() => setActMultiplier(actMultiplier === m ? null : m)}
                    className={`px-3 py-1 rounded-lg text-sm ${actMultiplier === m ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300'}`}>
                    ×{m}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-3">
              <label className="text-xs text-gray-400">Login Gift</label>
              <select value={loginGift} onChange={e => setLoginGift(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg bg-gray-800 text-white">
                <option value="">None</option>
                <option value="act">ACT to everyone</option>
                <option value="card">Free profile card</option>
              </select>
              {loginGift === 'act' && (
                <select value={loginGiftValue} onChange={e => setLoginGiftValue(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg bg-gray-800 text-white">
                  <option value={0}>Select amount</option>
                  {[0.1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => <option key={v} value={v}>{v} ACT</option>)}
                </select>
              )}
            </div>

            <div className="mb-3">
              <label className="text-xs text-gray-400">Free chances for active packs</label>
              <div className="flex gap-2 mt-1">
                {[0, 1, 2, 3, 5].map(c => (
                  <button key={c} onClick={() => setFreeChances(c)}
                    className={`px-3 py-1 rounded-lg text-sm ${freeChances === c ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300'}`}>
                    {c === 0 ? 'None' : c}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-300 mb-2">
              <input type="checkbox" checked={dailyCapBonus} onChange={e => setDailyCapBonus(e.target.checked)} />
              +10 Daily ACT cap
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-300 mb-4">
              <input type="checkbox" checked={notifyBefore} onChange={e => setNotifyBefore(e.target.checked)} />
              Notify 24h before
            </label>

            {/* مدت رویداد */}
            <div className="mb-3">
              <label className="text-xs text-gray-400">Duration</label>
              <div className="flex flex-wrap gap-1 mt-1">
                {[1, 2, 3, 4, 5, 7, 10, 14].map(d => (
                  <button key={d} onClick={() => setDurationDays(d)}
                    className={`px-2 py-1 rounded text-xs ${durationDays === d ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300'}`}>
                    {d}Day
                  </button>
                ))}
              </div>
            </div>

            {/* متن یادآوری بعد از رویداد */}
            <div className="mb-3">
              <label className="text-xs text-gray-400">After-event message (for banner)</label>
              <textarea value={afterMessage} onChange={e => setAfterMessage(e.target.value)}
                placeholder="مثلاً: کریسمس گذشت، امیدوارم اوقات خوبی داشته باشید 🎄"
                className="w-full mt-1 px-3 py-2 rounded-lg bg-gray-800 text-white text-sm" rows={2} />
            </div>

            {/* مدت رویداد */}
            <div className="mb-3">
              <label className="text-xs text-gray-400">Duration</label>
              <div className="flex flex-wrap gap-1 mt-1">
                {[1, 2, 3, 4, 5, 7, 10, 14].map(d => (
                  <button key={d} onClick={() => setDurationDays(d)}
                    className={`px-2 py-1 rounded text-xs ${durationDays === d ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300'}`}>
                    {d}Day
                  </button>
                ))}
              </div>
            </div>

            {/* متن یادآوری بعد از رویداد */}
            <div className="mb-3">
              <label className="text-xs text-gray-400">After-event message (for banner)</label>
              <textarea value={afterMessage} onChange={e => setAfterMessage(e.target.value)}
                placeholder="مثلاً: کریسمس گذشت، امیدوارم اوقات خوبی داشته باشید 🎄"
                className="w-full mt-1 px-3 py-2 rounded-lg bg-gray-800 text-white text-sm" rows={2} />
            </div>

            <div className="flex gap-2">
              <button onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-lg bg-gray-800 text-white">Cancel</button>
              <button onClick={saveEvent} className="flex-1 py-2 rounded-lg bg-blue-600 text-white font-bold">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
