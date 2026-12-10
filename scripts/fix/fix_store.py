with open('src/pages/Store.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# اعمال فونت کلش
code = code.replace('Featured Packs', '<span className="font-clash">Featured Packs</span>')
code = code.replace('Open Pack', '<span className="font-clash">Open Pack</span>')

with open('src/pages/Store.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
print("✅ Store updated!")
