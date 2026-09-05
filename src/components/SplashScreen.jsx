import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function SplashScreen({ onComplete }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      key="splash-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(6px)' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#040406] select-none overflow-hidden"
    >
      {/* Cinematic Ambient Atmosphere & Radial Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none flex items-center justify-center">
        {/* Expanding Glowing Iris Ring 1 */}
        <motion.div
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: [0.4, 1.4, 1.2], opacity: [0, 0.6, 0.25] }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          className="absolute w-[350px] h-[350px] rounded-full bg-gradient-to-tr from-indigo-600/30 via-purple-600/30 to-pink-600/20 blur-3xl pointer-events-none"
        />

        {/* Shockwave Iris Pulse Ring 2 */}
        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: [0.3, 1.6], opacity: [0, 0.5, 0] }}
          transition={{ duration: 1.4, delay: 0.2, ease: "easeOut" }}
          className="absolute w-64 h-64 rounded-full border border-indigo-500/30 pointer-events-none"
        />

        {/* Ambient background particle grid */}
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:24px_24px] opacity-30" />
      </div>

      <div className="relative flex flex-col items-center justify-center text-center px-4 z-10">
        {/* Layered Cinematic Circular Logo Reveal */}
        <div className="relative mb-7 flex items-center justify-center">
          {/* Pulsing Iris Glow Aura Behind Logo */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [0.9, 1.15, 1], opacity: [0, 0.8, 0.5] }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute -inset-2 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 blur-lg opacity-50"
          />

          {/* Dynamic Scaling Circular Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.75, rotate: -5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full overflow-hidden p-1 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 shadow-2xl shadow-indigo-500/40 flex items-center justify-center"
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-zinc-950 p-0.5 flex items-center justify-center">
              <img
                src="/logo.jpeg"
                alt="Pixelit Logo"
                className="w-full h-full object-cover rounded-full select-none pointer-events-none"
                loading="eager"
              />
            </div>
          </motion.div>
        </div>

        {/* Cinematic Branding Typography Sequence */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-2 flex flex-col items-center"
        >
          <div className="flex items-center justify-center gap-2.5">
            <h1 className="text-3xl sm:text-4xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-zinc-200 font-sans drop-shadow-lg">
              PIXELIT
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm shadow-indigo-500/20">
              2026
            </span>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-xs text-zinc-400 font-medium tracking-wide max-w-xs sm:max-w-sm"
          >
            National Tech, Design & Innovation Conclave
          </motion.p>
        </motion.div>

        {/* Illuminated Glowing Beam Progress Indicator */}
        <div className="w-40 sm:w-48 h-[2px] bg-white/10 rounded-full mt-8 overflow-hidden relative shadow-inner">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-400 to-pink-500 origin-left rounded-full shadow-[0_0_12px_rgba(168,85,247,0.8)]"
          />
        </div>
      </div>
    </motion.div>
  );
}
