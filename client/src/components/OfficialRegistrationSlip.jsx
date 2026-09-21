import React from 'react';
import { ShieldCheck, CheckCircle2, Clock, XCircle } from 'lucide-react';

/**
 * OfficialRegistrationSlip - Unified Registration Receipt & Event Pass Component
 * Used across Admin Portal (RegistrationsTable) and User Registration (VerifyStatus & Success).
 * Designed for print-first A5 / half-A4 style proportion with a clean event pass aesthetic.
 */
export default function OfficialRegistrationSlip({ registration }) {
  if (!registration) return null;

  // Extract & Normalize Data Safely (Supports populated eventId or direct event properties)
  const eventName = registration.eventName || registration.eventId?.eventName || 'Pixelit Conclave';
  const eventDate = registration.eventId?.eventDate || registration.eventDate || 'Upcoming Event';
  const venue = registration.eventId?.venue || registration.venue || '8th Block – Campus Venue';

  const registerNumber = registration.registerNumber || 'N/A';
  const fullName = registration.fullName || registration.leaderName || 'N/A';
  const email = registration.email || registration.leaderEmail || 'N/A';
  const phone = registration.phone || registration.leaderPhone || 'N/A';

  const membersList = Array.isArray(registration.members) ? registration.members : [];
  const isTeamMode = (registration.registrationMode === 'TEAM') ||
    (registration.teamSize && registration.teamSize > 1) ||
    (membersList.length > 0);

  const teamSize = registration.teamSize || (membersList.length > 0 ? membersList.length + 1 : 1);
  const modeLabel = isTeamMode ? `TEAM (${teamSize} Members)` : 'SOLO';

  const defaultTeamName = isTeamMode ? `Team-${registerNumber}` : `Solo-${registerNumber}`;
  const teamName = (registration.teamName && registration.teamName.trim()) ? registration.teamName : defaultTeamName;

  // Dynamic Payment Status Handling
  const paymentStatus = (registration.paymentStatus || registration.payment?.status || 'PENDING').toUpperCase();

  const rawAmount = registration.amountPaid !== undefined
    ? registration.amountPaid
    : (registration.payment?.amountPaid !== undefined ? registration.payment.amountPaid : 0);
  const amountPaid = Number(rawAmount || 0).toFixed(2);

  const transactionId = registration.transactionId || registration.payment?.transactionId || 'N/A';

  // Format Generated / Registration Date
  const rawDate = registration.registeredAt || registration.createdAt || registration.reservedAt;
  const formattedDate = rawDate
    ? new Date(rawDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
    : new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

  return (
    <div className="official-slip-card max-w-[580px] mx-auto bg-white text-slate-900 border-2 border-slate-900 rounded-2xl overflow-hidden shadow-2xl font-sans print:shadow-none print:border-2 print:border-slate-900 print:rounded-xl print:max-w-full print:w-full print:m-0">

      {/* 1. HEADER SECTION */}
      <div className="bg-slate-950 text-white p-5 sm:p-6 border-b-4 border-indigo-600 flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7 text-indigo-400 shrink-0" />
            <h1 className="text-xl sm:text-2xl font-black font-mono tracking-wider text-white uppercase leading-none">
              PIXELIT
            </h1>
          </div>
          <p className="text-xs text-slate-300 font-medium tracking-wide">
            Official Registration Receipt / Event Pass
          </p>
        </div>

        <div className="text-right font-mono shrink-0">
          <div className="inline-block px-3 py-1 bg-indigo-950 border border-indigo-500/50 text-indigo-200 text-xs font-bold rounded-lg tracking-wider">
            REG NO: {registerNumber}
          </div>
          <p className="text-[10px] text-slate-400 font-medium mt-1.5 uppercase tracking-wide">
            Date: {formattedDate}
          </p>
        </div>
      </div>

      {/* BODY CONTENT CONTAINER */}
      <div className="p-5 sm:p-6 space-y-4 sm:space-y-5 bg-white">

        {/* 2. EVENT INFORMATION SECTION (2-Column Layout) */}
        <div className="bg-slate-50 border border-slate-300 rounded-xl p-4 grid grid-cols-2 gap-3 sm:gap-4 text-xs">
          <div>
            <span className="text-[10px] font-mono font-extrabold text-slate-500 uppercase tracking-widest block">
              EVENT NAME
            </span>
            <span className="text-sm sm:text-base font-extrabold text-slate-900 block mt-0.5 uppercase">
              {eventName}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono font-extrabold text-slate-500 uppercase tracking-widest block">
              REGISTRATION MODE
            </span>
            <span className="text-xs font-bold text-indigo-700 font-mono block mt-1 uppercase">
              {modeLabel}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono font-extrabold text-slate-500 uppercase tracking-widest block">
              DATE
            </span>
            <span className="text-xs font-bold text-slate-800 block mt-0.5">
              {eventDate}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono font-extrabold text-slate-500 uppercase tracking-widest block">
              VENUE
            </span>
            <span className="text-xs font-bold text-slate-800 block mt-0.5">
              {venue}
            </span>
          </div>
        </div>

        {/* 3. PARTICIPANT DETAILS SECTION */}
        <div className="border border-slate-300 rounded-xl overflow-hidden bg-white">
          <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-300 flex items-center justify-between">
            <h2 className="text-[11px] font-mono font-extrabold uppercase tracking-widest text-slate-700">
              PARTICIPANT DETAILS
            </h2>
            <span className="text-[10px] font-mono text-slate-500 uppercase">
              Verified Participant
            </span>
          </div>

          <div className="p-4 grid grid-cols-2 gap-3 sm:gap-4 text-xs">
            <div>
              <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">
                PARTICIPANT / LEADER
              </span>
              <span className="font-bold text-slate-900 block mt-0.5 text-sm">
                {fullName}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">
                REGISTER NUMBER
              </span>
              <span className="font-mono font-bold text-slate-900 block mt-0.5 text-sm">
                {registerNumber}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">
                EMAIL
              </span>
              <span className="font-mono text-slate-800 block mt-0.5 break-all">
                {email}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">
                PHONE
              </span>
              <span className="font-mono text-slate-800 block mt-0.5">
                {phone}
              </span>
            </div>

            <div className="col-span-2 pt-1 border-t border-slate-100">
              <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">
                TEAM NAME
              </span>
              <span className="font-bold text-slate-900 block mt-0.5">
                {teamName}
              </span>
            </div>
          </div>

          {/* Optional Team Members Table (Rendered only if team members exist) */}
          {membersList.length > 0 && (
            <div className="border-t border-slate-300 px-4 py-3 bg-slate-50/70 space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-600 block tracking-wider">
                TEAM MEMBERS ({membersList.length})
              </span>
              <div className="border border-slate-300 rounded-lg overflow-hidden bg-white">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 font-mono text-slate-700 text-[10px] uppercase border-b border-slate-300">
                    <tr>
                      <th className="p-2 pl-3">Member Name</th>
                      <th className="p-2">Reg No</th>
                      <th className="p-2">Dept</th>
                      <th className="p-2 pr-3">Year</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {membersList.map((m, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2 pl-3 font-semibold text-slate-900">{m.name || 'N/A'}</td>
                        <td className="p-2 font-mono text-slate-800">{m.registerNumber || 'N/A'}</td>
                        <td className="p-2 text-slate-700">{m.department || 'N/A'}</td>
                        <td className="p-2 pr-3 text-slate-700">{m.year || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* 4. PAYMENT SECTION */}
        <div className="bg-slate-50 border border-slate-300 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-[10px] font-mono font-extrabold text-slate-500 uppercase tracking-widest block mb-1">
              PAYMENT STATUS
            </span>
            {paymentStatus === 'VERIFIED' || paymentStatus === 'APPROVED' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-400 font-mono font-bold text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>✓ VERIFIED</span>
              </span>
            ) : paymentStatus === 'REJECTED' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-rose-100 text-rose-800 border border-rose-400 font-mono font-bold text-xs">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>✕ REJECTED</span>
              </span>
            ) : paymentStatus === 'RESERVED' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-indigo-100 text-indigo-800 border border-indigo-400 font-mono font-bold text-xs">
                <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>SEAT HELD</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-100 text-amber-800 border border-amber-400 font-mono font-bold text-xs">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>PENDING REVIEW</span>
              </span>
            )}
          </div>

          <div className="text-left sm:text-center">
            <span className="text-[10px] font-mono font-extrabold text-slate-500 uppercase tracking-widest block">
              TRANSACTION UTR
            </span>
            <span className="font-mono font-bold text-slate-900 text-xs sm:text-sm block mt-0.5 tracking-wide">
              {transactionId}
            </span>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-[10px] font-mono font-extrabold text-slate-500 uppercase tracking-widest block">
              AMOUNT PAID
            </span>
            <span className="text-base sm:text-lg font-black font-mono text-slate-900 block mt-0.5">
              ₹{amountPaid}
            </span>
          </div>
        </div>

        {/* 5. VENUE & INSTRUCTION SECTION */}
        <div className="border border-indigo-200 bg-indigo-50/60 rounded-xl p-3.5 text-center space-y-1">
          <p className="text-xs font-bold text-slate-900">
            VENUE: <span className="text-indigo-950 font-black uppercase">{venue}</span>
          </p>
          <p className="text-[11px] text-slate-600 font-medium italic">
            Please carry your College ID to the venue.
          </p>
        </div>

        {/* 6. FOOTER SECTION */}
        <div className="pt-3 border-t-2 border-slate-200 flex items-center justify-between text-[10px] font-mono text-slate-500">
          <span className="font-extrabold text-slate-800 tracking-wider">
            PIXELIT
          </span>
          <span className="font-medium">
            GENERATED DATE: {formattedDate}
          </span>
        </div>

      </div>
    </div>
  );
}
