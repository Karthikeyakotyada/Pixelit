import React, { useState } from 'react';
import { 
  QrCode, 
  UserCheck, 
  CheckCircle2, 
  Clock, 
  AlertCircle 
} from 'lucide-react';
import { toggleCheckIn } from '../services/registrationService';

export default function CheckInScanner({ registrations, onUpdateList }) {
  const [tokenInput, setTokenInput] = useState('');
  const [activeResult, setActiveResult] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState(null);

  const handleLookup = (e) => {
    e.preventDefault();
    const query = tokenInput.trim().toUpperCase();
    if (!query) return;

    const matched = registrations.find(
      (r) => r.id.toUpperCase() === query || r.registerNumber.toUpperCase() === query
    );

    if (matched) {
      setActiveResult(matched);
      setFeedbackMessage(null);
    } else {
      setActiveResult(null);
      setFeedbackMessage({ type: 'error', text: `No student record found for "${query}".` });
    }
  };

  const handleExecuteCheckIn = () => {
    if (!activeResult) return;
    const { record } = toggleCheckIn(activeResult.id);
    onUpdateList(activeResult.id, 'CHECKIN_TOGGLE', record);
    setActiveResult(record);
    setFeedbackMessage({
      type: 'success',
      text: record.checkedIn 
        ? `Successfully checked in ${record.fullName}!` 
        : `Check-in revoked for ${record.fullName}.`
    });
  };

  const recentCheckIns = registrations
    .filter(r => r.checkedIn)
    .slice(0, 5);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Top Search Desk */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-slate-800 backdrop-blur-xl shadow-xl">
        <div className="text-center max-w-lg mx-auto mb-6">
          <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <QrCode className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Event Entry & Verification Scanner</h3>
          <p className="text-xs text-slate-400 mt-1">
            Type or scan the student's Ticket ID (e.g. <code>PIX-2026-9142</code>) or college Register Number (e.g. <code>22BCE1048</code>).
          </p>
        </div>

        <form onSubmit={handleLookup} className="flex gap-2 max-w-md mx-auto">
          <input
            type="text"
            placeholder="e.g. PIX-2026-9142 or 22BCE1048"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white uppercase font-mono placeholder:normal-case placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            Lookup
          </button>
        </form>

        {feedbackMessage && (
          <div className={`mt-4 p-3 rounded-xl text-xs flex items-center justify-center gap-2 max-w-md mx-auto ${
            feedbackMessage.type === 'error'
              ? 'bg-rose-950/40 border border-rose-500/40 text-rose-300'
              : 'bg-emerald-950/40 border border-emerald-500/40 text-emerald-300'
          }`}>
            {feedbackMessage.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{feedbackMessage.text}</span>
          </div>
        )}
      </div>

      {/* Matched Student Card */}
      {activeResult && (
        <div className="p-6 rounded-3xl bg-slate-900/80 border border-cyan-500/40 shadow-2xl space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                Verified Registration Record
              </span>
              <h4 className="text-xl font-bold text-white mt-1">{activeResult.fullName}</h4>
              <p className="text-xs text-slate-400 font-mono">
                ID: {activeResult.id} • Reg: {activeResult.registerNumber}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                activeResult.paymentStatus === 'Verified'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
              }`}>
                Payment: {activeResult.paymentStatus}
              </span>

              <button
                type="button"
                onClick={handleExecuteCheckIn}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg ${
                  activeResult.checkedIn
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>{activeResult.checkedIn ? 'Revoke Check-In' : 'Grant Entry / Check In'}</span>
              </button>
            </div>
          </div>

          {/* Academic & Pass Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">Department</span>
              <span className="font-semibold text-white block mt-0.5">{activeResult.department}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">Year & Sec</span>
              <span className="font-semibold text-white block mt-0.5">
                {activeResult.year?.split(' ')[0]} • Sec {activeResult.section}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">Pass Track</span>
              <span className="font-semibold text-cyan-400 block mt-0.5">{activeResult.trackTitle}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">Attendance Status</span>
              <span className={`font-semibold block mt-0.5 ${activeResult.checkedIn ? 'text-emerald-400' : 'text-slate-400'}`}>
                {activeResult.checkedIn ? 'Already Checked In' : 'Not Yet Checked In'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Recent Check-Ins List */}
      <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-400" />
          <span>Recently Checked In Attendees</span>
        </h4>

        {recentCheckIns.length === 0 ? (
          <p className="text-xs text-slate-500">No attendees have checked in yet today.</p>
        ) : (
          <div className="space-y-2.5">
            {recentCheckIns.map(r => (
              <div
                key={r.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs"
              >
                <div>
                  <span className="font-bold text-white mr-2">{r.fullName}</span>
                  <span className="text-indigo-400 font-mono text-[11px]">({r.registerNumber})</span>
                  <span className="text-slate-500 block text-[11px]">{r.trackTitle} • {r.department.split('(')[0]}</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-400 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Admitted</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
