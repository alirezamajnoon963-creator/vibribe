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
const store = { get(key: string) { return JSON.parse(localStorage.getItem(`vb_${key}`) || 'null'); }, set(key: string, val: any) { localStorage.setItem(`vb_${key}`, JSON.stringify(val)); } };

function mapUser(dbUser: any) {
  return { id: dbUser.id, email: dbUser.email, username: dbUser.username, displayName: dbUser.display_name, bio: dbUser.bio || '', tier: dbUser.tier || 'bronze', emailVerified: true, actBalance: Number(dbUser.act_balance) || 0, knotTickets: dbUser.knot_tickets || 0, loginStreak: dbUser.login_streak || 0, shadowBanned: false, avatarUrl: dbUser.avatar_url, inventory: dbUser.inventory || [], equippedCard: dbUser.equipped_card || 'default', equippedBackground: dbUser.equipped_background || 'default', notificationsMuted: dbUser.notifications_muted || false };
}

export async function register(input: any): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input)
    });
    const data = await res.json();
    if (data.success) {
      return {
        success: true,
        data: {
          token: data.token,          // توکن واقعی از بک‌اند
          user: mapUser(data.user)
        }
      };
    }
    return { success: false, message: data.message };
  } catch {
    return { success: false, message: 'Network error' };
  }
}
export async function login(input: any): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input)
    });
    const data = await res.json();
    if (data.success) {
      return {
        success: true,
        data: {
          token: data.token,
          user: mapUser(data.user)
        }
      };
    }
    return { success: false, message: data.message };
  } catch {
    return { success: false, message: 'Network error' };
  }
}
export async function updateProfile(userId: number, patch: any): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/users/${userId}/profile`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(patch)
    });
    const data = await res.json();
    if (data.success) return { success: true, data: { user: mapUser(data.user) } };
    return { success: false };
  } catch {
    return { success: false };
  }
}

export async function updateAvatar(userId: number, base64Image: string): Promise<any> { return updateProfile(userId, { avatarUrl: base64Image }); }
export async function getPosts(): Promise<any[]> { try { const res = await fetch(`${API_URL}/posts`); const data = await res.json(); if (data.success) return data.posts.map((p: any) => ({ id: p.id, content: p.content, userId: p.user_id, username: p.username, displayName: p.display_name, avatarUrl: p.avatar_url, tier: p.tier, last_seen: p.last_seen, equippedCard: p.equipped_card, equippedBackground: p.equipped_background, likes: p.likes || [], views: p.views, createdAt: new Date(p.created_at).getTime(), mediaUrl: p.media_url, categories: p.categories || [], poolAmount: 0, is_promoted: p.is_promoted, promote_boost: p.promote_boost })); return []; } catch { return []; } }
export async function createPost(input: any): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        userId: input.user.id,
        content: input.content,
        mediaUrl: input.mediaUrl
      })
    });
    const data = await res.json();
    return { success: data.success };
  } catch {
    return { success: false };
  }
}

export async function deletePost(postId: number): Promise<any> { try { const res = await fetch(`${API_URL}/posts/${postId}`, { method: 'DELETE' }); const data = await res.json(); return { success: data.success }; } catch { return { success: false }; } }
export async function toggleLike(postId: number, userId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/posts/${postId}/like`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ userId })
    });
    const data = await res.json();
    return { success: data.success, data: { wonAct: 0 } };
  } catch {
    return { success: false };
  }
}

export async function trackView(postId: number): Promise<any> { try { await fetch(`${API_URL}/posts/${postId}/view`, { method: 'POST' }); return { success: true }; } catch { return { success: false }; } }
export async function getComments(postId: number): Promise<any[]> { try { const res = await fetch(`${API_URL}/comments/${postId}`); const data = await res.json(); if (data.success) return data.comments.map((c: any) => ({ id: c.id, postId: c.post_id, userId: c.user_id, username: c.username, displayName: c.display_name, avatarUrl: c.avatar_url, content: c.content, createdAt: new Date(c.created_at).getTime() })); return []; } catch { return []; } }
export async function addComment(postId: number, user: any, content: string, parentId?: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/comments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ postId, userId: user.id, content, parentId })
    });
    const data = await res.json();
    return { success: data.success };
  } catch {
    return { success: false };
  }
}

export async function getUserByUsername(username: string): Promise<any> { try { const res = await fetch(`${API_URL}/users/${username}`); const data = await res.json(); if (data.success) return { success: true, data: { user: mapUser(data.user) } }; return { success: false }; } catch { return { success: false }; } }
export async function toggleFollow(targetUserId: number, currentUserId: number): Promise<any> { try { const res = await fetch(`${API_URL}/users/${targetUserId}/follow`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ userId: currentUserId }) }); const data = await res.json(); return { success: data.success }; } catch { return { success: false }; } }
export async function getFollowStats(userId: number): Promise<any> { try { const res = await fetch(`${API_URL}/users/${userId}/stats`); const data = await res.json(); if (data.success) return { followers: data.followers, following: data.following }; return { followers: 0, following: 0 }; } catch { return { followers: 0, following: 0 }; } }
export async function isFollowing(targetUserId: number, currentUserId: number): Promise<boolean> { try { const res = await fetch(`${API_URL}/users/${targetUserId}/is-following/${currentUserId}`); const data = await res.json(); return data.isFollowing || false; } catch { return false; } }
export async function getChats(userId: number): Promise<any[]> { try { const res = await fetch(`${API_URL}/chats/${userId}`); const data = await res.json(); if (data.success) return data.chats.map((c: any) => ({ partner: { id: c.partner_id, username: c.username, displayName: c.display_name, avatarUrl: c.avatar_url, lastSeen: c.last_seen, tier: c.tier }, lastMessage: c.last_message, time: new Date(c.created_at).getTime() })); return []; } catch { return []; } }
export async function getMessages(userId: number, partnerId: number): Promise<any[]> { try { const res = await fetch(`${API_URL}/messages/${userId}/${partnerId}`); const data = await res.json(); return data.success ? data.messages : []; } catch { return []; } }
export async function sendMessage(senderId: number, receiverId: number, content: string, replyToId?: number, mediaType?: string, mediaUrl?: string, fileName?: string, font?: string): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/messages`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ senderId, receiverId, content, replyToId, mediaType, mediaUrl, fileName, font: font || 'default' })
    });
    const data = await res.json();
    return { success: data.success };
  } catch {
    return { success: false };
  }
}


export async function reactToMessage(messageId: number, userId: number, emoji: string): Promise<any> { try { const res = await fetch(`${API_URL}/messages/${messageId}/react`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ userId, emoji }) }); const data = await res.json(); return { success: data.success }; } catch { return { success: false }; } }
export async function deleteMessage(messageId: number): Promise<any> { try { const res = await fetch(`${API_URL}/messages/${messageId}`, { method: 'DELETE' }); const data = await res.json(); return { success: data.success }; } catch { return { success: false }; } }

export async function createGroup(name: string, userId: number): Promise<any> { try { const res = await fetch(`${API_URL}/groups`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ name, userId }) }); const data = await res.json(); return { success: data.success }; } catch { return { success: false }; } }
export async function getUserGroups(userId: number): Promise<any[]> { try { const res = await fetch(`${API_URL}/groups/${userId}`); const data = await res.json(); return data.success ? data.groups : []; } catch { return []; } }
export async function getGroupMessages(groupId: number): Promise<any[]> { try { const res = await fetch(`${API_URL}/groups/${groupId}/messages`); const data = await res.json(); return data.success ? data.messages : []; } catch { return []; } }
export async function sendGroupMessage(groupId: number, senderId: number, content: string): Promise<any> { try { const res = await fetch(`${API_URL}/groups/${groupId}/messages`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ senderId, content }) }); const data = await res.json(); return { success: data.success }; } catch { return { success: false }; } }

// --- CHANNELS (جدید) ---
export async function createChannel(name: string, description: string, userId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/channels`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ name, description, userId }) });
    const data = await res.json();
    return { success: data.success };
  } catch { return { success: false }; }
}

export async function discoverChannels(): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/channels/discover`);
    const data = await res.json();
    return data.success ? data.channels : [];
  } catch { return []; }
}

export async function getUserChannels(userId: number): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/channels/${userId}`);
    const data = await res.json();
    return data.success ? data.channels : [];
  } catch { return []; }
}

export async function toggleSubscribe(channelId: number, userId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/subscribe`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ userId }) });
    const data = await res.json();
    return { success: data.success, subscribed: data.subscribed };
  } catch { return { success: false }; }
}

export async function getChannelPosts(channelId: number): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/posts`);
    const data = await res.json();
    return data.success ? data.posts : [];
  } catch { return []; }
}

export async function sendChannelPost(channelId: number, userId: number, content: string): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/posts`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ userId, content }) });
    const data = await res.json();
    return { success: data.success, message: data.message };
  } catch { return { success: false }; }
}

export async function getChannelInfo(channelId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/info`);
    const data = await res.json();
    return data.success ? data.channel : null;
  } catch { return null; }
}

// --- NOTIFICATIONS ---
export async function getNotifications(userId: number): Promise<any> { try { const res = await fetch(`${API_URL}/notifications/${userId}`); const data = await res.json(); return data; } catch { return { success: false, notifications: [], unreadCount: 0 }; } }
export async function markNotificationsRead(userId: number): Promise<any> { try { await fetch(`${API_URL}/notifications/${userId}/read`, { method: 'PUT' }); return { success: true }; } catch { return { success: false }; } }
export async function toggleMuteNotifications(userId: number, muted: boolean): Promise<any> { try { const res = await fetch(`${API_URL}/notifications/${userId}/mute`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ muted }) }); const data = await res.json(); return data; } catch { return { success: false }; } }
export async function searchUsers(query: string): Promise<any[]> { try { const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}`); const data = await res.json(); if (data.success) return data.users.map((u: any) => mapUser(u)); return []; } catch { return []; } }
export async function getPacks() { try { const res = await fetch(`${API_URL}/packs`); const data = await res.json(); return data.success ? data.packs : []; } catch { return []; } }
export async function buyPack(userId: number, packId: string): Promise<any> { try { const res = await fetch(`${API_URL}/packs/buy`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ userId, packId }) }); const data = await res.json(); if (data.success && data.user) { data.user = mapUser(data.user); } return data; } catch { return { success: false }; } }
export async function getChallenges(userId: number): Promise<any> { try { const res = await fetch(`${API_URL}/challenges`); const data = await res.json(); return data; } catch { return { success: false, data: [] }; } }
export async function claimReward(userId: number, challengeId: string): Promise<any> { try { const res = await fetch(`${API_URL}/challenges/claim`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ userId, challengeId }) }); const data = await res.json(); if (data.success) return { success: true, data: { user: mapUser(data.user) } }; return { success: false }; } catch { return { success: false }; } }
export async function getAIChatHistory(userId: number, model: string): Promise<any[]> { try { const res = await fetch(`${API_URL}/ai/history/${userId}/${model}`); const data = await res.json(); return data.success ? data.messages : []; } catch { return []; } }
export async function clearAIChatHistory(userId: number, model: string): Promise<any> { try { const res = await fetch(`${API_URL}/ai/history/${userId}/${model}`, { method: 'DELETE' }); const data = await res.json(); return { success: data.success }; } catch { return { success: false }; } }
export async function sendAIMessage(userId: number, message: string, model: string): Promise<any> { try { const res = await fetch(`${API_URL}/ai/chat`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ userId, message, model }) }); const data = await res.json(); return data; } catch { return { success: false, message: 'Network error' }; } }
export async function getStories(): Promise<any[]> { try { const res = await fetch(`${API_URL}/stories`); const data = await res.json(); if (data.success) return data.stories.map((s: any) => ({ id: s.id, user: { id: s.user_id, user_id: s.user_id, username: s.username, display_name: s.display_name, avatar_url: s.avatar_url, tier: s.tier }, content: s.content, mediaUrl: s.media_url, createdAt: new Date(s.created_at).getTime() })); return []; } catch { return []; } }
export async function createStory(user: any, content: string, mediaUrl?: string): Promise<any> { try { const res = await fetch(`${API_URL}/stories`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ userId: user.id, content, mediaUrl }) }); const data = await res.json(); return { success: data.success }; } catch { return { success: false }; } }

// --- STUBS ---
export async function verifyEmail(token: string): Promise<any> { return { success: true, data: { user: store.get('users') } }; }
export async function trackAction(userId: number, actionId: string, amount = 1): Promise<any> { return { success: true }; }
export async function generateKnotCode(userId: number): Promise<any> { return { success: true, data: { code: 'ABC123' } }; }
export async function redeemKnotCode(userId: number, code: string): Promise<any> { return { success: false, message: 'Not ready' }; }
export async function addNotification(userId: number, type: string, message: string, senderId: number) { }
export async function getGroupById(groupId: number): Promise<any> { return { id: groupId, name: 'Group' }; }
export async function applyTheme(userId: number, themeId: string): Promise<any> { return { success: true, data: { user: store.get('users') } }; }
export async function getAllUsers(): Promise<any[]> { return []; }
export async function adminUpdateUser(userId: number, updates: any): Promise<any> { return { success: true }; }
export async function sendGlobalAirdrop(amount: number): Promise<any> { return { success: true }; }
export async function sendBroadcast(message: string, senderId: number): Promise<any> { return { success: true }; }
export const EVENTS_CALENDAR: any[] = [];
export async function getActiveEvent(): Promise<any> { return null; }
export async function getChannelById(id: number): Promise<any> { return { id, name: 'Channel' }; }

export async function getAllItems(): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/items`);
    const data = await res.json();
    return data.success ? data.items : [];
  } catch { return []; }
}

export async function toggleSavePost(postId: number, userId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/posts/${postId}/save`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ userId }) });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getSavedPosts(userId: number): Promise<number[]> {
  try {
    const res = await fetch(`${API_URL}/posts/saved/${userId}`);
    const data = await res.json();
    return data.success ? data.savedPosts : [];
  } catch { return []; }
}

export async function sharePost(senderId: number, receiverId: number, postId: number, postContent: string, postImage: string): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/posts/share`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ senderId, receiverId, postId, postContent, postImage }) });
    return await res.json();
  } catch { return { success: false }; }
}

export async function toggleSaveStory(storyId: number, userId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/stories/${storyId}/save`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ userId }) });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getSavedStories(userId: number): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/stories/saved/${userId}`);
    const data = await res.json();
    return data.success ? data.stories : [];
  } catch { return []; }
}

export async function toggleLikePost(postId: number, userId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/posts/${postId}/like`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ userId }) });
    return await res.json();
  } catch { return { success: false }; }
}

export async function toggleLikeStory(storyId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/stories/${storyId}/like`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getStoryComments(storyId: number) {
  try {
    const res = await fetch(`${API_URL}/stories/${storyId}/comments`);
    const data = await res.json();
    return data.success ? data.comments : [];
  } catch { return []; }
}

export async function addStoryComment(storyId: number, content: string) {
  try {
    const res = await fetch(`${API_URL}/stories/${storyId}/comment`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ content })
    });
    return await res.json();
  } catch { return { success: false }; }
}



export async function getStorySavedCount(storyId: number) {
  try {
    const res = await fetch(`${API_URL}/stories/${storyId}/saved`);
    const data = await res.json();
    return data.success ? data.count : 0;
  } catch { return 0; }
}

export async function shareStory(storyId: number, receiverId: number) {
  try {
    const res = await fetch(`${API_URL}/stories/${storyId}/share`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ receiverId })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function updateFont(userId: number, font: string): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/users/${userId}/font`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ font })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getPackRewards(): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/user/pack-rewards`, { headers: getAuthHeaders() });
    const data = await res.json();
    return data.success ? data.rewards : [];
  } catch { return []; }
}

export async function usePackReward(id: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/user/pack-rewards/${id}/use`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function toggleCardFavorite(cardId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/user/cards/${cardId}/favorite`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function editMessage(messageId: number, content: string): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/messages/${messageId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ content })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function deleteMessageHard(messageId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/messages/${messageId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function toggleLikeComment(commentId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/comments/${commentId}/like`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getCommentReplies(commentId: number): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/comments/${commentId}/replies`);
    const data = await res.json();
    return data.success ? data.replies : [];
  } catch { return []; }
}

export async function toggleDislikeVideo(videoId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/videos/${videoId}/dislike`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getVideoDislikesCount(videoId: number): Promise<number> {
  try {
    const res = await fetch(`${API_URL}/videos/${videoId}/dislikes-count`);
    const data = await res.json();
    return data.success ? data.count : 0;
  } catch { return 0; }
}

export async function toggleSaveVideo(videoId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/videos/${videoId}/save`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function isVideoSaved(videoId: number): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/videos/${videoId}/is-saved`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    return data.saved || false;
  } catch { return false; }
}

export async function getSavedVideos(): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/videos/saved/list`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    return data.success ? data.videos : [];
  } catch { return []; }
}

export async function addToWatchHistory(videoId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/videos/${videoId}/watch`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getWatchHistory(): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/videos/history/list`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    return data.success ? data.videos : [];
  } catch { return []; }
}

export async function addSearchHistory(query: string): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/search/history`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query })
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function getSearchHistory(): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/search/history`, {
      headers: getAuthHeaders()
    });
    const data = await res.json();
    return data.success ? data.history : [];
  } catch { return []; }
}

export async function deleteSearchHistory(id: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/search/history/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function clearSearchHistory(): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/search/history`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return await res.json();
  } catch { return { success: false }; }
}

export async function setVideoChapters(channelId: number, postId: number, chapters: Array<{ time: number, title: string }>): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/posts/${postId}/chapters`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ chapters })
    });
    return await res.json();
  } catch { return { success: false }; }
}
