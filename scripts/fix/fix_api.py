with open('src/lib/api.ts', 'r', encoding='utf-8') as f:
    code = f.read()

old_create = "body: JSON.stringify(input)"
# فقط برای createPost تغییر میدیم. یکم پیچیده‌ست، پس کل تابع رو جایگزین می‌کنیم
import re
pattern = r"export async function createPost.*?\n}"
new_func = """export async function createPost(input: any): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ userId: input.user.id, content: input.content, mediaUrl: input.mediaUrl, categories: input.categories })
    });
    const data = await res.json();
    return { success: data.success, data: data.post ? { ...data.post, likes: [] } : null };
  } catch { return { success: false }; }
}"""
code = re.sub(pattern, new_func, code, flags=re.DOTALL)

# اضافه کردن categories به خروجی getPosts
old_map = "poolAmount: 0 }));"
new_map = "poolAmount: 0, categories: p.categories || [] }));"
if old_map in code:
    code = code.replace(old_map, new_map)

with open('src/lib/api.ts', 'w', encoding='utf-8') as f:
    f.write(code)
print("✅ API updated!")
