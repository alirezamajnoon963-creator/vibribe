import re
with open('src/lib/api.ts', 'r', encoding='utf-8') as f:
    code = f.read()

# پیدا کردن تابع getPosts قدیمی و جایگزینی با نسخه سالم
pattern = r'export async function getPosts\(\): Promise<any\[\]> \{.*?\n\}'

new_func = '''export async function getPosts(): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/posts`);
    const data = await res.json();
    if (data.success && data.posts) {
      return data.posts.map((p: any) => ({ 
        id: p.id, 
        content: p.content, 
        userId: p.user_id, 
        username: p.username, 
        displayName: p.display_name, 
        avatarUrl: p.avatar_url, 
        equippedCard: p.equipped_card, 
        equippedBackground: p.equipped_background, 
        likes: p.likes || [], 
        views: p.views || 0, 
        createdAt: p.created_at ? new Date(p.created_at).getTime() : Date.now(), 
        mediaUrl: p.media_url, 
        categories: p.categories || [], 
        comments_count: Number(p.comments_count) || 0, 
        tier: p.tier || 'bronze' 
      }));
    }
    return [];
  } catch (e) { 
    console.error('getPosts error:', e);
    return []; 
  }
}'''

code = re.sub(pattern, new_func, code, flags=re.DOTALL)

with open('src/lib/api.ts', 'w', encoding='utf-8') as f:
    f.write(code)
print('✅ getPosts FIXED!')
