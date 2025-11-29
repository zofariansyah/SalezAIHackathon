import React from 'react';
import { LayoutGrid, Briefcase, BarChart2, Users, Settings, LogOut, Search, Bell, Calendar, Database } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
    const menuItems = [
        { id: 'chat', icon: LayoutGrid, label: 'Meetings', path: '/chat' },
        { id: 'upload', icon: Database, label: 'Knowledge Base', path: '/upload' },
        { id: 'deals', icon: Briefcase, label: 'Deals', path: '/deals' },
        { id: 'insights', icon: BarChart2, label: 'Insights', path: '/insights' },
        { id: 'stories', icon: Users, label: 'Stories', path: '/stories' },
    ];

    const secondaryItems = [
        { id: 'search', icon: Search, label: 'Search' },
        { id: 'updates', icon: Bell, label: 'Updates' },
        { id: 'calendar', icon: Calendar, label: 'Calendar' },
    ];

    return (
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
            {/* Logo */}
            <div className="p-6 flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                    S
                </div>
                <div>
                    <h1 className="font-bold text-gray-900">Salez AI</h1>
                    <p className="text-xs text-gray-500">Workspace</p>
                </div>
            </div>

            {/* Main Menu */}
            <div className="px-4 py-2">
                <nav className="space-y-1">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.id}
                            to={item.path}
                            className={({ isActive }) =>
                                `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                                    ? 'bg-blue-50 text-blue-600'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`
                            }
                        >
                            <item.icon size={20} />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
            </div>

            {/* Secondary Menu */}
            <div className="px-4 py-2 mt-4 border-t border-gray-100 pt-6">
                <nav className="space-y-1">
                    {secondaryItems.map((item) => (
                        <button
                            key={item.id}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                        >
                            <item.icon size={20} />
                            {item.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Footer */}
            <div className="mt-auto p-4 border-t border-gray-200">
                <nav className="space-y-1">
                    <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors">
                        <Settings size={20} />
                        Settings
                    </button>
                    <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
                        <LogOut size={20} />
                        Log out
                    </button>
                </nav>
            </div>
        </aside>
    );
};

export default Sidebar;
