import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ title, value, subtitle, icon: Icon, trend }) {
  return (
    <div className="p-4 rounded-xl bg-[#12151c] border border-zinc-800/80 hover:border-zinc-700/80 transition-colors flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
          {title}
        </span>
        {Icon && (
          <div className="w-7 h-7 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 shrink-0">
            <Icon className="w-3.5 h-3.5" />
          </div>
        )}
      </div>

      <div>
        <div className="text-2xl font-extrabold text-white font-mono tracking-tight">
          {value}
        </div>
        {subtitle && (
          <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-zinc-400 font-mono">
            {trend && <span className="font-semibold text-zinc-200">{trend}</span>}
            <span>{subtitle}</span>
          </div>
        )}
      </div>
    </div>
  );
}
