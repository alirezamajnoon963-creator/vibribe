with open('src/App.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

if "import { Channels }" not in code:
    code = code.replace("import { AIChat } from './pages/AIChat';", "import { AIChat } from './pages/AIChat';\nimport { Channels } from './pages/Channels';")

if 'path="/channels"' not in code:
    code = code.replace('<Route path="/ai" element={<P name="AIChat"><AIChat /></P>} />', 
    '<Route path="/ai" element={<P name="AIChat"><AIChat /></P>} />\n          <Route path="/channels" element={<P name="Channels"><Channels /></P>} />\n          <Route path="/channel/:channelId" element={<P name="ChannelRoom"><ChannelRoom /></P>} />')

with open('src/App.tsx', 'w', encoding='utf-8') as f:
        f.write(code)
print("✅ Routes added!")
