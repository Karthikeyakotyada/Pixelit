import React from 'react';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { EVENT_DETAILS } from '../services/eventService';

export default function DigitalBadge({ registration }) {
  if (!registration) return null;

  const formatTimestamp = (isoString) => {
    if (!isoString) return "October 24, 2026, 11:42 AM";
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

  const isVerified = registration.paymentStatus === 'Verified';
  const isRejected = registration.paymentStatus === 'Rejected';

  return (
    <div className="w-full max-w-md mx-auto print:max-w-[400px] print:w-full print:mx-auto">
      {/* Printable Single-Page Minimalist Receipt Card */}
      <div 
        id="conclave-receipt"
        className="print-single-page relative rounded-2xl overflow-hidden bg-white/5 border border-white/10 p-6 sm:p-7 text-zinc-100 font-sans print:bg-white print:text-black print:border print:border-black print:shadow-none print:rounded-none print:p-5 print:max-h-[95vh] print:break-inside-avoid print:page-break-inside-avoid shadow-sm backdrop-blur-md"
      >
        {/* Top Header Section */}
        <div className="text-center pb-3">
          <div className="w-10 h-10 mx-auto mb-2 rounded-full overflow-hidden border border-white/10 p-0.5 bg-white/5 print:hidden shadow-sm backdrop-blur-md">
            <img src="/logo.jpeg" alt="Pixelit Logo" className="w-full h-full object-cover rounded-full" />
          </div>
          
          <h2 className="text-lg font-bold uppercase tracking-wider text-white print:text-black font-sans leading-none">
            {EVENT_DETAILS.name}
          </h2>
          <p className="text-xs text-zinc-400 print:text-black mt-1">
            National Tech, Design & Innovation Conclave
          </p>
          {/* Requirement 4: Venue removed, showing dates only */}
          <p className="text-[11px] text-zinc-500 print:text-gray-700 mt-0.5">
            {EVENT_DETAILS.dates}
          </p>
          <div className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-white/5 text-[10px] font-mono font-medium text-zinc-300 print:bg-gray-100 print:text-black uppercase border border-white/10 print:border-gray-400 shadow-sm backdrop-blur-md">
            OFFICIAL DELEGATE RECEIPT
          </div>
        </div>

        {/* Divider 1 */}
        <div className="border-t border-zinc-800 print:border-gray-300 my-3" />

        {/* Meta Header Information */}
        <div className="space-y-1.5 text-xs print:text-[10px]">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400 print:text-gray-600">Receipt ID:</span>
            <span className="font-mono font-semibold text-white print:text-black">
              {registration.id}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-zinc-400 print:text-gray-600">Issued Date:</span>
            <span className="text-zinc-300 print:text-black font-mono">
              {formatTimestamp(registration.createdAt)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-zinc-400 print:text-gray-600">Status:</span>
            <div className="flex items-center gap-1 font-medium">
              {isVerified ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/80 text-emerald-400 print:border-black print:text-black font-mono text-[10px]">
                  <CheckCircle2 className="w-3 h-3 print:hidden" />
                  <span>VERIFIED</span>
                </span>
              ) : isRejected ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-950/60 border border-rose-800/80 text-rose-400 print:border-black print:text-black font-mono text-[10px]">
                  <AlertCircle className="w-3 h-3 print:hidden" />
                  <span>REJECTED</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-300 print:border-black print:text-black font-mono text-[10px] shadow-sm backdrop-blur-md">
                  <Clock className="w-3 h-3 print:hidden" />
                  <span>PENDING REVIEW</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Divider 2 */}
        <div className="border-t border-zinc-800 print:border-gray-300 my-3" />

        {/* Delegate Information */}
        <div className="space-y-1.5 text-xs print:text-[10px]">
          <div className="text-[10px] font-mono font-medium uppercase tracking-wider text-zinc-500 mb-1">
            Delegate Credentials
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <span className="text-zinc-400 print:text-gray-600">Student Name:</span>
            <span className="font-semibold text-white print:text-black text-right truncate max-w-[220px]">
              {registration.fullName}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <span className="text-zinc-400 print:text-gray-600">Register Number:</span>
            <span className="font-mono font-semibold text-zinc-200 print:text-black text-right">
              {registration.registerNumber}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <span className="text-zinc-400 print:text-gray-600">Email:</span>
            <span className="font-mono text-zinc-300 print:text-black text-right truncate max-w-[210px]">
              {registration.email}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <span className="text-zinc-400 print:text-gray-600">Department:</span>
            <span className="text-zinc-300 print:text-black text-right truncate max-w-[210px]">
              {registration.department ? registration.department.split('(')[0].trim() : 'Engineering'}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <span className="text-zinc-400 print:text-gray-600">Cohort & Section:</span>
            <span className="text-zinc-300 print:text-black text-right">
              {registration.year ? registration.year.split(' ')[0] : 'Year N/A'} • Sec {registration.section || 'A'}
            </span>
          </div>
        </div>

        {/* Divider 3 */}
        <div className="border-t border-zinc-800 print:border-gray-300 my-3" />

        {/* Payment Details */}
        <div className="space-y-1.5 text-xs print:text-[10px]">
          <div className="text-[10px] font-mono font-medium uppercase tracking-wider text-zinc-500 mb-1">
            Transaction Details
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <span className="text-zinc-400 print:text-gray-600">Track:</span>
            <span className="font-semibold text-white print:text-black text-right">
              {registration.trackTitle}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <span className="text-zinc-400 print:text-gray-600">Participation:</span>
            <span className="text-zinc-300 print:text-black text-right">
              {registration.participationType} {registration.teamName ? `(${registration.teamName})` : ''}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <span className="text-zinc-400 print:text-gray-600">Transaction UTR:</span>
            <span className="font-mono text-zinc-200 print:text-black text-right">
              {registration.transactionId || 'N/A'}
            </span>
          </div>
        </div>

        {/* Divider 4 */}
        <div className="border-t border-zinc-800 print:border-black my-3" />

        {/* Grand Total Row */}
        <div className="flex items-baseline justify-between pt-0.5">
          <span className="text-xs uppercase font-medium text-zinc-400 print:text-gray-700">
            Total Amount Paid
          </span>
          <div className="text-xl font-bold font-mono text-white print:text-black">
            ₹{Number(registration.amountPaid || 0).toFixed(2)}
          </div>
        </div>

        {/* Divider 5 */}
        <div className="border-t border-zinc-800 print:border-gray-300 my-3" />

        {/* Footer Note (Requirement 5: QR code and Unique Token string completely removed) */}
        <div className="pt-1 text-center space-y-1">
          <p className="text-[10px] font-medium text-zinc-400 print:text-gray-700">
            {EVENT_DETAILS.institution}
          </p>
          <p className="text-[9px] text-zinc-500 print:text-gray-600">
            Official delegate receipt & proof of registration.
          </p>
        </div>
      </div>
    </div>
  );
}
