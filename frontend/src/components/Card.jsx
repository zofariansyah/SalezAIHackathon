import React from 'react';

export default function Card({ children, className = '', ...props }) {
    return (
        <div
            className={`
        bg-slate-800/50 backdrop-blur-xl 
        border border-white/10 
        rounded-xl shadow-xl 
        ${className}
      `}
            {...props}
        >
            {children}
        </div>
    );
}
