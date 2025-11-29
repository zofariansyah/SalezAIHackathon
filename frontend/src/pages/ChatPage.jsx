import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Loader2, Sparkles, ChevronDown, ChevronUp, Search, SlidersHorizontal, MoreVertical, Phone, Video, Image as ImageIcon, X, Download, Paperclip, MessageSquare, Mic } from 'lucide-react';
import { motion as Motion, AnimatePresence } from 'framer-motion';

const ChatPage = () => {
  const [messages, setMessages] = useState([
    { role: 'model', content: 'Halo! Saya Salez AI. Ada yang bisa saya bantu terkait stok, harga, atau informasi produk?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [ws, setWs] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  // WebSocket connection
  useEffect(() => {
    let websocket = null;
    let reconnectTimeout = null;
    
    const connectWebSocket = () => {
      try {
        const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws/chat';
        websocket = new WebSocket(wsUrl);
        
        websocket.onopen = () => {
          console.log('✅ WebSocket connected');
          setIsConnected(true);
          setWs(websocket);
        };
        
        websocket.onclose = () => {
          console.log('❌ WebSocket disconnected');
          setIsConnected(false);
          setWs(null);
          // Reconnect after 3 seconds
          reconnectTimeout = setTimeout(connectWebSocket, 3000);
        };
        
        websocket.onerror = (error) => {
          console.error('⚠️ WebSocket error:', error);
          setIsConnected(false);
        };
        
        websocket.onmessage = (event) => {
          const data = JSON.parse(event.data);
          console.log('📨 Received:', data);
          
          if (data.type === 'chunk') {
            // Update the last message with streaming content
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMsg = newMessages[newMessages.length - 1];
              
              if (lastMsg && lastMsg.role === 'model' && lastMsg.streaming) {
                lastMsg.content = data.full_content;
              } else {
                newMessages.push({
                  role: 'model',
                  content: data.content,
                  streaming: true
                });
              }
              
              return newMessages;
            });
          } else if (data.type === 'complete') {
            // Mark message as complete
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMsg = newMessages[newMessages.length - 1];
              if (lastMsg && lastMsg.streaming) {
                delete lastMsg.streaming;
              }
              return newMessages;
            });
            setLoading(false);
          } else if (data.type === 'error') {
            setMessages(prev => [...prev, {
              role: 'model',
              content: `Error: ${data.error}`
            }]);
            setLoading(false);
          } else if (data.type === 'status') {
            // Agent is processing
            console.log('🤖 Agent status:', data.status);
          }
        };
      } catch (error) {
        console.error('Failed to create WebSocket:', error);
        reconnectTimeout = setTimeout(connectWebSocket, 3000);
      }
    };
    
    connectWebSocket();
    
    return () => {
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
      if (websocket) {
        websocket.close();
      }
    };
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || !ws || !isConnected) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setLoading(true);

    // Check for image generation keywords
    if (currentInput.toLowerCase().includes('generate image') || currentInput.toLowerCase().includes('buatkan gambar')) {
      setIsGeneratingImage(true);
      setGeneratedImage(null);

      // Simulate image generation delay
      setTimeout(() => {
        setGeneratedImage("https://images.unsplash.com/photo-1620712943543-bcc4688e7485?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"); // Mock AI Image
        setIsGeneratingImage(false);
      }, 3000);
    }

    try {
      // Send message via WebSocket
      ws.send(JSON.stringify({
        message: currentInput
      }));
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, { role: 'model', content: "Maaf, terjadi kesalahan." }]);
      setLoading(false);
    }
  };


  return (
    <div className="flex-1 flex flex-col md:flex-row p-4 gap-4">
      {/* Left Column: Chat (50%) */}
      <div className="flex-1 flex flex-col bg-white rounded-[32px] border border-gray-200/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden relative min-h-[calc(100vh-2rem)]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20">
              S
            </div>
            <div>
              <h1 className="font-bold text-gray-900 text-lg">Salez AI</h1>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <p className="text-xs text-gray-500 font-medium">Online • Enterprise Agent</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <button className="p-2 hover:bg-gray-50 rounded-full transition-colors"><MoreVertical size={20} /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 relative">
          {messages.length <= 1 ? (
            <div className="relative h-full flex flex-col justify-between items-center gap-6">
              <div className="absolute inset-0 rounded-[28px] bg-gradient-to-br from-blue-50 via-white to-purple-50" />

              <div className="relative z-10 text-center space-y-3 mt-6">
                <div className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
                  Hi Salez, buy anything in one thing
                </div>
              </div>

              <div className="relative z-10 mt-2 flex items-center justify-center">
                <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-gradient-to-br from-blue-200 to-purple-200 flex items-center justify-center shadow-md">
                  <Bot size={36} className="text-blue-700" />
                </div>
                <Motion.div initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="ml-4">
                  <div className="px-4 py-2 rounded-2xl bg-white shadow-sm border border-gray-200 text-sm text-gray-700">Hey there! Need a boost?</div>
                </Motion.div>
                <Motion.div initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }} className="ml-2">
                  <div className="px-4 py-2 rounded-2xl bg-white shadow-sm border border-gray-200 text-sm text-gray-700">Hey there! Need a boost?</div>
                </Motion.div>
              </div>

              <div className="relative z-10 w-full max-w-3xl mt-auto">
                <div className="rounded-3xl p-4 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-200">
                  <div className="flex items-end gap-2">
                    <button className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100/50 rounded-full">
                      <Paperclip size={18} />
                    </button>
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          sendMessage();
                        }
                      }}
                      placeholder="Initiate a query or send a command to the AI.."
                      className="flex-1 bg-transparent border-none outline-none text-sm p-3 resize-none max-h-32 placeholder-gray-400 text-gray-800"
                      rows={1}
                      style={{ minHeight: '48px' }}
                    />
                    <div className="flex items-center gap-2 pr-1 pb-1">
                      {!input.trim() && (
                        <button className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100/50 rounded-full">
                          <Mic size={18} />
                        </button>
                      )}
                      <button
                        onClick={sendMessage}
                        disabled={loading || !input.trim()}
                        className={`p-3 rounded-full transition-all duration-200 shadow-lg ${input.trim() ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}
                      >
                        {loading ? <Sparkles size={18} className="animate-spin" /> : <Send size={18} />}
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button className="px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs text-gray-600">Attach File</button>
                    <button className="px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs text-gray-600 flex items-center gap-1"><Sparkles size={14} /> Reasoning</button>
                    <button className="px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs text-gray-600 flex items-center gap-1"><ImageIcon size={14} /> Create Image</button>
                    <button className="px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs text-gray-600 flex items-center gap-1"><Search size={14} /> Deep Research</button>
                  </div>
                  
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <AnimatePresence>
                {messages.map((msg, idx) => (
                  <Motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-4 max-w-xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-purple-600 border border-gray-100'}`}>
                      {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                    </div>
                    <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[85%]`}>
                      <div className={`flex items-center gap-2 mb-1 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <span className="text-xs font-bold text-gray-900">{msg.role === 'user' ? 'You' : 'Salez AI'}</span>
                        <span className="text-[10px] text-gray-400">Just now</span>
                      </div>
                      <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'}`}>{msg.content}</div>
                      {msg.trace && msg.trace.length > 0 && (<ReasoningTrace trace={msg.trace} />)}
                    </div>
                  </Motion.div>
                ))}
              </AnimatePresence>
              {loading && (
                <div className="flex gap-4 max-w-xl">
                  <div className="w-8 h-8 rounded-full bg-white text-purple-600 border border-gray-100 flex items-center justify-center shrink-0 shadow-sm">
                    <Loader2 className="animate-spin" size={14} />
                  </div>
                  <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-75"></span>
                      <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-150"></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {messages.length > 1 && (
        <div className="p-4 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto">
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all flex items-end gap-2">
              <button className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors">
                <Sparkles size={20} />
              </button>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Type 'generate image' to create art..."
                className="flex-1 bg-transparent border-none outline-none text-sm py-3 resize-none max-h-32 placeholder-gray-400"
                rows={1}
                style={{ minHeight: '44px' }}
              />

              <button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 active:scale-95"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
        )}
      </div>

      {messages.length > 1 && (
      <div className="w-1/2 bg-gray-900 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>

        <AnimatePresence mode="wait">
          {isGeneratingImage ? (
            <Motion.div
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 z-10"
            >
              <div className="relative">
                <div className="w-20 h-20 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="text-blue-400 animate-pulse" size={24} />
                </div>
              </div>
              <p className="text-blue-200 font-medium animate-pulse">Generating masterpiece...</p>
            </Motion.div>
          ) : generatedImage ? (
            <Motion.div
              key="image"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative w-full h-full p-8 flex items-center justify-center"
            >
              <div className="relative group max-w-full max-h-full shadow-2xl shadow-black/50 rounded-2xl overflow-hidden border border-white/10">
                <img
                  src={generatedImage}
                  alt="Generated Art"
                  className="max-w-full max-h-[80vh] object-contain"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-sm">
                  <button className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-all transform hover:scale-110">
                    <Download size={24} />
                  </button>
                  <button
                    onClick={() => setGeneratedImage(null)}
                    className="p-3 bg-red-500/80 hover:bg-red-600 text-white rounded-full backdrop-blur-md transition-all transform hover:scale-110"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
            </Motion.div>
          ) : (
            <Motion.div
              key="standby"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-6 text-gray-500 z-10"
            >
              <div className="w-24 h-24 rounded-3xl bg-gray-800/50 flex items-center justify-center border border-gray-700/50 shadow-xl rotate-3 transition-transform hover:rotate-0 duration-500">
                <ImageIcon size={40} className="text-gray-600" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-semibold text-gray-300">Media Standby</h3>
                <p className="text-sm text-gray-500 max-w-xs">
                  Ask Salez AI to "generate image" to see magic happen here.
                </p>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
      </div>
      )}
    </div>
  );
};

const ReasoningTrace = ({ trace }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mt-2 w-full">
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
          <Motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 space-y-1.5 text-[10px] text-gray-500 bg-gray-50 p-3 rounded-xl border border-gray-100 font-mono">
              {trace.map((step, idx) => (
                <div key={idx} className="flex gap-2">
                  <span className="text-blue-500 shrink-0 font-bold">[{step.step}]</span>
                  <span>{step.details}</span>
                </div>
              ))}
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatPage;
