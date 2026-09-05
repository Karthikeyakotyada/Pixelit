import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileText, 
  Calendar, 
  Phone, 
  Hash, 
  Loader2, 
  Ticket
} from 'lucide-react';
import { verifyRegistrationStatus } from '../services/registrationService';

export default function VerifyStatus() {
  const navigate = useNavigate();
  const [registerNumber, setRegisterNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState({ registerNumber: false, phone: false });
  const [errors, setErrors] = useState({});
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState(null);

  const validate = () => {
    const errs = {};
    if (!registerNumber.trim()) {
      errs.registerNumber = "Register Number is required.";
    } else if (registerNumber.trim().length < 4) {
      errs.registerNumber = "Register Number must be at least 4 characters.";
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone) {
      errs.phone = "Phone Number is required.";
    } else if (cleanPhone.length !== 10) {
      errs.phone = "Enter a valid 10-digit phone number.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setTouched({ registerNumber: true, phone: true });
    if (!validate()) return;

    setIsSearching(true);
    setResult(null);

    setTimeout(() => {
      const match = verifyRegistrationStatus(registerNumber, phone);
      if (match) {
        setResult({ found: true, record: match });
      } else {
        setResult({ found: false });
      }
      setIsSearching(false);
    }, 300);
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return "Date unavailable";
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="min-h-[85vh] pb-24 pt-8 px-4 sm:px-6 lg:px-8 bg-[#09090b] text-zinc-100">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-400 text-xs font-mono mb-3 shadow-sm backdrop-blur-md">
            <Search className="w-3.5 h-3.5 text-zinc-400" />
            <span>Registration Lookup</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-2">
            Verify Registration Status
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
            Check the live approval, pass tier, and verification status for Pixelit 2026.
          </p>
        </div>

        {/* Verification Form Card */}
        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSearch}
          noValidate
          className="p-6 sm:p-7 rounded-2xl minimal-card space-y-4 mb-8"
        >
          {/* Register Number Input */}
          <div>
            <label htmlFor="verify-regno" className="block text-xs font-medium text-zinc-300 uppercase tracking-wider mb-2">
              Register Number / Roll No <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                id="verify-regno"
                type="text"
                placeholder="e.g. 997365244 / 22BCE1048"
                maxLength={14}
                value={registerNumber}
                onChange={(e) => {
                  setRegisterNumber(e.target.value);
                  if (touched.registerNumber) setErrors(prev => ({ ...prev, registerNumber: '' }));
                }}
                onBlur={() => setTouched(prev => ({ ...prev, registerNumber: true }))}
                aria-invalid={touched.registerNumber && !!errors.registerNumber}
                className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl minimal-input font-mono text-sm text-white uppercase placeholder:normal-case placeholder:text-zinc-500 transition-colors ${
                  touched.registerNumber && errors.registerNumber ? 'minimal-input-error' : ''
                }`}
              />
              <Hash className="w-4 h-4 text-zinc-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {touched.registerNumber && errors.registerNumber && (
              <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1 font-sans">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.registerNumber}</span>
              </p>
            )}
          </div>

          {/* Phone Number Input */}
          <div>
            <label htmlFor="verify-phone" className="block text-xs font-medium text-zinc-300 uppercase tracking-wider mb-2">
              Phone Number (10 Digits) <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                id="verify-phone"
                type="tel"
                placeholder="e.g. 9876543210"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (touched.phone) setErrors(prev => ({ ...prev, phone: '' }));
                }}
                onBlur={() => setTouched(prev => ({ ...prev, phone: true }))}
                aria-invalid={touched.phone && !!errors.phone}
                className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl minimal-input font-mono text-sm text-white placeholder:text-zinc-500 transition-colors ${
                  touched.phone && errors.phone ? 'minimal-input-error' : ''
                }`}
              />
              <Phone className="w-4 h-4 text-zinc-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {touched.phone && errors.phone && (
              <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1 font-sans">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.phone}</span>
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSearching}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-50 text-zinc-950 text-xs font-semibold transition-colors cursor-pointer"
            >
              {isSearching ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-zinc-950" />
                  <span>Looking up record...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Check Registration Status</span>
                </>
              )}
            </button>
          </div>
        </motion.form>

        {/* Status Result Card */}
        <AnimatePresence mode="wait">
          {result?.found && (
            <motion.div
              key="found"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-6 sm:p-7 rounded-2xl minimal-card space-y-5"
            >
              {/* Header Status Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800">
                <div>
                  <span className="text-[10px] uppercase font-mono font-medium text-zinc-500 tracking-wider block">
                    Registered Attendee
                  </span>
                  <h2 className="text-xl font-bold text-white mt-0.5">
                    {result.record.fullName}
                  </h2>
                  <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 mt-0.5">
                    <span>REG: {result.record.registerNumber}</span>
                    <span>•</span>
                    <span>ID: {result.record.id}</span>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="shrink-0">
                  {result.record.paymentStatus === 'Verified' ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-950/60 border border-emerald-800/80 text-emerald-400 text-xs font-mono font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>VERIFIED</span>
                    </span>
                  ) : result.record.paymentStatus === 'Rejected' ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-950/60 border border-rose-800/80 text-rose-400 text-xs font-mono font-semibold">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>REJECTED</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-zinc-300 text-xs font-mono font-medium backdrop-blur-md shadow-sm">
                      <Clock className="w-3.5 h-3.5" />
                      <span>PENDING REVIEW</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Registration Meta Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div>
                  <span className="text-[10px] uppercase text-zinc-500 font-medium block">Pass Track</span>
                  <strong className="text-white text-xs block mt-0.5">{result.record.trackTitle}</strong>
                  <span className="text-zinc-400 font-mono">Paid: ₹{Number(result.record.amountPaid || 0).toFixed(2)}</span>
                </div>

                <div>
                  <span className="text-[10px] uppercase text-zinc-500 font-medium block">Department</span>
                  <span className="text-zinc-300 text-xs block mt-0.5 truncate">{result.record.department}</span>
                  <span className="text-zinc-400 font-mono">{result.record.year} • Sec {result.record.section}</span>
                </div>

                <div>
                  <span className="text-[10px] uppercase text-zinc-500 font-medium block">Transaction UTR</span>
                  <span className="font-mono text-zinc-300 text-xs block mt-0.5">{result.record.transactionId || 'N/A'}</span>
                </div>

                <div>
                  <span className="text-[10px] uppercase text-zinc-500 font-medium block">Registration Date</span>
                  <div className="flex items-center gap-1.5 text-zinc-300 text-xs mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span className="font-mono">{formatDateTime(result.record.createdAt)}</span>
                  </div>
                </div>
              </div>

              {/* Action: View Receipt / Badge */}
              <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-[11px] text-zinc-400">
                  {result.record.paymentStatus === 'Verified'
                    ? "Pass validated for on-campus check-in."
                    : "The finance desk is verifying your payment UTR."}
                </p>

                <button
                  type="button"
                  onClick={() => navigate('/success', { state: { registration: result.record } })}
                  className="w-full sm:w-auto min-h-[40px] px-5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  <span>View Official Receipt</span>
                </button>
              </div>
            </motion.div>
          )}

          {result && !result.found && (
            <motion.div
              key="not-found"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-6 sm:p-7 rounded-2xl minimal-card text-center space-y-3"
            >
              <div className="w-12 h-12 mx-auto rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 shadow-sm backdrop-blur-md">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">No Record Found</h3>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto mt-1 leading-relaxed">
                  No delegate registration matches Register Number <strong className="text-zinc-200 font-mono">{registerNumber.toUpperCase()}</strong> and phone ending in <strong className="text-zinc-200 font-mono">{phone.slice(-4)}</strong>.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                <Link
                  to="/register"
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold transition-colors"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Register Now</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setRegisterNumber('');
                    setPhone('');
                    setResult(null);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-medium cursor-pointer transition-colors backdrop-blur-md"
                >
                  Clear & Try Again
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
