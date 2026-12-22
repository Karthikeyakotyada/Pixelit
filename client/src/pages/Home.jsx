import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Users,
  ChevronRight,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { getPublicEvents } from '../services/eventService';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';

export default function Home() {
  const navigate = useNavigate();
  const [activeEvents, setActiveEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadEvents = async () => {
      const events = await getPublicEvents();
      if (isMounted) {
        setActiveEvents(events || []);
        setIsLoading(false);
      }
    };
    loadEvents();

    // Auto-refresh every 4 seconds so when a 5-minute held seat expires, seats are freed and button auto re-enables!
    const interval = setInterval(loadEvents, 4000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="relative overflow-hidden text-zinc-100 min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-16 sm:pt-24 pb-16 text-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center justify-center select-none">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center justify-center gap-2.5 px-4 py-1.5 rounded-full glass-panel text-zinc-300 text-xs font-mono mb-6 border-gradient-glow shadow-xl"
        >
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span className="font-semibold text-white">PIXELIT</span>
          <span className="text-zinc-600">•</span>
          <span className="text-indigo-300">Multi-Event Conclave Platform</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white max-w-5xl mx-auto text-center leading-[1.05] mb-6 font-sans drop-shadow-2xl"
        >
          Architecting the Future of <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300">
            Hackathons, Design & Code
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-base sm:text-lg text-zinc-300 max-w-2xl mx-auto text-center mb-10 leading-relaxed"
        >
          Explore active conclaves, register for innovation tracks, and track real-time payment approval status globally.
        </motion.p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md mx-auto">
          <PrimaryButton onClick={() => navigate('/verify-status')} className="w-full sm:w-auto">
            <ShieldCheck className="w-4 h-4 text-indigo-300 mr-2" />
            Verify Registration Status
          </PrimaryButton>
        </div>
      </section>

      {/* Active Events Section */}
      <section id="active-events" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-zinc-800">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              <h2 className="text-2xl font-black text-white font-mono uppercase tracking-tight">UPCOMING & ACTIVE EVENTS</h2>
            </div>
            <p className="text-xs text-zinc-400 mt-1 font-mono">Select an event below to inspect dynamic tracks and register.</p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-3xl bg-zinc-900/60 border border-zinc-800 animate-pulse p-6" />
            ))}
          </div>
        ) : activeEvents.length === 0 ? (
          <div className="p-12 rounded-3xl bg-zinc-900/40 border border-zinc-800 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-zinc-800 flex items-center justify-center text-zinc-400">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white font-mono">NO ACTIVE PUBLIC EVENTS</h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              There are currently no active public events accepting registrations. Check back soon or contact the admin team.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeEvents.map((evt) => {
              const isOpen = evt.registrationStatus === 'OPEN';
              const cap = evt.registrationLimit || 150;
              const count = evt.registeredCount || 0;
              const capPercent = Math.min(100, Math.round((count / cap) * 100));
              const isFull = count >= cap;
              const canRegister = isOpen && !isFull;

              return (
                <motion.div
                  key={evt._id || evt.id}
                  whileHover={{ y: -4 }}
                  className="p-6 rounded-3xl glass-panel border border-zinc-800 hover:border-indigo-500/50 transition-all flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                        !isOpen
                          ? 'bg-red-950/70 text-red-300 border-red-800/50'
                          : isFull
                          ? 'bg-amber-950/70 text-amber-300 border-amber-800/50 animate-pulse'
                          : 'bg-emerald-950/70 text-emerald-300 border-emerald-800/50'
                      }`}>
                        {!isOpen ? '● REGISTRATION CLOSED' : isFull ? '● SEATS FULL (HELD)' : '● REGISTRATION OPEN'}
                      </span>
                      <span className="text-xs font-mono font-bold text-indigo-400">
                        ₹{evt.feePerMember} / member
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold text-white font-mono uppercase tracking-tight">{evt.eventName}</h3>
                    {evt.tagline && <p className="text-xs text-zinc-400 leading-relaxed">{evt.tagline}</p>}

                    <div className="space-y-2 pt-2 text-xs text-zinc-300">
                      {evt.eventDate && (
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          <span>{evt.eventDate}</span>
                        </div>
                      )}
                      {evt.venue && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          <span>{evt.venue}</span>
                        </div>
                      )}
                    </div>

                    {/* Dynamic Tracks pill preview if available */}
                    {evt.tracks && evt.tracks.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[10px] font-mono uppercase text-zinc-500 block mb-1">Available Tracks ({evt.tracks.length}):</span>
                        <div className="flex flex-wrap gap-1.5">
                          {evt.tracks.slice(0, 3).map((t, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[10px] font-mono text-cyan-300">
                              {t.title}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Progress & Register Action */}
                  <div className="space-y-4 pt-4 border-t border-zinc-800/80">
                    <div>
                      <div className="flex justify-between text-[11px] font-mono mb-1 text-zinc-400">
                        <span>Capacity Usage</span>
                        <span className="text-white font-bold">{count} / {cap} ({capPercent}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                        <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all" style={{ width: `${capPercent}%` }} />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canRegister}
                      onClick={() => canRegister && navigate(`/register/${evt._id || evt.id}`)}
                      className={`w-full min-h-[44px] py-2.5 px-4 rounded-2xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 ${
                        canRegister 
                          ? 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer shadow-lg shadow-indigo-950' 
                          : 'bg-zinc-800/80 text-zinc-500 cursor-not-allowed opacity-60 border border-zinc-800'
                      }`}
                    >
                      <span>
                        {!isOpen 
                          ? 'Registration Closed' 
                          : isFull 
                          ? 'Seats Full (Hold Active)' 
                          : 'Select Event & Register'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
