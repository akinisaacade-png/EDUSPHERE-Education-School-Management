import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, MessageSquare, CornerDownLeft, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export default function GeminiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', text: "Hello! I am your EduSphere AI Assistant. How can I help you manage students, attendance, exams, fees, or parent communications today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isLoading) return;

    if (!textToSend) setInput('');
    
    const updatedMessages = [...messages, { role: 'user', text }];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: text,
          history: updatedMessages.slice(0, -1) // pass previous messages except the current one
        })
      });

      if (!response.ok) {
        throw new Error('Could not connect to Gemini API');
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', text: data.text || "I apologize, I didn't get that. Can you please try again?" }]);
    } catch (error: any) {
      setMessages(prev => [...prev, { role: 'assistant', text: `⚠️ Error: ${error.message || 'Server connection failed. Ensure GEMINI_API_KEY is configured in the Secrets panel.'}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const samplePrompts = [
    "How do I record student payments?",
    "Generate school announcement template",
    "How to manage Grades 1 to 12?",
    "Tips for parent engagement"
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 no-print" id="chatbot-container">
      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-gold-400 to-gold-500 text-navy-950 shadow-xl shadow-gold-500/10 cursor-pointer focus:outline-none"
        id="chatbot-trigger-btn"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </motion.button>

      {/* Chat Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="absolute bottom-16 right-0 flex h-[550px] w-80 md:w-96 flex-col overflow-hidden rounded-2xl border border-navy-600 bg-navy-900 shadow-2xl"
            id="chatbot-drawer"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-navy-800 p-4 border-b border-navy-600">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-400 text-navy-950">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-serif font-semibold text-white leading-none">EduSphere AI</h3>
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Online Helper
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)} 
                className="text-slate-400 hover:text-white hover:bg-navy-700 p-1.5 rounded-lg transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-gold-400 text-navy-950 rounded-br-none font-medium'
                        : 'bg-navy-800 text-slate-200 border border-navy-700 rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 max-w-[85%] rounded-2xl rounded-bl-none bg-navy-800 border border-navy-700 px-4 py-3 text-slate-400">
                    <RefreshCw className="h-3 w-3 animate-spin text-gold-400" />
                    <span className="text-xs">Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestion Chips */}
            {messages.length === 1 && (
              <div className="px-4 py-2 bg-navy-950 border-t border-navy-800/80">
                <span className="text-[10px] text-slate-400 uppercase font-mono block mb-1.5">Quick Assistance Topics</span>
                <div className="flex flex-wrap gap-1.5">
                  {samplePrompts.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(prompt)}
                      className="text-[11px] bg-navy-800 hover:bg-navy-700 text-slate-300 border border-navy-600/60 px-2.5 py-1 rounded-full text-left transition"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Footer */}
            <div className="p-3 bg-navy-800 border-t border-navy-600">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="relative flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask anything about the school..."
                  className="w-full rounded-xl bg-navy-950 border border-navy-600 px-4 py-2.5 pr-10 text-sm text-white placeholder-slate-400 focus:border-gold-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="absolute right-1.5 top-1.5 flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-gold-400 text-navy-950 hover:bg-gold-500 disabled:opacity-40 transition cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
              <div className="mt-1.5 text-[10px] text-center text-slate-400 flex items-center justify-center gap-1">
                <span>Powered by Gemini 3.5 Flash</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
