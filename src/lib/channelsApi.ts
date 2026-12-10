// Channels API client - Phase 1
const API_URL = `http://${window.location.hostname}:5000/api`;

function getAuthHeaders() {
  try {
    const raw = localStorage.getItem('vb_auth');
    if (!raw) return { 'Content-Type': 'application/json' };
    const { token } = JSON.parse(raw);
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token || ''}`
    };
  } catch {
    return { 'Content-Type': 'application/json' };
  }
}

export async function createChannel(data: { name: string; description?: string; socialEnabled?: boolean }) {
  try {
    const res = await fetch(`${API_URL}/channels`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return await res.json();
  } catch { return { success: false, message: 'Network error' }; }
}

export async function listChannels() {
  try {
    const res = await fetch(`${API_URL}/channels`);
    const data = await res.json();
    return data.success ? data.channels : [];
  } catch { return []; }
}

export async function discoverChannels() {
  try {
    const res = await fetch(`${API_URL}/channels/discover`);
    const data = await res.json();
    return data.success ? data.channels : [];
  } catch { return []; }
}

export async function getChannel(id: number, userId?: number) {
  try {
    const url = userId ? `${API_URL}/channels/${id}?userId=${userId}` : `${API_URL}/channels/${id}`;
    const res = await fetch(url);
    return await res.json();
  } catch { return { success: false }; }
}

export async function updateChannel(id: number, data: any) {
  try {
    const res = await fetch(`${API_URL}/channels/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function deleteChannel(id: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function toggleSocial(channelId: number, enabled: boolean) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/social/toggle`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ enabled })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function toggleSubscribe(channelId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/subscribe`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getUserChannels(userId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/user/${userId}`);
    const data = await res.json();
    return data.success ? data.channels : [];
  } catch { return []; }
}

export async function getChannelPosts(channelId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/posts`);
    const data = await res.json();
    return data.success ? data.posts : [];
  } catch { return []; }
}

export async function createChannelPost(channelId: number, data: { title?: string; content: string; mediaUrl?: string; mediaType?: string }) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/posts`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function deleteChannelPost(channelId: number, postId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/posts/${postId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function likeChannelPost(channelId: number, postId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/posts/${postId}/like`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getPostComments(channelId: number, postId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/posts/${postId}/comments`);
    const data = await res.json();
    return data.success ? data.comments : [];
  } catch { return []; }
}

export async function addPostComment(channelId: number, postId: number, content: string) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/posts/${postId}/comments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ content })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getChannelMessages(channelId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/messages`);
    const data = await res.json();
    return data.success ? data.messages : [];
  } catch { return []; }
}

export async function sendChannelMessage(channelId: number, content: string, mediaUrl?: string) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/messages`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ content, mediaUrl })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function reactToChannelMessage(channelId: number, messageId: number, emoji: string) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/messages/${messageId}/react`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ emoji })
    });
    return await res.json();
  } catch { return { success: false }; }
}
