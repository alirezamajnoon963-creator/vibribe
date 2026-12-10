import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../store/auth';
import { getAIChatHistory, sendAIMessage, clearAIChatHistory } from '../lib/api';
import { toast } from '../components/Toast';

export function AIChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [model, setModel] = useState('GPT'); // پیش‌فرض روی GPT
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  // لیست مدل‌های واقعی
  const models = ['GPT', 'Claude', 'Llama'];

  // وقتی مدل عوض میشه، تاریخچه اون مدل رو لود کن
  async function loadHistory() {
    if (!user) return;
    setLoading(true);
    const history = await getAIChatHistory(user.id, model);
    setMessages(history);
    setLoading(false);
  }

  useEffect(() => {
    loadHistory();
  }, [user, model]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || !user) return;

    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await sendAIMessage(user.id, userMsg, model);
      if (res.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: res.reply }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: res.message || "Connection error." }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Network error. Please try again." }]);
    } finally {
      setIsTyping(false);
    }
  }

  async function handleClear() {
    if (!user) return;
    if (!window.confirm(`Clear all chat history with ${model}?`)) return;
    await clearAIChatHistory(user.id, model);
    setMessages([]);
    toast.success('History cleared');
  }

  if (!user) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] max-w-lg mx-auto bg-surface-base">
      {/* Header & Model Selector */}
      <div className="flex items-center justify-between p-4 border-b border-white/5 bg-surface-card/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm shadow-glow">🤖</div>
          <h2 className="font-bold text-sm text-white">VIBRIBE AI</h2>
        </div>
        
        {/* تب‌های مدل‌ها */}
        <div className="flex bg-surface-raised p-1 rounded-lg">
          {models.map(m => (
            <button
              key={m}
              onClick={() => setModel(m)}
              className={`px-3 py-1 text-xs font-bold rounded-md transition ${model === m ? 'bg-brand-500 text-black shadow-md' : 'text-ink-tertiary hover:text-white'}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Clear History Button */}
      <div className="flex justify-end p-2 px-4 border-b border-white/5">
         <button onClick={handleClear} className="text-xs text-danger hover:text-red-400 transition flex items-center gap-1">
           🗑️ Clear History
         </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <p className="text-center text-ink-tertiary mt-10">Loading history...</p>
        ) : messages.length === 0 ? (
          <div className="text-center text-ink-tertiary mt-20">
             <p className="text-4xl mb-4">✨</p>
             <p className="text-sm">Start a new conversation with {model}.</p>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm mr-2 shrink-0">
                  {model === 'GPT' ? '🟢' : model === 'Claude' ? '🟠' : '🦙'}
                </div>
              )}
              <div className={`max-w-[80%] p-3 rounded-2xl text-sm whitespace-pre-wrap ${
                m.role === 'user' 
                  ? 'bg-gradient-to-l from-brand-500 to-emerald-500 text-[#001A1B] rounded-br-sm shadow-glow' 
                  : 'bg-surface-raised border border-purple-500/30 text-white rounded-bl-sm'
              }`}>
                {m.content}
              </div>
            </div>
          ))
        )}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm mr-2 shrink-0">
               {model === 'GPT' ? '🟢' : model === 'Claude' ? '🟠' : '🦙'}
            </div>
            <div className="bg-surface-raised border border-purple-500/30 p-4 rounded-2xl rounded-bl-sm flex gap-1 items-center">
              <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-white/5 bg-surface-base sticky bottom-0">
        <form onSubmit={handleSend} className="flex gap-2">
          <input 
            type="text" 
            placeholder={`Message ${model}...`} 
            className="input-base py-3 bg-surface-raised border-purple-500/30 focus:border-purple-500" 
            value={input} 
            onChange={e => setInput(e.target.value)} 
          />
          <button type="submit" disabled={!input.trim() || isTyping} className="btn-primary w-20 py-3 text-sm shrink-0 disabled:opacity-50 !bg-purple-600 hover:!bg-purple-500 shadow-glow">Send</button>
        </form>
      </div>
    </div>
  );
}
