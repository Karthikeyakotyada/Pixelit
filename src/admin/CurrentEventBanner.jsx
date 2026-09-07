import React from 'react';
import { Calendar, MapPin, Users, Settings, Power, Plus, AlertCircle, Eye, ChevronsUpDown, Rocket } from 'lucide-react';

export default function CurrentEventBanner({
  eventSettings,
  totalRegistrations,
  allEvents = [],
  onSelectEvent,
  onActivateEvent,
  onOpenSettings,
  onEndEvent,
  onCreateEvent,
  onOpenHistory,
  isHistoricalMode = false,
  onReturnToCurrent
}) {
  const eventName = eventSettings?.eventName || 'Select an Event';
  const tagline = eventSettings?.tagline || eventSettings?.eventDescription || '';
  const status = eventSettings?.status || 'DRAFT';
  const regStatus = eventSettings?.registrationStatus || 'CLOSED';
  const maxCap = eventSettings?.registrationLimit || 150;
  const count = totalRegistrations ?? (eventSettings?.registeredCount || 0);

  if (isHistoricalMode || status === 'ENDED') {
    return (
      <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-900/40 border border-amber-700/50 rounded-lg text-amber-300">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded bg-amber-900/60 text-amber-300 border border-amber-700/50">
                READ-ONLY HISTORICAL EVENT
              </span>
              <h2 className="text-base font-bold text-zinc-100 font-mono uppercase">{eventName}</h2>
            </div>
            <p className="text-xs text-amber-200/70 mt-0.5">
              Viewing completed event records ({count} registrations / {maxCap} capacity). Settings changes, payment verifications, and check-ins are locked.
            </p>
          </div>
        </div>
        {onReturnToCurrent && (
          <button
            type="button"
            onClick={onReturnToCurrent}
            className="px-3.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-semibold transition-colors shrink-0 cursor-pointer"
          >
            Return to Operations
          </button>
        )}
      </div>
    );
  }

  if (!eventSettings || !eventSettings._id) {
    return (
      <div className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-400">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400">NO EVENT SELECTED</span>
            <p className="text-xs text-zinc-400 mt-0.5">Select an event from the dropdown or create a new event.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onOpenHistory && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              Event History
            </button>
          )}
          <button
            type="button"
            onClick={onCreateEvent}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-950"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Event</span>
          </button>
        </div>
      </div>
    );
  }

  const isDraft = status === 'DRAFT';
  const isOpen = status === 'ACTIVE' && regStatus === 'OPEN';

  return (
    <div className="bg-[#12151c] border border-zinc-800/80 rounded-xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      {/* Event Details */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 min-w-0">
        <div className="flex items-center gap-2.5 shrink-0">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${
            isOpen ? 'bg-emerald-500 animate-pulse' : isDraft ? 'bg-zinc-500' : 'bg-amber-500'
          }`} />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-extrabold tracking-tight text-white font-mono uppercase">{eventName}</h2>

              {allEvents && allEvents.filter(evt => evt.status !== 'ENDED').length > 0 && (
                <div className="relative shrink-0">
                  <select
                    value={eventSettings._id || eventSettings.id || ''}
                    onChange={(e) => onSelectEvent && onSelectEvent(e.target.value)}
                    className="bg-zinc-900/90 hover:bg-zinc-800 text-indigo-200 border border-indigo-500/40 hover:border-indigo-400 text-xs font-mono font-medium rounded-full px-3.5 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer appearance-none pr-8 transition-all shadow-sm"
                    aria-label="Switch Active Event"
                  >
                    {allEvents.filter(evt => evt.status !== 'ENDED').map((evt) => (
                      <option key={evt._id || evt.id} value={evt._id || evt.id} className="bg-[#12151c] text-zinc-100 py-1.5 font-mono">
                        {evt.eventName} ({evt.status})
                      </option>
                    ))}
                  </select>
                  <ChevronsUpDown className="w-3.5 h-3.5 text-indigo-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              )}

              <span className={`px-2 py-0.5 text-[10px] font-mono font-semibold uppercase rounded border ${
                isDraft
                  ? 'bg-zinc-800 text-zinc-300 border-zinc-700'
                  : isOpen
                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/50'
                  : 'bg-amber-950/60 text-amber-300 border-amber-800/50'
              }`}>
                {isDraft ? '● DRAFT' : isOpen ? '● ACTIVE • REG OPEN' : '● ACTIVE • REG CLOSED'}
              </span>
            </div>
            <p className="text-xs text-zinc-400 truncate max-w-md mt-0.5">{tagline || 'No tagline configured'}</p>
          </div>
        </div>

        {(eventSettings?.eventDate || eventSettings?.venue) && (
          <div className="hidden lg:flex items-center gap-3 pl-3 border-l border-zinc-800 text-xs text-zinc-400">
            {eventSettings?.eventDate && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                {eventSettings.eventDate}
              </span>
            )}
            {eventSettings?.venue && (
              <span className="flex items-center gap-1 truncate max-w-[200px]">
                <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                {eventSettings.venue}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Progress & Quick Actions */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end shrink-0 border-t md:border-t-0 border-zinc-800/80 pt-3 md:pt-0">
        <div className="px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800 text-xs font-mono text-zinc-300 flex items-center gap-2">
          <Users className="w-3.5 h-3.5 text-zinc-400" />
          <span>
            <strong className="text-white font-semibold">{count}</strong> / {maxCap} registrations
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isDraft && onActivateEvent && (
            <button
              type="button"
              onClick={onActivateEvent}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-950"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Activate Event</span>
            </button>
          )}

          {onCreateEvent && (
            <button
              type="button"
              onClick={onCreateEvent}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Create a new event"
            >
              <Plus className="w-3.5 h-3.5 text-zinc-400" />
              <span className="hidden xs:inline">Add Event</span>
            </button>
          )}

          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-zinc-400" />
              <span>Settings</span>
            </button>
          )}

          {onEndEvent && status === 'ACTIVE' && (
            <button
              type="button"
              onClick={onEndEvent}
              className="px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/40 text-red-300 border border-red-900/50 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Power className="w-3.5 h-3.5 text-red-400" />
              <span>End Event</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
