import { useState } from 'react';
import { Link } from 'react-router-dom';
import { searchUsers } from '../lib/api';
import { Avatar } from '../components/Avatar';
import { isUserOnline } from '../lib/timeUtils';

export function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    const res = await searchUsers(query);
    setResults(res);
    setLoading(false);
  }

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-brand-400">Search</h1>
      
      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Search users by name or @username..."
          className="input-base !font-normal"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <button type="submit" disabled={loading} className="btn-primary w-20 py-2">
          {loading ? '...' : 'Go'}
        </button>
      </form>

      <div className="space-y-3">
        {results.map(u => (
          <Link key={u.id} to={`/profile/${u.username}`} className="card p-4 flex items-center gap-4 hover:bg-surface-raised transition">
            <Avatar src={u.avatarUrl} name={u.displayName} size="md" tier={u.tier} isOnline={isUserOnline(u.lastSeen)} />
            <div className="flex-1">
              <h3 className="font-bold text-sm flex items-center gap-1">
                {u.displayName} {u.tier === 'premium' ? '⭐' : u.tier === 'silver' ? '🟡' : ''}
              </h3>
              <p className="text-xs text-ink-tertiary">@{u.username}</p>
            </div>
          </Link>
        ))}
        {searched && !loading && results.length === 0 && (
          <p className="text-center text-ink-tertiary mt-10">No users found.</p>
        )}
      </div>
    </div>
  );
}
