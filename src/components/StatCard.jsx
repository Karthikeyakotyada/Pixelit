import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ title, value, subtitle, icon: Icon, trend }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="p-5 rounded-2xl minimal-card transition-colors flex flex-col justify-between"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
          {title}
        </span>
        {Icon && (
          <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300 shrink-0 shadow-sm backdrop-blur-md">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div>
        <div className="text-2xl font-bold text-white font-mono tracking-tight">
          {value}
        </div>
        {subtitle && (
          <div className="flex items-center gap-1.5 mt-1 text-xs text-zinc-400">
            {trend && <span className="font-medium text-zinc-200">{trend}</span>}
            <span>{subtitle}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
