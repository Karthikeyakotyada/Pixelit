import React, { useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Printer, 
  Calendar, 
  ArrowRight, 
  ShieldCheck, 
  SearchCheck,
  Sparkles
} from 'lucide-react';
import DigitalBadge from '../components/DigitalBadge';
import OfficialRegistrationSlip from '../components/OfficialRegistrationSlip';
import { EVENT_DETAILS } from '../services/eventService';

export default function Success() {
  const location = useLocation();

  // Fallback demo registration if accessed directly
  const registration = location.state?.registration || {
    id: "PIX-9142",
    fullName: "Aarav Sharma",
    registerNumber: "22BCE1048",
    email: "aarav.sharma@college.edu",
    phone: "9876543210",
    department: "Computer Science & Engineering (CSE)",
    section: "A",
    year: "3rd Year (Junior)",
    gender: "Male",
    trackId: "hacknova",
    trackTitle: "HackNova 36h",
    participationType: "Solo",
    amountPaid: 399,
    transactionId: "428901239845",
    paymentStatus: "Verified",
  };

  // Celebration confetti
  useEffect(() => {
    try {
      const count = 180;
      confetti({
        origin: { y: 0.7 },
        spread: 80,
        particleCount: count,
        disableForReducedMotion: true
      });
    } catch {
      // Ignore confetti errors if canvas unavailable
    }
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleAddToCalendar = () => {
    const title = encodeURIComponent("Pixelit Conclave");
    const details = encodeURIComponent(`Pixelit - Conclave Pass for ${registration.fullName}. Track: ${registration.trackTitle}. Reg ID: ${registration.id}`);
    const location = encodeURIComponent(EVENT_DETAILS.city);
    const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=20261024T090000Z/20261026T180000Z&details=${details}&location=${location}`;
    window.open(googleCalUrl, '_blank');
  };

  return (
    <div className="min-h-screen pb-24 text-zinc-100 print:bg-white print:text-black print:min-h-0 print:pb-0 print:pt-0 print:m-0 print:overflow-visible">
      {/* Printable Official Slip for Window.print() */}
      <div className="official-slip-printable">
        <OfficialRegistrationSlip registration={registration} />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 print:p-0 print:m-0 print:max-w-none print:w-full">
        {/* Confirmation Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-2xl mx-auto mb-10 print:hidden"
        >
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/20">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <span className="px-3.5 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 shadow-sm">
            Registration Confirmed
          </span>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-3 mb-2">
            You're In, {registration.fullName.split(' ')[0]}!
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300">
            Your registration details and payment UTR <span className="font-mono text-indigo-300 font-bold">{registration.transactionId}</span> have been logged for fast verification.
          </p>
        </motion.div>

        {/* Content Layout: Badge Preview + Actions */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start print:block print:w-full print:m-0">
          {/* Badge Display */}
          <div className="md:col-span-5 flex justify-center print:block print:w-full print:m-0">
            <DigitalBadge registration={registration} />
          </div>

          {/* Details & Actions Card */}
          <div className="md:col-span-7 space-y-6 print:hidden">
            {/* Registration Summary Card */}
            <motion.div 
              whileHover={{ scale: 1.01 }}
              className="p-7 rounded-3xl glass-panel border-gradient-glow space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Confirmed Delegate Credentials</span>
                </span>
                <span className="text-xs font-mono font-bold text-white bg-white/10 px-2.5 py-1 rounded-lg">
                  {registration.id}
                </span>
              </div>

              {/* Aligned Key-Value Pairs */}
              <div className="space-y-3 text-xs">
                <div className="flex items-baseline justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-400 font-medium">Attendee Name</span>
                  <span className="text-white font-bold text-right">{registration.fullName}</span>
                </div>

                <div className="flex items-baseline justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-400 font-medium">Register Number</span>
                  <span className="font-mono text-indigo-300 font-semibold text-right">{registration.registerNumber}</span>
                </div>

                <div className="flex items-baseline justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-400 font-medium">Institutional Email</span>
                  <span className="font-mono text-zinc-300 text-right truncate max-w-[240px]">{registration.email}</span>
                </div>

                <div className="flex items-baseline justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-400 font-medium">Phone Number</span>
                  <span className="font-mono text-zinc-300 text-right">{registration.phone}</span>
                </div>

                <div className="flex items-baseline justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-400 font-medium">Department</span>
                  <span className="text-zinc-300 text-right truncate max-w-[240px]">{registration.department}</span>
                </div>

                <div className="flex items-baseline justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-400 font-medium">Academic Cohort</span>
                  <span className="text-zinc-300 text-right">{registration.year} • Section {registration.section}</span>
                </div>

                <div className="flex items-baseline justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-400 font-medium">Pass Track</span>
                  <span className="text-white font-bold text-right">{registration.trackTitle}</span>
                </div>

                <div className="flex items-baseline justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-400 font-medium">Transaction UTR</span>
                  <span className="font-mono text-zinc-200 text-right">{registration.transactionId}</span>
                </div>

                <div className="flex items-baseline justify-between py-1 pt-1.5">
                  <span className="text-zinc-300 font-medium">Amount Paid</span>
                  <span className="text-emerald-400 font-bold font-mono text-base text-right">₹{Number(registration.amountPaid).toFixed(2)}</span>
                </div>
              </div>

              {/* Check-In Notice */}
              <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-xs text-zinc-300 flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Present this official receipt or your Register Number for on-site check-in.</span>
              </div>
            </motion.div>

            {/* Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={handlePrint}
                className="min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-purple-600 text-white text-xs font-bold font-mono shadow-xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>PRINT / SAVE RECEIPT</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={handleAddToCalendar}
                className="min-h-[48px] px-5 py-3 rounded-2xl glass-panel hover:bg-white/10 text-white text-xs font-bold font-mono border border-white/15 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Calendar className="w-4 h-4 text-indigo-400" />
                <span>ADD TO CALENDAR</span>
              </motion.button>
            </div>

            {/* Self-Service Status Tracker Banner */}
            <div className="p-5 rounded-2xl glass-panel border-gradient-glow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-white block">Track Registration Status</span>
                <span className="text-[11px] text-zinc-400 block mt-0.5">
                  Check your payment verification and pass approval anytime using your Register Number.
                </span>
              </div>
              <Link
                to="/verify-status"
                className="w-full sm:w-auto min-h-[40px] shrink-0 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-1.5"
              >
                <SearchCheck className="w-3.5 h-3.5" />
                <span>Verify Status</span>
              </Link>
            </div>

            <div className="text-center pt-2">
              <Link
                to="/register"
                className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
              >
                <span>Register Another Delegate</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
