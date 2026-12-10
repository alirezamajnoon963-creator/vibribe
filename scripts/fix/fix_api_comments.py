with open('src/lib/api.ts', 'r', encoding='utf-8') as f:
    code = f.read()

# پیدا کردن بخشی که پست‌ها رو مپ می‌کنه و اضافه کردن comments_count و tier
old_map = "poolAmount: 0 }));"
new_map = "poolAmount: 0, comments_count: Number(p.comments_count) || 0, tier: p.tier || 'bronze' }));"

if old_map in code:
    code = code.replace(old_map, new_map)
    with open('src/lib/api.ts', 'w', encoding='utf-8') as f:
        f.write(code)
    print("✅ api.ts updated for comments_count and tier!")
else:
    print("⚠️ Target not found. Please check api.ts manually.")
