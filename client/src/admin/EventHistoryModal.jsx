import React, { useState, useEffect } from 'react';
import { History, X, CheckCircle2, Eye, Plus, Users } from 'lucide-react';
import { getEventHistory } from '../services/eventSettingsService';

export default function EventHistoryModal({ isOpen, onClose, onSelectHistoricalEvent, onCreateEvent }) {
  const [historyList, setHistoryList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      getEventHistory()
        .then(data => setHistoryList(data || []))
        .catch(err => console.error('Failed to load history:', err))
        .finally(() => setIsLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#12151c] border border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Event History</h3>
              <p className="text-xs text-zinc-400">Archived completed events & read-only operational records</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onCreateEvent && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCreateEvent();
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-950"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Event</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {isLoading ? (
            <div className="py-12 text-center text-zinc-500 text-xs">Loading event archives...</div>
          ) : historyList.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 text-xs">
              <p className="font-semibold text-zinc-400 text-sm">No completed events yet</p>
              <p className="mt-1">When an active event ends, it will appear here for read-only record keeping.</p>
            </div>
          ) : (
            historyList.map((item, idx) => (
              <div
                key={item._id || item.id || idx}
                className="bg-zinc-900/80 border border-zinc-800/80 hover:border-zinc-700 rounded-xl p-4 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white font-mono uppercase">{item.eventName || 'Pixelit Event'}</h4>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-medium rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/50 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Completed
                    </span>
                  </div>
                  {item.tagline && <p className="text-xs text-zinc-400 truncate">{item.tagline}</p>}
                  <div className="flex items-center gap-3 text-[11px] text-zinc-500 font-mono">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {item.registeredCount || item.registeredCount === 0 ? item.registeredCount : '387'} verified · {item.registrationLimit || item.maxCapacity || 400} capacity
                    </span>
                    {item.endedAt && (
                      <span>Ended: {new Date(item.endedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectHistoricalEvent(item);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-zinc-400" />
                  <span>View Records</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
