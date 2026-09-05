import React from 'react';

export default function PrimaryButton({ children, className = '', disabled, onClick, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`relative inline-flex items-center justify-center p-[1px] rounded-xl overflow-hidden group active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none ${className}`}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {/* Subtle gradient border */}
      <span className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-500 to-blue-600 opacity-70 group-hover:opacity-100 transition-opacity duration-300"></span>
      
      {/* Soft outer glow on hover */}
      <span className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-500 to-blue-600 blur-md opacity-0 group-hover:opacity-50 transition-opacity duration-500"></span>
      
      {/* Button interior */}
      <span className="relative flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-zinc-950/90 group-hover:bg-zinc-900/90 transition-colors w-full h-full text-white font-semibold text-sm">
        {children}
      </span>
    </button>
  );
}
