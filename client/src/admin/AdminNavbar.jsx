import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ExternalLink, Download, LogOut, History } from 'lucide-react';
import { exportRegistrationsExcel } from '../services/registrationService';

export default function AdminNavbar({ onLogout, currentEventName, currentEventId, onOpenHistory, isHistoricalMode }) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800 bg-[#09090b]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Admin Brand */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 shrink-0">
              <Shield className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-xs sm:text-sm font-extrabold tracking-tight text-white font-mono truncate">PIXELIT ADMIN</span>
                <span className="hidden xs:inline-block px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-zinc-900 text-zinc-400 border border-zinc-800 shrink-0">
                  Operations Console
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 font-mono truncate hidden sm:block">
                MANAGING: <span className="text-zinc-200 font-semibold">{currentEventName || 'Select an event'}</span>
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onOpenHistory && (
              <button
                type="button"
                onClick={onOpenHistory}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs font-medium transition-colors cursor-pointer"
                title="View completed historical events"
              >
                <History className="w-3.5 h-3.5 text-zinc-400" />
                <span className="hidden xs:inline">Event History</span>
              </button>
            )}

            {currentEventId && (
              <button
                type="button"
                onClick={() => exportRegistrationsExcel(currentEventId)}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-medium transition-colors cursor-pointer"
                title="Export Excel report of event registrations"
              >
                <Download className="w-3.5 h-3.5 text-zinc-400" />
                <span>Export Report</span>
              </button>
            )}

            <Link
              to="/"
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold transition-colors"
              aria-label="Exit to public event portal"
            >
              <span>Public Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-red-500/10 text-zinc-400 hover:text-red-400 border border-zinc-800 hover:border-red-500/30 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
