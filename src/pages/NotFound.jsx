import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Home, SearchCheck } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16 bg-[#09090b] text-zinc-100">
      <div className="max-w-md w-full text-center">
        {/* Minimalist Compass Icon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: "circOut" }}
          className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 shadow-sm backdrop-blur-md"
        >
          <Compass className="w-8 h-8" />
        </motion.div>

        {/* 404 Status Code Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-400 text-xs font-mono mb-4 shadow-sm backdrop-blur-md">
          <span>Error 404 • Page Not Found</span>
        </div>

        <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
          Lost Your Way?
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mb-8 leading-relaxed">
          The requested address could not be located. You can return to the conclave homepage or look up an existing registration.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Return Home</span>
          </Link>

          <Link
            to="/verify-status"
            className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-medium transition-colors shadow-sm backdrop-blur-md"
          >
            <SearchCheck className="w-4 h-4 text-zinc-400" />
            <span>Verify Status</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
