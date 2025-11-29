import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Loader2, Sparkles, ChevronDown, ChevronUp, Search, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ChatPanel = () => {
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
        <div className="flex flex-col h-full bg-white border-l border-gray-200 w-96">
            {/* Header */}
            <div className="p-4 border-b border-gray-100">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search transcript"
                        className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                    <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded text-gray-400">
                        <SlidersHorizontal size={14} />
                    </button>
                </div>
                <div className="flex gap-2 mt-4">
                    {['Transcript', 'Smart Tags', 'Feedback'].map((tab, i) => (
                        <button
                            key={tab}
                            className={`flex-1 py-1.5 text-xs font-medium rounded-full transition-colors ${i === 0 ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                <AnimatePresence>
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex gap-3"
                        >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                                {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                            </div>
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-gray-900 uppercase">
                                        {msg.role === 'user' ? 'You' : 'Salez AI'}
                                    </span>
                                    <span className="text-[10px] text-gray-400">Just now</span>
                                </div>
                                <div className={`text-sm leading-relaxed ${msg.role === 'user' ? 'text-gray-800' : 'text-gray-600'}`}>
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
                    <div className="flex gap-3 opacity-50">
                        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                            <Loader2 className="animate-spin text-purple-600" size={14} />
                        </div>
                        <div className="space-y-2 flex-1">
                            <div className="h-4 bg-gray-100 rounded w-3/4 animate-pulse"></div>
                            <div className="h-4 bg-gray-100 rounded w-1/2 animate-pulse"></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-100 bg-gray-50/50">
                <div className="bg-white border border-gray-200 rounded-xl p-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                sendMessage();
                            }
                        }}
                        placeholder="Ask anything..."
                        className="w-full bg-transparent border-none outline-none text-sm p-2 resize-none h-20 placeholder-gray-400"
                    />
                    <div className="flex justify-between items-center px-2 pb-1">
                        <div className="flex gap-2 text-gray-400">
                            <button className="hover:text-blue-600 transition-colors"><Sparkles size={16} /></button>
                        </div>
                        <button
                            onClick={sendMessage}
                            disabled={loading || !input.trim()}
                            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/20"
                        >
                            <Send size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ReasoningTrace = ({ trace }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="mt-2">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1 text-[10px] text-blue-500 hover:text-blue-600 transition-colors font-medium bg-blue-50 px-2 py-1 rounded-full w-fit"
            >
                <Sparkles size={10} />
                {isOpen ? 'Hide Reasoning' : 'Show Reasoning'}
                {isOpen ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="mt-2 space-y-1.5 text-[10px] text-gray-500 bg-gray-50 p-2 rounded-lg border border-gray-100 font-mono">
                            {trace.map((step, idx) => (
                                <div key={idx} className="flex gap-2">
                                    <span className="text-blue-500 shrink-0">[{step.step}]</span>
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

export default ChatPanel;
