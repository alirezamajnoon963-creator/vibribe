with open('src/pages/Profile.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# اعمال کادر طلایی روی آواتار
code = code.replace('<Avatar src={profileUser.avatarUrl} name={profileUser.displayName} size="xl" />', 
'<div className={profileUser.tier === "gold" ? "pro-card p-1 rounded-full" : ""}><Avatar src={profileUser.avatarUrl} name={profileUser.displayName} size="xl" /></div>')

# اعمال فونت کلش روی اسم و تگ PRO
code = code.replace('<h2 className={`text-3xl font-bold flex items-center justify-center gap-2 ${nameFont}`}>',
'<h2 className={`text-3xl font-bold flex items-center justify-center gap-2 ${nameFont} font-clash`}>')

with open('src/pages/Profile.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
print("✅ Profile updated!")
