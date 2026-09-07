import React from 'react';
import { Shield, CheckCircle, Calendar, MapPin } from 'lucide-react';

export default function PrintRegistrationSlip({ registration }) {
  if (!registration) return null;

  const eventName = registration.eventName || registration.eventId?.eventName || 'Pixelit Event';
  const eventDate = registration.eventId?.eventDate || registration.eventDate || 'Upcoming Event';
  const venue = registration.eventId?.venue || registration.venue || 'Kalasalingam University';
  const registerNumber = registration.registerNumber || 'N/A';
  const paymentStatus = registration.paymentStatus || registration.payment?.status || 'PENDING';
  const amountPaid = registration.amountPaid || registration.payment?.amountPaid || 0;
  const registeredAt = registration.registeredAt ? new Date(registration.registeredAt).toLocaleDateString() : 'N/A';

  return (
    <div className="hidden print:block print:w-full print:m-0 print:p-8 print:bg-white text-slate-900 font-sans">
      <div className="max-w-2xl mx-auto border-2 border-slate-900 rounded-2xl p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-slate-900 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="w-7 h-7 text-indigo-700" />
              <h1 className="text-2xl font-black font-mono tracking-tight text-slate-900 uppercase">PIXELIT CONCLAVE</h1>
            </div>
            <p className="text-sm text-slate-600 font-medium mt-1">Official Event Pass & Registration Receipt</p>
          </div>
          <div className="text-right">
            <div className="inline-block px-3 py-1 bg-slate-900 text-white font-mono font-bold text-sm rounded">
              REG NO: {registerNumber}
            </div>
            <p className="text-xs text-slate-500 mt-1">Date: {registeredAt}</p>
          </div>
        </div>

        {/* Event Details */}
        <div className="bg-slate-100 rounded-xl p-5 border border-slate-300 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs font-mono font-bold text-slate-500 uppercase">EVENT</p>
            <p className="text-base font-bold text-slate-900 mt-0.5">{eventName}</p>
          </div>
          <div>
            <p className="text-xs font-mono font-bold text-slate-500 uppercase">REGISTRATION MODE</p>
            <p className="text-base font-bold text-indigo-700 mt-0.5">{registration.teamSize > 1 ? `TEAM (${registration.teamSize} Members)` : 'SOLO'}</p>
          </div>
          <div className="flex items-center gap-1.5 text-slate-700">
            <Calendar className="w-4 h-4 text-slate-500" />
            <span>{eventDate}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-700">
            <MapPin className="w-4 h-4 text-slate-500" />
            <span>{venue}</span>
          </div>
        </div>

        {/* Participant & Team Info */}
        <div className="space-y-4">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1">
            PARTICIPANT DETAILS
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Lead Participant / Name</p>
              <p className="font-semibold text-slate-900">{registration.fullName}</p>
            </div>
            {registration.teamName && (
              <div>
                <p className="text-xs text-slate-500">Team Name</p>
                <p className="font-semibold text-slate-900">{registration.teamName}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-slate-500">Email</p>
              <p className="font-mono text-slate-800">{registration.email}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Phone</p>
              <p className="font-mono text-slate-800">{registration.phone}</p>
            </div>
          </div>
        </div>

        {/* Members List if Team */}
        {registration.members && registration.members.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1">
              TEAM MEMBERS ({registration.members.length})
            </h3>
            <table className="w-full text-xs text-left border border-slate-200 rounded">
              <thead className="bg-slate-100 font-mono text-slate-700">
                <tr>
                  <th className="p-2">Name</th>
                  <th className="p-2">Register No</th>
                  <th className="p-2">Department</th>
                  <th className="p-2">Year</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {registration.members.map((m, idx) => (
                  <tr key={idx}>
                    <td className="p-2 font-medium">{m.name}</td>
                    <td className="p-2 font-mono">{m.registerNumber}</td>
                    <td className="p-2">{m.department}</td>
                    <td className="p-2">{m.year}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Payment Status Bar */}
        <div className="border-t-2 border-dashed border-slate-300 pt-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-mono font-bold text-slate-500 uppercase">PAYMENT STATUS</p>
            <div className="flex items-center gap-2 mt-1">
              <CheckCircle className={`w-5 h-5 ${paymentStatus === 'VERIFIED' ? 'text-emerald-600' : 'text-amber-600'}`} />
              <span className={`text-base font-bold font-mono ${
                paymentStatus === 'VERIFIED' ? 'text-emerald-700' : 'text-amber-700'
              }`}>
                {paymentStatus}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-mono font-bold text-slate-500 uppercase">AMOUNT PAID</p>
            <p className="text-xl font-bold font-mono text-slate-900">₹{amountPaid}.00</p>
          </div>
        </div>

        {/* Footer Notice */}
        <div className="text-center pt-4 border-t border-slate-200 text-xs text-slate-500 font-mono">
          <p>Present this pass along with your College ID card at the venue desk.</p>
          <p className="mt-0.5 text-[10px] text-slate-400">Generated by Pixelit Operations Console • {new Date().toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}
