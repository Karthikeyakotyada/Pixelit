import React from 'react';
import { motion } from 'framer-motion';
import { Check, Rocket, Palette, Terminal, Cpu, Sparkles, Users } from 'lucide-react';

const ICON_MAP = {
  Rocket,
  Palette,
  Terminal,
  Cpu,
  Sparkles
};

export default function TicketPassCard({ track, selected, onSelect }) {
  const IconComponent = ICON_MAP[track.icon] || Sparkles;
  const isSelected = selected === track.id;

  return (
    <motion.div
      whileHover={{ 
        scale: 1.02, 
        rotateX: 2, 
        rotateY: -2,
        transition: { type: "spring", stiffness: 350, damping: 25 }
      }}
      whileTap={{ scale: 0.98 }}
      style={{ transformPerspective: 1000 }}
      onClick={() => onSelect(track.id)}
      className={`relative cursor-pointer rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between overflow-hidden ${
        isSelected
          ? 'bg-white/[0.08] backdrop-blur-2xl border-2 border-indigo-400 shadow-[0_20px_60px_-10px_rgba(99,102,241,0.35)] ring-1 ring-indigo-400/50'
          : 'bg-white/[0.03] hover:bg-white/[0.06] backdrop-blur-2xl border border-white/10 hover:border-white/25 shadow-2xl'
      }`}
    >
      {/* Floating Accent Glow on Active */}
      {isSelected && (
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-indigo-500/25 rounded-full blur-3xl pointer-events-none" />
      )}

      {/* Top Header Row with Asymmetrical Floating Badge */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${track.color} p-[1.5px] shadow-lg shrink-0`}>
              <div className="w-full h-full bg-[#09090b]/80 backdrop-blur-md rounded-[14px] flex items-center justify-center">
                <IconComponent className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase font-bold tracking-widest text-indigo-400">
                {track.category}
              </span>
              <h3 className="text-lg font-bold text-white leading-snug tracking-tight">
                {track.title}
              </h3>
            </div>
          </div>

          {track.badge && (
            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wide bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 whitespace-nowrap shadow-sm">
              {track.badge}
            </span>
          )}
        </div>

        {/* Description */}
        <p className="text-xs text-zinc-300 mb-5 leading-relaxed line-clamp-2">
          {track.description}
        </p>

        {/* Pricing & Team Info with Floating Pill */}
        <div className="py-3.5 border-y border-white/10 my-3 flex items-baseline justify-between">
          <div>
            <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider block">Delegate Fee</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-extrabold text-white font-mono tracking-tight">₹{track.price}</span>
              <span className="text-[11px] text-zinc-400">/ attendee</span>
            </div>
          </div>

          {track.teamAllowed ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-indigo-300 bg-indigo-950/60 px-3 py-1.5 rounded-xl border border-indigo-500/30 shadow-inner">
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-semibold">Teams up to {track.maxTeamSize}</span>
            </span>
          ) : (
            <span className="text-xs text-zinc-300 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 font-medium">
              Solo Delegate
            </span>
          )}
        </div>

        {/* Perks List */}
        <ul className="space-y-2 my-5 text-xs text-zinc-300">
          {track.perks.slice(0, 3).map((perk, idx) => (
            <li key={idx} className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5 text-emerald-400 stroke-[3]" />
              </div>
              <span className="truncate">{perk}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Selection Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="button"
        className={`w-full min-h-[44px] py-2.5 px-4 rounded-2xl font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer mt-1 ${
          isSelected
            ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/30'
            : 'bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-white/15'
        }`}
      >
        <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
          isSelected ? 'border-white bg-white' : 'border-zinc-500'
        }`}>
          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />}
        </span>
        <span>{isSelected ? 'Pass Selected' : 'Choose This Pass'}</span>
      </motion.button>
    </motion.div>
  );
}
