import re
with open('src/pages/Home.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# پیدا کردن بخش ساخت پست همزمان با استوری و حذفش
pattern = r"const resPost = await createPost\(\{.*?\}\);"
code = re.sub(pattern, "", code, flags=re.DOTALL)

# تغییر شرط موفقیت (چون دیگه resPost نداریم)
code = code.replace("if (resStory.success && resPost.success)", "if (resStory.success)")

with open('src/pages/Home.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
print("✅ Upload error fixed!")
