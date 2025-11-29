import React from 'react';
import Sidebar from './Sidebar';

export default function Layout({ children }) {
    return (
        <div className="flex h-screen bg-white text-slate-900 font-sans overflow-hidden">
            <Sidebar />
            <main className="flex-1 flex flex-col min-w-0 bg-gray-50">
                {children}
            </main>
        </div>
    );
}
