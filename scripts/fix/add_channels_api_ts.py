with open('src/lib/api.ts', 'r', encoding='utf-8') as f:
    code = f.read()

apis_ts = """
export async function getChannels(): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/channels`);
    const data = await res.json();
    return data.success ? data.channels : [];
  } catch { return []; }
}

export async function createChannel(name: string, description: string, userId: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/channels`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, description, userId })
    });
    const data = await res.json();
    return data;
  } catch { return { success: false }; }
}

export async function getChannelDetails(id: number): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/channels/${id}`);
    const data = await res.json();
    return data;
  } catch { return { success: false }; }
}

export async function sendChannelMessage(channelId: number, userId: number, content: string, mediaUrl?: string): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/channels/${channelId}/messages`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ userId, content, mediaUrl })
    });
    const data = await res.json();
    return data;
  } catch { return { success: false }; }
}
"""

if "export async function getChannels" not in code:
    code += apis_ts
    with open('src/lib/api.ts', 'w', encoding='utf-8') as f:
        f.write(code)
    print("✅ Channel APIs added to api.ts!")
else:
    print("✅ Already exist.")
