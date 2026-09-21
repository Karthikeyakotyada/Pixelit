import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Calendar, 
  MapPin, 
  Printer, 
  Loader2, 
  Upload, 
  XCircle,
  User,
  Users,
  MessageSquare,
  ExternalLink
} from 'lucide-react';
import { getPublicRegistrationStatus, resubmitPaymentProof } from '../services/registrationService';
import PrintRegistrationSlip from '../components/PrintRegistrationSlip';
import OfficialRegistrationSlip from '../components/OfficialRegistrationSlip';

export default function VerifyStatus() {
  const location = useLocation();
  const [registerNumber, setRegisterNumber] = useState(location.state?.registerNumber || '');
  const [isSearching, setIsSearching] = useState(false);
  const [records, setRecords] = useState(null);
  const [selectedRecordForPrint, setSelectedRecordForPrint] = useState(null);

  // Resubmission State map by reg id
  const [resubmittingId, setResubmittingId] = useState(null);
  const [newTransactionId, setNewTransactionId] = useState('');
  const [newProofFile, setNewProofFile] = useState(null);
  const [resubmitStatus, setResubmitStatus] = useState(null);

  useEffect(() => {
    if (location.state?.registerNumber) {
      handleLookup(location.state.registerNumber);
    }
  }, [location.state]);

  const handleLookup = async (regNoToSearch) => {
    const targetRegNo = (regNoToSearch || registerNumber).trim().toUpperCase();
    if (!targetRegNo) return;

    setIsSearching(true);
    setRecords(null);
    setResubmitStatus(null);

    try {
      const data = await getPublicRegistrationStatus(targetRegNo);
      if (Array.isArray(data) && data.length > 0) {
        setRecords(data);
      } else if (data && !Array.isArray(data)) {
        setRecords([data]);
      } else {
        setRecords([]);
      }
    } catch (err) {
      setRecords([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    handleLookup();
  };

  const handleResubmitProof = async (e, recordId) => {
    e.preventDefault();
    if (!recordId) return;

    if (newTransactionId.trim() && !/^\d{12}$/.test(newTransactionId.trim())) {
      setResubmitStatus({ type: 'error', message: 'Transaction UTR / Ref Number must be exactly 12 digits.' });
      return;
    }

    setResubmittingId(recordId);
    setResubmitStatus(null);

    try {
      const formData = new FormData();
      if (newTransactionId.trim()) {
        formData.append('transactionId', newTransactionId.trim());
      }
      if (newProofFile) {
        formData.append('paymentScreenshot', newProofFile);
      }

      await resubmitPaymentProof(recordId, formData);
      setResubmitStatus({ type: 'success', message: 'New payment proof resubmitted successfully. Status updated to PENDING review.' });
      handleLookup(registerNumber);
    } catch (err) {
      setResubmitStatus({ type: 'error', message: err.message || 'Failed to resubmit payment proof' });
    } finally {
      setResubmittingId(null);
    }
  };

  const handlePrint = (rec) => {
    setSelectedRecordForPrint(rec);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  return (
    <div className="min-h-[85vh] pb-24 pt-8 px-4 sm:px-6 lg:px-8 bg-[#09090b] text-zinc-100 font-sans">
      {/* Hidden Print Container */}
      {selectedRecordForPrint && (
        <div className="official-slip-printable">
          <OfficialRegistrationSlip registration={selectedRecordForPrint} />
        </div>
      )}

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-mono">
            <Search className="w-3.5 h-3.5 text-indigo-400" />
            <span>Participant Status Lookup</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono uppercase">
            REGISTRATION STATUS
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
            Enter your College Register Number to check event registration approval, payment status, and print event passes.
          </p>
        </div>

        {/* Verification Form Card */}
        <form onSubmit={handleSearchSubmit} className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-4 shadow-xl">
          <div>
            <label htmlFor="register-number" className="block text-xs font-mono font-semibold text-zinc-300 uppercase tracking-wider mb-2">
              College Register Number *
            </label>
            <div className="relative">
              <input
                id="register-number"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={11}
                placeholder="e.g. 21000301234"
                value={registerNumber}
                onChange={(e) => setRegisterNumber(e.target.value.replace(/\D/g, '').slice(0, 11))}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-sm text-white uppercase placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSearching || !registerNumber.trim()}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-mono font-bold transition-colors cursor-pointer shadow-lg shadow-indigo-950"
          >
            {isSearching ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Searching Records...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Search Status</span>
              </>
            )}
          </button>
        </form>

        {/* Result Cards */}
        <AnimatePresence mode="wait">
          {records && records.length > 0 && (
            <motion.div
              key="found-list"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-wider">
                Found {records.length} Event Registration{records.length > 1 ? 's' : ''} for Register No: {registerNumber.toUpperCase()}
              </div>

              {records.map((rec) => {
                const pStatus = (rec.paymentStatus || rec.payment?.status || 'PENDING').toUpperCase();
                const isVerified = pStatus === 'VERIFIED';
                const isRejected = pStatus === 'REJECTED';
                const recordId = rec._id || rec.id;

                return (
                  <div
                    key={recordId}
                    className="p-6 sm:p-7 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-5 shadow-2xl"
                  >
                    {/* Event & Team Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800">
                      <div>
                        <span className="text-[10px] font-mono uppercase font-bold text-indigo-400 block tracking-wider">
                          {rec.eventName || 'Pixelit Event'}
                        </span>
                        <h2 className="text-xl font-bold font-mono text-white mt-0.5 uppercase">
                          {rec.teamName || rec.fullName}
                        </h2>
                        <p className="text-xs text-zinc-400 font-mono mt-0.5">
                          Participant / Leader: <strong className="text-zinc-200">{rec.fullName}</strong> ({rec.registerNumber})
                        </p>
                      </div>

                      {/* Status Badge */}
                      <div className="shrink-0">
                        {isVerified ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs font-mono font-bold">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span>PAYMENT VERIFIED</span>
                          </span>
                        ) : isRejected ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/80 border border-rose-800 text-rose-300 text-xs font-mono font-bold">
                            <XCircle className="w-4 h-4 text-rose-400" />
                            <span>PAYMENT REJECTED</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-950/80 border border-amber-800 text-amber-300 text-xs font-mono font-bold">
                            <Clock className="w-4 h-4 text-amber-400" />
                            <span>PENDING REVIEW</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                      <div>
                        <span className="text-[10px] uppercase text-zinc-500 font-bold block">Mode / Team Size</span>
                        <span className="text-zinc-200 block mt-0.5">{rec.teamSize > 1 ? `TEAM (${rec.teamSize} members)` : 'SOLO'}</span>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase text-zinc-500 font-bold block">Amount Paid</span>
                        <span className="text-emerald-400 font-bold text-xs block mt-0.5">₹{Number(rec.amountPaid || 0).toFixed(2)}</span>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase text-zinc-500 font-bold block">Transaction UTR</span>
                        <span className="text-zinc-200 block mt-0.5">{rec.transactionId || 'N/A'}</span>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase text-zinc-500 font-bold block">Event Venue & Date</span>
                        <div className="text-zinc-300 mt-0.5 space-y-0.5">
                          <p className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-zinc-400" />{rec.eventDate || 'Schedule TBA'}</p>
                          <p className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-zinc-400" />{rec.venue || 'Campus Venue'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Official WhatsApp Groups on Status Card */}
                    {rec.whatsappGroups && rec.whatsappGroups.length > 0 && (
                      <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/80 space-y-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                            <MessageSquare className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">OFFICIAL WHATSAPP COMMUNICATION GROUP(S)</h4>
                            <p className="text-[11px] text-emerald-300 font-mono">Join the official group for instant event updates, announcements & support.</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {rec.whatsappGroups.map((grp, idx) => (
                            <a
                              key={idx}
                              href={grp.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[38px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-950 cursor-pointer"
                            >
                              <MessageSquare className="w-4 h-4 text-white" />
                              <span>JOIN {grp.name?.toUpperCase() || 'WHATSAPP GROUP'}</span>
                              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Team Members if applicable */}
                    {rec.members && rec.members.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold flex items-center gap-1">
                          <Users className="w-3 h-3 text-indigo-400" />
                          <span>Team Members ({rec.members.length})</span>
                        </span>
                        <div className="bg-zinc-950 rounded-xl border border-zinc-800 overflow-hidden text-xs font-mono p-3 space-y-1">
                          {rec.members.map((m, idx) => (
                            <div key={idx} className="flex items-center justify-between text-zinc-300 py-0.5 border-b border-zinc-900 last:border-0">
                              <span>{m.name} ({m.registerNumber})</span>
                              <span className="text-zinc-500 text-[10px]">{m.department} • Year {m.year}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Rejection Reason Notice */}
                    {isRejected && (
                      <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/80 space-y-3">
                        <div className="flex items-start gap-2 text-rose-300 text-xs font-mono">
                          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          <div>
                            <strong className="font-bold uppercase">Rejection Reason:</strong>
                            <p className="mt-0.5 text-zinc-200">{rec.rejectionReason || 'Payment proof could not be verified by the admin desk.'}</p>
                          </div>
                        </div>

                        {/* Resubmission Form */}
                        <form onSubmit={(e) => handleResubmitProof(e, recordId)} className="pt-3 border-t border-rose-900/60 space-y-3 font-mono text-xs">
                          <span className="text-white font-bold block uppercase">Resubmit Corrected Payment Proof</span>

                          {resubmitStatus && (
                            <div className={`p-2.5 rounded-lg border ${resubmitStatus.type === 'success' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-rose-950 text-rose-300 border-rose-800'}`}>
                              {resubmitStatus.message}
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={12}
                              placeholder="Updated 12-Digit UTR / Ref No"
                              value={newTransactionId}
                              onChange={(e) => setNewTransactionId(e.target.value.replace(/\D/g, '').slice(0, 12))}
                              className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs font-mono"
                            />
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => setNewProofFile(e.target.files[0])}
                              className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={resubmittingId === recordId}
                            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer flex items-center gap-1.5"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{resubmittingId === recordId ? 'Resubmitting...' : 'Resubmit Proof for Review'}</span>
                          </button>
                        </form>
                      </div>
                    )}

                    {/* Action: Print Official Slip */}
                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-zinc-800">
                      <p className="text-[11px] text-zinc-400 font-mono">
                        {isVerified
                          ? 'Registration is confirmed! Print your official pass.'
                          : 'Awaiting admin verification.'}
                      </p>

                      <button
                        type="button"
                        onClick={() => handlePrint(rec)}
                        className="w-full sm:w-auto min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Print Official Slip</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {records && records.length === 0 && (
            <motion.div
              key="not-found"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-6 sm:p-7 rounded-2xl bg-zinc-900/80 border border-zinc-800 text-center space-y-3 shadow-xl"
            >
              <div className="w-12 h-12 mx-auto rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-400">
                <AlertCircle className="w-6 h-6 text-rose-400" />
              </div>
              <h3 className="text-base font-bold font-mono text-white uppercase">No Registrations Found</h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto font-mono">
                No registration record found for Register No <strong className="text-white">{registerNumber.toUpperCase()}</strong>. Please check your Register Number and try again.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
