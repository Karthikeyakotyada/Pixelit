import React, { useState } from 'react';
import { AlertTriangle, Power, X } from 'lucide-react';

export default function EndEventModal({ isOpen, onClose, eventName, onConfirmEnd }) {
  const [isEnding, setIsEnding] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsEnding(true);
    setErrorMessage('');
    try {
      await onConfirmEnd();
      onClose();
    } catch (err) {
      console.error('Failed to end event:', err);
      setErrorMessage(err.message || 'Unable to end event. Please try again.');
    } finally {
      setIsEnding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#12151c] border border-red-900/40 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-red-950/30">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-900/40 border border-red-700/50 flex items-center justify-center text-red-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white">End {eventName || 'Event'}?</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isEnding}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-zinc-300 text-sm">
          {errorMessage && (
            <div className="p-3 bg-red-950/60 border border-red-800/80 rounded-lg text-xs text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <p>
            This will close the public registration portal and move <strong className="text-white">{eventName || 'Pixelit 2026'}</strong> to Event History.
          </p>
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-400">
            ✓ All registration, payment, and check-in records will be preserved for record keeping.
          </div>
        </div>

        <div className="px-6 py-4 border-t border-zinc-800 bg-zinc-900/40 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isEnding}
            className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isEnding}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm shadow-red-950 disabled:opacity-50"
          >
            <Power className="w-3.5 h-3.5" />
            <span>{isEnding ? 'Ending Event...' : 'End Event'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
