import React from 'react';
import { Play, Mic, Settings, Share2, MoreVertical } from 'lucide-react';

const MeetingView = () => {
    return (
        <div className="flex-1 flex flex-col h-full bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                <div>
                    <h2 className="font-semibold text-gray-900">Sales Review - Q4 Strategy</h2>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                        <span>9 Jun, 2:29 PM</span>
                        <span>•</span>
                        <span>Red room</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="p-2 hover:bg-gray-50 rounded-lg text-gray-600">
                        <Share2 size={18} />
                    </button>
                    <button className="p-2 hover:bg-gray-50 rounded-lg text-gray-600">
                        <MoreVertical size={18} />
                    </button>
                </div>
            </div>

            {/* Video Area */}
            <div className="flex-1 bg-gray-900 relative group">
                <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                    alt="Meeting"
                    className="w-full h-full object-cover opacity-80"
                />

                {/* Controls Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                    <div className="flex items-center gap-4 text-white">
                        <button className="p-3 bg-white text-black rounded-full hover:bg-gray-200 transition-colors">
                            <Play size={20} fill="currentColor" />
                        </button>
                        <div className="flex-1 h-1 bg-gray-600 rounded-full overflow-hidden">
                            <div className="w-1/3 h-full bg-blue-500 rounded-full"></div>
                        </div>
                        <span className="text-sm font-medium">34:42 / 53:23</span>
                        <button className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                            <Settings size={20} />
                        </button>
                    </div>
                </div>

                {/* Speaker Tag */}
                <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg text-white text-sm flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    Samia Moon
                </div>
            </div>

            {/* Tabs */}
            <div className="p-2 border-t border-gray-100 flex gap-1">
                {['Notes', 'Timeline', 'Comments', 'Clips'].map((tab, i) => (
                    <button
                        key={tab}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${i === 0 ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default MeetingView;
