import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Loader2, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ChatUI = () => {
  const [messages, setMessages] = useState([
    { role: 'model', content: 'Halo! Saya Salez AI. Ada yang bisa saya bantu terkait stok, harga, atau informasi produk?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Mock API call if backend is not running, or use real one
      // const response = await axios.post('http://localhost:8080/chat', { message: input });
      // const data = response.data;
      
      // For demo purposes without running backend, we can simulate response here if fetch fails
      let data;
      try {
          const res = await axios.post('http://localhost:8080/chat', { message: input });
          data = res.data;
      } catch (e) {
          console.warn("Backend not reachable, using mock response");
          await new Promise(resolve => setTimeout(resolve, 1500));
          data = {
              response: "Maaf, saya tidak dapat terhubung ke server saat ini. Pastikan backend berjalan.",
              trace: []
          };
      }

      const modelMsg = { 
        role: 'model', 
        content: data.response, 
        trace: data.trace 
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, { role: 'model', content: "Maaf, terjadi kesalahan." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto p-4">
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        <AnimatePresence>
          {messages.map((msg, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] glass-panel p-4 ${msg.role === 'user' ? 'bg-blue-600/20 border-blue-500/30' : 'bg-slate-800/50'}`}>
                <div className="flex items-center gap-2 mb-2 text-xs text-gray-400 font-bold uppercase tracking-wider">
                  {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                  {msg.role === 'user' ? 'You' : 'Salez AI'}
                </div>
                <div className="whitespace-pre-wrap leading-relaxed">
                  {msg.content}
                </div>
                {msg.trace && msg.trace.length > 0 && (
                  <ReasoningTrace trace={msg.trace} />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
             <div className="glass-panel p-4 flex items-center gap-2 text-gray-400">
                <Loader2 className="animate-spin" size={18} />
                <span>Sedang berpikir...</span>
             </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="glass-panel p-2 flex gap-2 items-center">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Tanya stok, harga, atau upload dokumen..."
          className="flex-1 bg-transparent border-none outline-none text-white p-2 placeholder-gray-500"
        />
        <button 
          onClick={sendMessage}
          disabled={loading}
          className="btn-primary p-3 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

const ReasoningTrace = ({ trace }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mt-3 border-t border-gray-700 pt-2">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
      >
        <Sparkles size={12} />
        {isOpen ? 'Hide Reasoning' : 'Show Reasoning'}
        {isOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 space-y-2 text-xs text-gray-400 bg-black/20 p-2 rounded">
              {trace.map((step, idx) => (
                <div key={idx} className="flex gap-2">
                  <span className="font-mono text-blue-500">[{step.step}]</span>
                  <span>{step.details}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatUI;
