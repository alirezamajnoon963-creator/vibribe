with open('src/pages/Home.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# حذف بلوک نمایش تگ‌های قیمت
old_cat_block = """{post.categories && post.categories.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {post.categories.map((cat: string) => (
                  <span key={cat} className="text-[10px] bg-white/10 text-ink-secondary px-2 py-0.5 rounded-full">#{cat}</span>
                ))}
              </div>
            )}"""

if old_cat_block in code:
    code = code.replace(old_cat_block, "")
    print("✅ Price tags removed from Home.")

with open('src/pages/Home.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
