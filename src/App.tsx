import React, { useState, useEffect, useRef } from 'react';
import { Send, MapPin, Calendar, Users, Wallet, Heart, Zap, Plane } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { GeminiService, Message } from './services/geminiService';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const geminiService = useRef<GeminiService | null>(null);

  useEffect(() => {
    geminiService.current = new GeminiService();
    // Initial greeting
    const initialGreeting = "Hi! I’m your travel planning assistant buddy — what would you like my help with today?";
    setMessages([{ role: 'model', text: initialGreeting }]);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', text: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await geminiService.current!.chat(newMessages);
      setMessages([...newMessages, { role: 'model', text: responseText }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages([...newMessages, { role: 'model', text: "Oops! Something went wrong. Let's try that again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#2D2D2D] font-sans selection:bg-emerald-100 selection:text-emerald-900">
      {/* Header */}
      <header className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-stone-100 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Plane className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">WanderBuddy</h1>
          </div>
          <div className="flex gap-4 text-xs font-medium uppercase tracking-widest text-stone-400">
            <span className="hidden sm:inline">Smart Itineraries</span>
            <span className="hidden sm:inline">Local Insights</span>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="max-w-4xl mx-auto px-4 pt-24 pb-32 min-h-screen">
        <div className="space-y-8">
          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-4 shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-emerald-500 text-white rounded-tr-none'
                      : 'bg-white border border-stone-100 rounded-tl-none'
                  }`}
                >
                  <div className={`prose prose-sm max-w-none ${msg.role === 'user' ? 'prose-invert' : 'prose-stone'}`}>
                    <Markdown
                      components={{
                        table: ({ children }) => (
                          <div className="overflow-x-auto my-4 rounded-lg border border-stone-100">
                            <table className="min-w-full divide-y divide-stone-100">
                              {children}
                            </table>
                          </div>
                        ),
                        th: ({ children }) => (
                          <th className="px-4 py-2 bg-stone-50 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider">
                            {children}
                          </th>
                        ),
                        td: ({ children }) => (
                          <td className="px-4 py-2 text-sm text-stone-600 border-t border-stone-50">
                            {children}
                          </td>
                        ),
                      }}
                    >
                      {msg.text}
                    </Markdown>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white border border-stone-100 rounded-2xl rounded-tl-none px-5 py-4 shadow-sm">
                <div className="flex gap-1">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="w-1.5 h-1.5 bg-emerald-400 rounded-full"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                    className="w-1.5 h-1.5 bg-emerald-400 rounded-full"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                    className="w-1.5 h-1.5 bg-emerald-400 rounded-full"
                  />
                </div>
              </div>
            </motion.div>
          )}
          <div ref={chatEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <div className="fixed bottom-0 w-full bg-gradient-to-t from-[#FDFCFB] via-[#FDFCFB] to-transparent pt-10 pb-6 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Tell WanderBuddy about your dream trip..."
              className="w-full bg-white border border-stone-200 rounded-2xl py-4 pl-6 pr-14 shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-stone-400"
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center hover:bg-emerald-600 disabled:bg-stone-200 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          
          {/* Quick Suggestions */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2 no-scrollbar">
            {[
              { icon: <MapPin className="w-3 h-3" />, text: "Tokyo for 5 days" },
              { icon: <Heart className="w-3 h-3" />, text: "Romantic Paris trip" },
              { icon: <Wallet className="w-3 h-3" />, text: "Budget Bali retreat" },
              { icon: <Zap className="w-3 h-3" />, text: "Adventure in Iceland" },
            ].map((suggestion, i) => (
              <button
                key={i}
                onClick={() => setInput(suggestion.text)}
                className="flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 bg-white border border-stone-100 rounded-full text-xs font-medium text-stone-500 hover:border-emerald-200 hover:text-emerald-600 transition-all shadow-sm"
              >
                {suggestion.icon}
                {suggestion.text}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
