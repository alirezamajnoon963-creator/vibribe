with open('src/lib/api.ts', 'r', encoding='utf-8') as f:
    code = f.read()

old_map = "poolAmount: 0, categories: p.categories || [] }));"
new_map = "poolAmount: 0, categories: p.categories || [], comments_count: Number(p.comments_count) || 0, tier: p.tier || 'bronze' }));"

if old_map in code:
    code = code.replace(old_map, new_map)
    with open('src/lib/api.ts', 'w', encoding='utf-8') as f:
        f.write(code)
    print("✅ api.ts FIXED!")
else:
    print("❌ Target not found.")
