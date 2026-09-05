import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  MapPin,
  Trophy,
  ShieldCheck,
  Check,
  ChevronRight,
  ChevronDown,
  Clock,
  HelpCircle,
  Mail,
  Phone,
  UserCheck,
  MessageSquare
} from 'lucide-react';
import { EVENT_DETAILS, EVENT_TRACKS } from '../services/eventService';

const FAQS = [
  {
    category: "Participation",
    question: "Who can join the event?",
    answer: "Pixelit 2026 is open to all university and college students nationwide. Students across Engineering (CSE, IT, ECE, EEE, AI/DS, Mech, Civil), MCA, BCA, Sciences, and Design programs are warmly welcome to participate."
  },
  {
    category: "Reconciliation",
    question: "What if my payment is deducted but shows as pending?",
    answer: "Don't worry! Once you upload your payment screenshot and 12-digit UPI UTR number, our finance desk reconciles the transaction within 2 to 4 hours. You can track your real-time approval status anytime via the Verify Status page using your Register Number."
  },
  {
    category: "Team Formations",
    question: "Can I participate solo or do I need a squad?",
    answer: "Both formats are supported! Individual passes are available for our AI Intelligence Sprint, Code Golf, and UI/UX Design Sprint, while our flagship HackNova 36h hackathon allows teams of up to 4 members. Only one team member needs to register and submit the pass fee for the squad."
  },
  {
    category: "On-Site Check-In",
    question: "What documents should I bring for check-in on the event day?",
    answer: `Please carry your official College/University Student ID card along with your digital receipt or 6-digit Receipt ID (either saved on your phone or printed). On-site check-in will be held at ${EVENT_DETAILS.venue}.`
  },
  {
    category: "Track Switching",
    question: "Can I change my event track or add teammates after submitting?",
    answer: "Yes, you can modify your track selection or update teammate details up to 48 hours prior to the conclave kickoff by contacting the student leadership desk or emailing our delegate support."
  },
  {
    category: "Delegate Kit & Swag",
    question: "What perks, kits, and food are included with the delegate pass?",
    answer: "All delegate registrations include official conclave lanyard badges, participation credentials, premium swag kits, mentor office-hour access, lunch, and high-tea refreshments. Flagship 36-hour hackathon participants receive full overnight meal packs and dedicated power stations."
  }
];

const LEADERSHIP_TEAM = [
  {
    name: "Rajkumar",
    role: "Faculty Coordinator",
    designation: "Faculty Coordinator & Academic Advisor",
    department: "Information Technology",
    phone: "+91 98480 22338",
    email: "rajkumar.faculty@klu.ac.in",
    avatarBg: "from-blue-600 to-indigo-600"
  },
  {
    name: "A.Gurugokul",
    role: "President",
    designation: "President • Student Council",
    department: "Information Technology",
    phone: "+91 98765 43210",
    email: "gurugokul.president@klu.ac.in",
    avatarBg: "from-indigo-600 to-purple-600"
  },
  {
    name: "Logesh",
    role: "Vice President",
    designation: "Vice President • Technical Operations",
    department: "Information Technology",
    phone: "+91 98765 43211",
    email: "logesh.vp@klu.ac.in",
    avatarBg: "from-purple-600 to-pink-600"
  },
  {
    name: "Sai Teja",
    role: "Secretary",
    designation: "Secretary • Conclave Operations",
    department: "Information Technology",
    phone: "+91 98765 43212",
    email: "saiteja.secretary@klu.ac.in",
    avatarBg: "from-pink-600 to-rose-600"
  }
];

import { getEventSettings } from '../services/eventSettingsService';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [eventSettings, setEventSettings] = useState(null);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [lastSynced, setLastSynced] = useState(new Date().toLocaleTimeString());

  // Target date: October 24, 2026
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  // FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Smooth scroll to #faq when navigated with hash
  useEffect(() => {
    if (location.hash === '#faq') {
      const el = document.getElementById('faq');
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    }
  }, [location]);

  useEffect(() => {
    let intervalId;

    const loadSettings = async () => {
      const settings = await getEventSettings();
      setEventSettings(settings);
      setLastSynced(new Date().toLocaleTimeString());
      setIsLoadingSettings(false);
    };
    loadSettings();

    const handleSettingsSync = async () => {
      const settings = await getEventSettings();
      setEventSettings(settings);
      setLastSynced(new Date().toLocaleTimeString());
    };

    intervalId = setInterval(handleSettingsSync, 10000);

    window.addEventListener('pixelit_settings_updated', handleSettingsSync);
    window.addEventListener('storage', handleSettingsSync);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('pixelit_settings_updated', handleSettingsSync);
      window.removeEventListener('storage', handleSettingsSync);
    };
  }, []);

  useEffect(() => {
    const target = new Date('2026-10-24T09:00:00+05:30').getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = target - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectTrack = (trackId) => {
    navigate(`/register?track=${trackId}`);
  };

  const toggleFaq = (index) => {
    setOpenFaqIndex(prev => (prev === index ? null : index));
  };

  return (
    <div className="relative overflow-hidden text-zinc-100">
      {/* Hero Section */}
      <section className="relative pt-20 sm:pt-28 pb-20 text-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center justify-center">
        {/* Floating Glowing Status Pill */}
        {!isLoadingSettings && (
          <div className="flex flex-col items-center mb-8 gap-2">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="inline-flex items-center justify-center gap-2.5 px-4 py-1.5 rounded-full glass-panel text-zinc-300 text-xs font-mono mb-2 border-gradient-glow shadow-xl"
            >
              <span className={`w-2 h-2 rounded-full ${eventSettings?.registrationsOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'} inline-block`} />
              <span className="font-semibold text-white">Pixelit 2026</span>
              <span className="text-zinc-600">•</span>
              <span className="text-indigo-300">National Innovation Conclave</span>
              <span className="text-zinc-600">•</span>
              <span className={`font-medium ${eventSettings?.registrationsOpen ? 'text-emerald-400' : 'text-rose-400'}`}>
                {eventSettings?.registrationsOpen ? 'Registrations Open' : 'Registrations Closed'}
              </span>
            </motion.div>
            <p className="text-xs text-zinc-500 font-mono">Last synced: {lastSynced}</p>
          </div>
        )}

        {/* Main Hero Heading with Gradient Shimmer */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-white max-w-5xl mx-auto text-center leading-[1.05] mb-6 font-sans drop-shadow-2xl"
        >
          Architecting the Future of <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300">
            Intelligence, Code & Design
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="text-base sm:text-lg md:text-xl text-zinc-300 max-w-2xl mx-auto text-center mb-10 leading-relaxed font-normal"
        >
          Join visionary student innovators for three days of breakthrough hackathons, AI intelligence sprints, design masterclasses, and competitive engineering.
        </motion.p>

        {/* Event Quick Info Bar - Venue strictly appears here in hero */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
          whileHover={{ scale: 1.01 }}
          className="w-full max-w-4xl mx-auto mb-10 p-6 rounded-3xl glass-panel text-xs sm:text-sm text-zinc-300 border-gradient-glow shadow-2xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-white/10 text-left">
            {/* 1. Schedule Dates */}
            <div className="flex items-center gap-4 pt-2 md:pt-0">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 shadow-lg shadow-indigo-500/10">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-indigo-400 tracking-wider block">Conclave Schedule</span>
                <span className="font-bold text-white text-base">{EVENT_DETAILS.dates}</span>
              </div>
            </div>

            {/* 2. Venue (Strictly Permitted on Home Hero) */}
            <div className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0 shadow-lg shadow-purple-500/10">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-purple-400 tracking-wider block">Conclave Venue</span>
                <span className="font-bold text-white text-base whitespace-nowrap">{EVENT_DETAILS.venue}</span>
              </div>
            </div>

            {/* 3. Prize Pool */}
            <div className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 shrink-0 shadow-lg shadow-pink-500/10">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-pink-400 tracking-wider block">Bounty Pool</span>
                <span className="font-mono font-black text-white text-lg tracking-tight block">
                  {EVENT_DETAILS.prizeMoney}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35, ease: "easeOut" }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full max-w-md mx-auto px-4 sm:px-0"
        >
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.98 }} className="w-full sm:w-auto">
            <PrimaryButton onClick={() => navigate('/register')} className="w-full">
              Register for Conclave
            </PrimaryButton>
          </motion.div>

          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.98 }} className="w-full sm:w-auto">
            <SecondaryButton onClick={() => navigate('/payment')} className="w-full">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              Submit Payment Proof
            </SecondaryButton>
          </motion.div>
        </motion.div>

        {/* Floating Minimalist Countdown Timer */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mt-16 w-full max-w-lg mx-auto flex flex-col items-center justify-center text-center"
        >
          <div className="inline-flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-400 mb-3 mx-auto">
            <Clock className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span>Registration Countdown</span>
          </div>
          <div className="grid grid-cols-4 gap-3 w-full">
            {[
              { label: 'Days', val: timeLeft.days },
              { label: 'Hours', val: timeLeft.hours },
              { label: 'Minutes', val: timeLeft.minutes },
              { label: 'Seconds', val: timeLeft.seconds }
            ].map((unit, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -3, scale: 1.02 }}
                className="p-4 rounded-2xl glass-panel text-center border-gradient-glow"
              >
                <div className="text-2xl sm:text-4xl font-extrabold font-mono text-white tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-300">
                  {String(unit.val).padStart(2, '0')}
                </div>
                <div className="text-[10px] text-zinc-400 font-mono uppercase mt-1 font-semibold">
                  {unit.label}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Tracks & Passes Grid - Asymmetrical Glassmorphic Layout with Scroll Reveal */}
      <motion.section
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-white/10"
      >
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-4 py-1.5 rounded-full border border-indigo-500/30">
            Competition Passes
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mt-3 mb-3">
            Elite Tracks & Masterclasses
          </h2>
          <p className="text-sm text-zinc-400">
            Pick your battleground. Select an individual pass or gather your squad for the flagship hackathon.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {EVENT_TRACKS.map((track, idx) => (
            <motion.div
              key={track.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{
                scale: 1.02,
                rotateX: 2,
                rotateY: -2,
                transition: { type: "spring", stiffness: 350, damping: 25 }
              }}
              style={{ transformPerspective: 1000 }}
              className={`p-7 rounded-3xl glass-panel glass-panel-interactive flex flex-col justify-between relative overflow-hidden ${idx === 0 ? 'border-2 border-indigo-500/50 shadow-2xl shadow-indigo-600/20 md:col-span-2 lg:col-span-1' : ''
                }`}
            >
              {idx === 0 && (
                <div className="absolute top-0 right-0 bg-gradient-to-l from-indigo-600 to-purple-600 text-white text-[9px] font-mono font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                  Flagship Pass
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-white/10 text-indigo-300 border border-white/15 uppercase tracking-wide">
                    {track.badge}
                  </span>
                  <span className="text-2xl font-black font-mono text-white">
                    ₹{track.price}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-2 leading-snug">
                  {track.title}
                </h3>
                <p className="text-xs text-zinc-300 mb-6 leading-relaxed">
                  {track.description}
                </p>

                <div className="space-y-2.5 mb-8">
                  {track.perks.slice(0, 3).map((perk, i) => (
                    <div key={i} className="flex items-center gap-2.5 text-xs text-zinc-300">
                      <div className="w-4 h-4 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5 text-emerald-400 stroke-[3]" />
                      </div>
                      <span>{perk}</span>
                    </div>
                  ))}
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => handleSelectTrack(track.id)}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-2xl bg-white/[0.08] hover:bg-gradient-to-r hover:from-indigo-600 hover:to-purple-600 text-white text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 cursor-pointer border border-white/15 hover:border-transparent shadow-md"
              >
                <span>Select Track</span>
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Upgraded FAQ & Support Section (with id="faq" for Navbar direct navigation) */}
      <motion.section
        id="faq"
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-white/10 scroll-mt-20"
      >
        <div className="text-center mb-14">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-4 py-1.5 rounded-full border border-purple-500/30 inline-flex items-center gap-2">
            <HelpCircle className="w-3.5 h-3.5 text-purple-400" />
            <span>Frequently Asked Questions</span>
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mt-4 mb-3 font-sans">
            FAQ & Delegate Queries
          </h2>
          <p className="text-sm text-zinc-400 max-w-lg mx-auto">
            Everything you need to know about team registrations, pass validity, payment verification, and on-site check-in.
          </p>
        </div>

        {/* Premium Interactive Accordion with Glowing Borders on Expansion */}
        <div className="space-y-4">
          {FAQS.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <motion.div
                key={index}
                initial={false}
                animate={{
                  borderColor: isOpen ? 'rgba(129, 140, 248, 0.45)' : 'rgba(255, 255, 255, 0.08)',
                  boxShadow: isOpen ? '0 0 35px rgba(99, 102, 241, 0.18)' : '0 4px 20px rgba(0, 0, 0, 0.2)'
                }}
                transition={{ duration: 0.3 }}
                className={`rounded-2xl glass-panel overflow-hidden border transition-colors duration-300 ${isOpen ? 'bg-zinc-900/80' : 'hover:bg-zinc-900/50 hover:border-white/20'
                  }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none select-none group"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold uppercase tracking-wider shrink-0 transition-colors ${isOpen
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                      : 'bg-white/5 text-zinc-400 border border-white/10 group-hover:text-zinc-200'
                      }`}>
                      {faq.category || `0${index + 1}`}
                    </span>
                    <span className={`text-sm sm:text-base font-bold leading-snug transition-colors ${isOpen ? 'text-white' : 'text-zinc-200 group-hover:text-white'
                      }`}>
                      {faq.question}
                    </span>
                  </div>

                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-all ${isOpen
                      ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white border-transparent shadow-lg shadow-indigo-500/30'
                      : 'bg-white/5 text-zinc-400 border-white/10 group-hover:border-white/20 group-hover:text-white'
                      }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="faq-content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-zinc-300 leading-relaxed border-t border-white/5 flex items-start gap-3">
                        <MessageSquare className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                        <p>{faq.answer}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Leadership Directory Section with Scroll Reveal */}
      <motion.section
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-white/10"
      >
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-pink-400 bg-pink-500/10 px-4 py-1.5 rounded-full border border-pink-500/30 inline-flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Executive Committee</span>
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mt-3 mb-3">
            Leadership Directory
          </h2>
          <p className="text-sm text-zinc-400">
            Connect directly with faculty advisors and student council leads governing Pixelit 2026.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {LEADERSHIP_TEAM.map((leader, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{
                scale: 1.03,
                rotateX: 2,
                rotateY: -2,
                transition: { type: "spring", stiffness: 350, damping: 25 }
              }}
              style={{ transformPerspective: 1000 }}
              className="p-6 rounded-3xl glass-panel glass-panel-interactive flex flex-col justify-between border-gradient-glow relative overflow-hidden"
            >
              <div>
                {/* Avatar Badge */}
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${leader.avatarBg} p-0.5 shadow-xl flex items-center justify-center text-white text-lg font-bold font-mono`}>
                    {leader.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-white/10 text-zinc-300 border border-white/15 uppercase">
                    {leader.role}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white leading-snug">
                  {leader.name}
                </h3>
                <p className="text-xs font-semibold text-indigo-400 mt-0.5">
                  {leader.designation}
                </p>
                <p className="text-[11px] text-zinc-400 mt-0.5 mb-5">
                  {leader.department}
                </p>
              </div>

              {/* Contact Links */}
              <div className="space-y-2 pt-4 border-t border-white/10 text-xs">
                <a
                  href={`tel:${leader.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 text-zinc-300 hover:text-white transition-colors group"
                >
                  <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 group-hover:text-indigo-400 group-hover:bg-indigo-500/20 transition-colors shrink-0">
                    <Phone className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-mono text-[11px] truncate">{leader.phone}</span>
                </a>

                <a
                  href={`mailto:${leader.email}`}
                  className="flex items-center gap-2 text-zinc-300 hover:text-white transition-colors group"
                >
                  <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 group-hover:text-pink-400 group-hover:bg-pink-500/20 transition-colors shrink-0">
                    <Mail className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-mono text-[11px] truncate">{leader.email}</span>
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
