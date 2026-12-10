with open('server.js', 'r', encoding='utf-8') as f:
    code = f.read()

old_query = "SELECT p.*, u.username, u.display_name, u.avatar_url, u.equipped_card, u.equipped_background, COALESCE((SELECT json_agg(l.user_id) FROM likes l WHERE l.post_id = p.id), '[]'::json) as likes FROM posts p JOIN users u ON p.user_id = u.id ORDER BY p.created_at DESC"
new_query = "SELECT p.*, u.username, u.display_name, u.avatar_url, u.equipped_card, u.equipped_background, u.tier, COALESCE((SELECT json_agg(l.user_id) FROM likes l WHERE l.post_id = p.id), '[]'::json) as likes, (SELECT count(*) FROM comments c WHERE c.post_id = p.id) as comments_count FROM posts p JOIN users u ON p.user_id = u.id ORDER BY p.created_at DESC"

if old_query in code:
    code = code.replace(old_query, new_query)
    with open('server.js', 'w', encoding='utf-8') as f:
        f.write(code)
    print("✅ Backend updated for comments count!")
else:
    print("⚠️ Query not found. Maybe already updated or structure changed.")
