
import { useState } from 'react';

const API_URL = `http://${window.location.hostname}:5000/api`;

function getAuthHeaders(): Record<string, string> {
  const raw = localStorage.getItem('vb_auth');
  if (!raw) return { 'Content-Type': 'application/json' };
  const { token } = JSON.parse(raw);
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` };
}

export function ImageUploader({ value, onChange, label }: { value: string, onChange: (url: string) => void, label?: string }) {
  const [uploading, setUploading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await fetch(`${API_URL}/upload/pack-image`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ base64 })
      });
      const data = await res.json();
      if (data.success) {
        onChange(data.url);
      }
    } catch (err) {
      console.error(err);
    }
    setUploading(false);
  }

  return (
    <div>
      {label && <label className="text-xs text-gray-400">{label}</label>}
      <div className="flex items-center gap-2 mt-1">
        <input
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
          id={`upload-${label || 'image'}`}
        />
        <label
          htmlFor={`upload-${label || 'image'}`}
          className="px-3 py-1.5 bg-gray-700 text-white rounded-lg text-xs cursor-pointer hover:bg-gray-600"
        >
          {uploading ? 'Uploading...' : '📷 Upload'}
        </label>
        {value && (
          <img src={value.startsWith('http') ? value : `http://${window.location.hostname}:5000${value}`} className="w-10 h-10 rounded object-cover" />
        )}
      </div>
    </div>
  );
}

