with open('src/pages/Rewards.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

code = code.replace('Daily Challenges', '<span className="font-clash">Daily Challenges</span>')
code = code.replace('Weekly Challenges', '<span className="font-clash">Weekly Challenges</span>')

with open('src/pages/Rewards.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
print("✅ Rewards updated!")
