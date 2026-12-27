// Channels API client - Phase 1
const VB_API_HOST = localStorage.getItem('vb_api_host') || window.location.hostname;
const API_URL = `http://${VB_API_HOST}:5000/api`;

function getAuthHeaders(): Record<string, string> {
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

export async function discoverChannels(query?: string) {
  try {
    const url = query ? `${API_URL}/channels/discover?q=${encodeURIComponent(query)}` : `${API_URL}/channels/discover`;
    const res = await fetch(url);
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

export async function addPostComment(channelId: number, postId: number, content: string, parentId?: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/posts/${postId}/comments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ content, parentId })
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

// ============ VIDEO ============

export async function uploadChannelVideo(
  channelId: number,
  file: File,
  title: string,
  content: string,
  onProgress?: (percent: number) => void
): Promise<any> {
  try {
    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', title);
    formData.append('content', content);

    // شبیه‌سازی پیشرفت با fetch (چون fetch خودش onprogress نداره)
    if (onProgress) onProgress(10);

    const headers = getAuthHeaders();
    delete (headers as any)['Content-Type'];

    const res = await fetch(`${API_URL}/channels/${channelId}/posts/upload`, {
      method: 'POST',
      headers: headers,
      body: formData,
    });

    if (onProgress) onProgress(100);
    
    const data = await res.json();
    return data;
  } catch (err: any) {
    return { success: false, message: err.message || 'Network error' };
  }
}

export async function getExploreVideos() {
  try {
    const res = await fetch(`${API_URL}/channels/explore/videos`);
    const data = await res.json();
    return data.success ? data.videos : [];
  } catch { return []; }
}

// ============ ADMIN MANAGEMENT ============

export async function getChannelAdmins(channelId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/admins`);
    const data = await res.json();
    return data.success ? data.admins : [];
  } catch { return []; }
}

export async function getChannelSubscribers(channelId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/subscribers`);
    const data = await res.json();
    return data.success ? data.subscribers : [];
  } catch { return []; }
}

export async function addChannelAdmin(channelId: number, userId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/admins`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ userId })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function removeChannelAdmin(channelId: number, userId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/admins/${userId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

// Upload video via Base64 (bypasses browser FormData issues)
export async function uploadVideoBase64(
  channelId: number,
  file: File,
  title: string,
  content: string,
  onProgress?: (percent: number) => void
): Promise<any> {
  try {
    if (onProgress) onProgress(30); // reading file

    // Convert file to base64
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    if (onProgress) onProgress(70); // uploading

    const headers = getAuthHeaders();
    const res = await fetch(`${API_URL}/channels/${channelId}/posts/upload-base64`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        base64,
        title,
        content,
        filename: file.name
      })
    });

    if (onProgress) onProgress(100);
    return await res.json();
  } catch (err: any) {
    return { success: false, message: err.message || 'Upload failed' };
  }
}

// Upload video via Base64 (bypasses browser FormData issues)

// ============ IMAGE UPLOAD (Avatar & Banner) ============

export async function uploadChannelImage(
  channelId: number,
  file: File,
  type: 'avatar' | 'banner'
): Promise<any> {
  try {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const res = await fetch(`${API_URL}/channels/${channelId}/upload-image`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ base64, type })
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, message: err.message || 'Upload failed' };
  }
}

export async function pinChannel(channelId: number, pinned: boolean) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/pin`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ pinned })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function muteChannel(channelId: number, muted: boolean) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/mute`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ muted })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getChannelUserSettings(channelId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/user-settings`, {
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false, settings: { is_pinned: false, is_muted: false } }; }
}

export async function getLongVideos(filters?: { category?: string, search?: string, sort?: string, period?: string }) {
  try {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.sort) params.append('sort', filters.sort);
    if (filters?.period) params.append('period', filters.period);
    const url = `${API_URL}/videos/long${params.toString() ? '?' + params.toString() : ''}`;
    const res = await fetch(url);
    const data = await res.json();
    return data.success ? data.videos : [];
  } catch { return []; }
}

export async function getChannelCommentReplies(channelId: number, postId: number, commentId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/posts/${postId}/comments/${commentId}/replies`);
    const data = await res.json();
    return data.success ? data.replies : [];
  } catch { return []; }
}

export async function createPlaylist(channelId: number, name: string, description?: string) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/playlists`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, description })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getChannelPlaylists(channelId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/playlists`);
    const data = await res.json();
    return data.success ? data.playlists : [];
  } catch { return []; }
}

export async function deletePlaylist(channelId: number, playlistId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/playlists/${playlistId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function addToPlaylist(channelId: number, playlistId: number, postId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/playlists/${playlistId}/add`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ postId })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function removeFromPlaylist(channelId: number, playlistId: number, postId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/playlists/${playlistId}/remove/${postId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getPlaylistDetails(channelId: number, playlistId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/playlists/${playlistId}`);
    return await res.json();
  } catch { return { success: false }; }
}

export async function getVideoPlaylists(videoId: number) {
  try {
    const res = await fetch(`${API_URL}/channels/${videoId}/playlists-for-video`);
    const data = await res.json();
    return data.success ? data.playlists : [];
  } catch { return []; }
}
