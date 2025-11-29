import React, { useState } from 'react';
import ChatUI from './ChatUI';
import Upload from './Upload';
import { MessageSquare, Database, LayoutGrid } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('chat');

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col">
      {/* Header */}
      <header className="glass-panel m-4 p-4 flex justify-between items-center sticky top-4 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-500/20">
            S
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Salez AI</h1>
            <p className="text-xs text-gray-400">Enterprise Agent Assistant</p>
          </div>
        </div>
        
        <nav className="flex gap-2">
          <button 
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'chat' ? 'bg-blue-600 shadow-lg shadow-blue-600/20' : 'hover:bg-white/5 text-gray-400'}`}
          >
            <MessageSquare size={16} />
            Chat Agent
          </button>
          <button 
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'upload' ? 'bg-blue-600 shadow-lg shadow-blue-600/20' : 'hover:bg-white/5 text-gray-400'}`}
          >
            <Database size={16} />
            Knowledge Base
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto p-4 flex flex-col">
        {activeTab === 'chat' ? (
          <div className="flex-1 h-[calc(100vh-140px)]">
            <ChatUI />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <Upload />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
