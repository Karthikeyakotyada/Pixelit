import React from 'react';
import { Rocket, X, AlertCircle } from 'lucide-react';

export default function ActivateEventModal({ isOpen, onClose, onConfirm, eventName, isSubmitting }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#12151c] border border-emerald-900/50 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl space-y-5 p-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-400">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-mono uppercase">Activate Event</h3>
              <p className="text-xs text-zinc-400">Publish to public website & open registration</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-3 text-xs text-zinc-300 font-mono">
          <p>
            Are you sure you want to activate <strong className="text-white font-mono uppercase">{eventName || 'this event'}</strong>?
          </p>
          
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/50 space-y-1 text-[11px] text-emerald-200">
            <div className="flex items-center gap-1.5 font-bold text-emerald-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>ACTIVATION EFFECTS:</span>
            </div>
            <ul className="list-disc list-inside space-y-0.5 text-zinc-300 pt-1">
              <li>Lifecycle status transitions: <strong className="text-emerald-400">DRAFT → ACTIVE</strong></li>
              <li>Registration status opens: <strong className="text-emerald-400">CLOSED → OPEN</strong></li>
              <li>Event immediately becomes visible on the public homepage</li>
              <li>Participants can submit registrations & payment proofs</li>
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold transition-all cursor-pointer shadow-lg shadow-emerald-950 flex items-center gap-1.5 disabled:opacity-50"
          >
            <Rocket className="w-4 h-4" />
            <span>{isSubmitting ? 'Activating...' : 'Confirm Activation'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
