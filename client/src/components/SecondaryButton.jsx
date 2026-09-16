import React from 'react';

export default function SecondaryButton({ children, className = '', disabled, onClick, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`relative inline-flex items-center justify-center p-[1px] rounded-xl overflow-hidden group active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none ${className}`}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {/* Subtle border */}
      <span className="absolute inset-0 bg-white/10 group-hover:bg-white/20 transition-colors duration-300"></span>
      
      {/* Button interior */}
      <span className="relative flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-black group-hover:bg-zinc-900 transition-colors w-full h-full text-zinc-300 group-hover:text-white font-semibold text-sm">
        {children}
      </span>
    </button>
  );
}
