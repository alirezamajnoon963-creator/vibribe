with open('src/pages/Explore.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# تغییر فیلتر ویدیوها برای تب شورت
old_filter = "const videoPosts = (fetchedPosts || []).filter(p => p.mediaUrl && (p.mediaUrl.startsWith('data:video') || p.mediaUrl.match(/\\.(mp4|webm|ogg)$/i)));"
new_filter = """const allVideos = (fetchedPosts || []).filter(p => p.mediaUrl && (p.mediaUrl.startsWith('data:video') || p.mediaUrl.match(/\\.(mp4|webm|ogg)$/i)));
      // پست‌هایی که دسته Shorts دارن یا از استوری اومدن
      const videoPosts = allVideos.filter(p => p.categories && (p.categories.includes('Highlights') || p.categories.includes('Tutorials') || p.categories.includes('Funny Moment')));"""
    
if old_filter in code:
    code = code.replace(old_filter, new_filter)
    with open('src/pages/Explore.tsx', 'w', encoding='utf-8') as f:
        f.write(code)
    print("✅ Explore filter updated for Shorts!")
else:
    print("⚠️ Filter not found. Needs manual check.")
