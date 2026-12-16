import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { getAllUsers, adminUpdateUser, sendGlobalAirdrop, sendBroadcast, EVENTS_CALENDAR } from '../lib/api';
import { toast } from '../components/Toast';
import { Avatar } from '../components/Avatar';
import { AdminCards } from '../components/AdminCards';
import { AdminPacks } from '../components/AdminPacks';

export function AdminSite() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'challenges' | 'reports' | 'calendar' | 'cards' | 'boxes' | 'packs'>('dashboard');
  const [users, setUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [airdropAmount, setAirdropAmount] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadData() {
    const u = await getAllUsers();
    setUsers(u);
  }

  useEffect(() => { loadData(); }, []);

  if (!user || (user.username !== 'first' && user.username !== 'Alex2001' && user.tier !== 'gold')) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
        <div className="text-center">
          <h1 className="text-4xl text-red-500 font-bold mb-4">403 - Access Denied</h1>
          <p className="mb-6">You do not have permission to view this admin site.</p>
          <button onClick={() => nav('/')} className="bg-blue-600 px-6 py-2 rounded-lg">Return to App</button>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  async function handleUpdateUser(userId: number, field: string, value: any) {
    await adminUpdateUser(userId, { [field]: value });
    loadData();
    toast.success('User updated');
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-300 flex flex-col md:flex-row font-sans">
      <aside className="w-full md:w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-2xl font-bold text-white tracking-wider">VIBRIBE <span className="text-red-500">Admin</span></h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'dashboard', icon: '📊', label: 'Dashboard' },
            { id: 'users', icon: '👥', label: 'Users Management' },
            { id: 'challenges', icon: '🎮', label: 'Challenges' },
            { id: 'reports', icon: '🚨', label: 'Reports' },
            { id: 'calendar', icon: '📅', label: 'Events Calendar' },
            { id: 'packs', icon: '🎁', label: 'Packs' },
          ].map(tab => (
            <button 
              key={tab.id} 
              onClick={() => setActiveTab(tab.id as any)} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === tab.id ? 'bg-blue-600 text-white font-bold' : 'hover:bg-gray-800'}`}
            >
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <button onClick={() => { logout(); nav('/login'); }} className="w-full bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white py-2 rounded-lg transition">Log Out</button>
          <button onClick={() => nav('/')} className="w-full mt-2 bg-gray-800 hover:bg-gray-700 text-white py-2 rounded-lg transition">Go to App</button>
        </div>
      </aside>

      <main className="flex-1 p-6 overflow-y-auto">
        {activeTab === 'dashboard' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">Dashboard Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                <p className="text-gray-400 text-sm mb-1">Total Users</p>
                <p className="text-3xl font-bold text-white">{users.length}</p>
              </div>
              <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                <p className="text-gray-400 text-sm mb-1">Active Today</p>
                <p className="text-3xl font-bold text-green-400">{users.filter(u => !u.isBanned).length}</p>
              </div>
              <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                <p className="text-gray-400 text-sm mb-1">Banned Users</p>
                <p className="text-3xl font-bold text-red-400">{users.filter(u => u.isBanned).length}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                <h3 className="font-bold text-white mb-4">Global Airdrop</h3>
                <form onSubmit={async (e) => { e.preventDefault(); setLoading(true); await sendGlobalAirdrop(Number(airdropAmount)); toast.success('Airdrop sent'); setAirdropAmount(''); setLoading(false); }} className="flex gap-2">
                  <input type="number" placeholder="Amount in ACT" className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500" value={airdropAmount} onChange={e => setAirdropAmount(e.target.value)} />
                  <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg">Send</button>
                </form>
              </div>
              <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                <h3 className="font-bold text-white mb-4">Broadcast Message</h3>
                <form onSubmit={async (e) => { e.preventDefault(); setLoading(true); await sendBroadcast(broadcastMsg, user.id); toast.success('Broadcast sent'); setBroadcastMsg(''); setLoading(false); }} className="flex gap-2">
                  <input type="text" placeholder="Message to all users..." className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500" value={broadcastMsg} onChange={e => setBroadcastMsg(e.target.value)} />
                  <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg">Send</button>
                </form>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Users Management</h2>
              <input type="text" placeholder="Search users..." className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
            
            <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-800 text-gray-400 text-sm">
                    <th className="p-4">User</th>
                    <th className="p-4">ACT Balance</th>
                    <th className="p-4">Tier</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {filteredUsers.map(u => (
                    <tr key={u.id} className="hover:bg-gray-800/50 transition">
                      <td className="p-4 flex items-center gap-3">
                        <Avatar src={u.avatarUrl} name={u.displayName} size="sm" />
                        <div>
                          <p className="font-bold text-white">{u.displayName}</p>
                          <p className="text-xs text-gray-500">@{u.username}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-green-400 font-bold">{u.actBalance?.toFixed(2)}</span>
                      </td>
                      <td className="p-4">
                        <select value={u.tier} onChange={(e) => handleUpdateUser(u.id, 'tier', e.target.value)} className="bg-gray-800 text-sm p-1.5 rounded border border-gray-700 outline-none">
                          <option value="bronze">Bronze</option>
                          <option value="silver">Silver</option>
                          <option value="premium">Premium</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${u.isBanned ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                          {u.isBanned ? 'Banned' : 'Active'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button onClick={() => {
                          const newAct = prompt(`Enter new ACT balance for ${u.username}:`, u.actBalance);
                          if (newAct !== null) handleUpdateUser(u.id, 'actBalance', parseFloat(newAct));
                        }} className="bg-gray-700 hover:bg-gray-600 text-xs px-3 py-1.5 rounded-lg">Edit ACT</button>
                        <button onClick={() => handleUpdateUser(u.id, 'isBanned', !u.isBanned)} className={`text-xs px-3 py-1.5 rounded-lg ${u.isBanned ? 'bg-green-600 hover:bg-green-500' : 'bg-red-600 hover:bg-red-500'} text-white`}>
                          {u.isBanned ? 'Unban' : 'Ban'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && <p className="p-8 text-center text-gray-500">No users found.</p>}
            </div>
          </div>
        )}

        {activeTab === 'challenges' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">Manage Challenges</h2>
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
              {[
                { name: 'Daily Login', reward: '0.05 ACT', active: true },
                { name: 'Watch 20 Short Videos', reward: '0.10 ACT', active: true },
                { name: 'Get 10 Likes on Posts', reward: '0.50 ACT', active: true },
                { name: 'Watch 1 Long Video', reward: '0.30 ACT', active: false },
              ].map((c, i) => (
                <div key={i} className="flex justify-between items-center p-4 bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-bold text-white">{c.name}</p>
                    <p className="text-xs text-gray-400">Reward: {c.reward}</p>
                  </div>
                  <div className="w-12 h-6 bg-gray-700 rounded-full relative cursor-pointer">
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${c.active ? 'left-7 bg-green-400' : 'left-1'}`}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">User Reports</h2>
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 text-center text-gray-500">
              <span className="text-5xl block mb-4">🛡️</span>
              <p>No new reports to review. System is clean!</p>
            </div>
          </div>
        )}

        {activeTab === 'packs' && <AdminPacks />}

        {activeTab === 'calendar' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">Events Calendar</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {EVENTS_CALENDAR.map(ev => (
                <div key={ev.id} className="bg-gray-900 p-4 rounded-xl border border-gray-800 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-white">{ev.title}</p>
                    <p className="text-xs text-gray-400">Month {ev.month}, Day {ev.day}</p>
                  </div>
                  <span className="text-xs text-yellow-500 font-bold bg-yellow-500/10 px-2 py-1 rounded">{ev.reward}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
