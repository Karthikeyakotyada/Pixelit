import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sliders, 
  Users, 
  IndianRupee, 
  Save, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck
} from 'lucide-react';
import { 
  getEventSettings, 
  saveEventSettings, 
  resetEventSettings,
  DEFAULT_EVENT_SETTINGS
} from '../services/eventSettingsService';

export default function AdminControls({ totalRegistrations = 0, onSettingsChanged }) {
  const [settings, setSettings] = useState(DEFAULT_EVENT_SETTINGS);
  const [registrationsOpen, setRegistrationsOpen] = useState(DEFAULT_EVENT_SETTINGS.registrationsOpen);
  const [maxCapacity, setMaxCapacity] = useState(DEFAULT_EVENT_SETTINGS.maxCapacity);
  const [registrationFee, setRegistrationFee] = useState(DEFAULT_EVENT_SETTINGS.registrationFee);
  const [showSavedToast, setShowSavedToast] = useState(false);

  // Sync state if settings change externally
  useEffect(() => {
    const loadInitialSettings = async () => {
      const current = await getEventSettings();
      setSettings(current);
      setRegistrationsOpen(current.registrationsOpen);
      setMaxCapacity(current.maxCapacity);
      setRegistrationFee(current.registrationFee);
    };
    
    loadInitialSettings();

    const handleSettingsUpdate = async (e) => {
      const current = e?.detail || await getEventSettings();
      setSettings(current);
      setRegistrationsOpen(current.registrationsOpen);
      setMaxCapacity(current.maxCapacity);
      setRegistrationFee(current.registrationFee);
    };

    window.addEventListener('pixelit_settings_updated', handleSettingsUpdate);
    window.addEventListener('storage', handleSettingsUpdate);
    return () => {
      window.removeEventListener('pixelit_settings_updated', handleSettingsUpdate);
      window.removeEventListener('storage', handleSettingsUpdate);
    };
  }, []);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    const updated = await saveEventSettings({
      registrationsOpen,
      maxCapacity: Math.max(1, Number(maxCapacity) || 1),
      registrationFee: Math.max(0, Number(registrationFee) || 0)
    });
    setSettings(updated);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
    if (onSettingsChanged) onSettingsChanged(updated);
  };

  const handleReset = () => {
    if (window.confirm("Reset all event controls and capacity back to system defaults?")) {
      const reset = resetEventSettings();
      setSettings(reset);
      setRegistrationsOpen(reset.registrationsOpen);
      setMaxCapacity(reset.maxCapacity);
      setRegistrationFee(reset.registrationFee);
      setShowSavedToast(true);
      setTimeout(() => setShowSavedToast(false), 3000);
      if (onSettingsChanged) onSettingsChanged(reset);
    }
  };

  const isSoldOut = totalRegistrations >= maxCapacity;
  const capacityPercent = Math.min(100, Math.round((totalRegistrations / maxCapacity) * 100)) || 0;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      <AnimatePresence>
        {showSavedToast && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-medium">
                Event configuration successfully saved to localStorage and synchronized in real-time.
              </span>
            </div>
            <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">
              Broadcasted
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Main Controls Form */}
        <div className="lg:col-span-2 rounded-3xl glass-panel border border-white/10 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  Event Registration Controls
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Manage live attendee intake, gate capacity limits, and pricing parameters.
                </p>
              </div>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-400">
              <ShieldCheck className="w-3 h-3 text-indigo-400" />
              <span>Admin Authority</span>
            </span>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            {/* Control 1: Registration Toggle Switch */}
            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-white">
                    Registration Portal Status
                  </span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    registrationsOpen 
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}>
                    {registrationsOpen ? "OPEN & ACTIVE" : "PAUSED / CLOSED"}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 max-w-md">
                  When toggled OFF, visitors navigating to <code className="text-indigo-300 font-mono">/register</code> are shown the "Registrations Currently Closed" screen.
                </p>
              </div>

              {/* Interactive Switch Component */}
              <button
                type="button"
                onClick={async () => {
                  const newState = !registrationsOpen;
                  setRegistrationsOpen(newState);
                  const updated = await saveEventSettings({
                    registrationsOpen: newState,
                    maxCapacity: Math.max(1, Number(maxCapacity) || 1),
                    registrationFee: Math.max(0, Number(registrationFee) || 0)
                  });
                  setSettings(updated);
                  setShowSavedToast(true);
                  setTimeout(() => setShowSavedToast(false), 3000);
                  if (onSettingsChanged) onSettingsChanged(updated);
                }}
                className={`w-14 h-8 rounded-full transition-colors relative p-1 cursor-pointer focus:outline-none shrink-0 ${
                  registrationsOpen 
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/30' 
                    : 'bg-zinc-800 border border-zinc-700'
                }`}
                aria-label="Toggle registrations status"
              >
                <motion.div
                  animate={{ x: registrationsOpen ? 24 : 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center text-zinc-900"
                >
                  {registrationsOpen ? (
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-zinc-400" />
                  )}
                </motion.div>
              </button>
            </div>

            {/* Control 2: Maximum Registration Capacity */}
            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-400" />
                    <label htmlFor="max-capacity-input" className="text-xs font-bold uppercase tracking-wider text-white cursor-pointer">
                      Maximum Registration Capacity
                    </label>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Hard ceiling for attendee enrollment before automatic "Sold Out" lock triggers.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id="max-capacity-input"
                    type="number"
                    min="1"
                    max="5000"
                    value={maxCapacity}
                    onChange={(e) => setMaxCapacity(Math.max(1, parseInt(e.target.value) || 0))}
                    className="w-28 px-3 py-2 rounded-xl bg-zinc-900/90 border border-white/15 text-white font-mono text-sm text-right focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                  <span className="text-xs text-zinc-400 font-mono">Seats</span>
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/5">
                <span className="text-[11px] font-mono text-zinc-500 mr-1">Quick Presets:</span>
                {[5, 100, 250, 500, 750, 1000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setMaxCapacity(preset)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                      maxCapacity === preset 
                        ? 'bg-indigo-600 text-white font-bold' 
                        : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {preset === 5 ? '5 (Test Sold-Out)' : preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Control 3: Registration Fee */}
            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-pink-400" />
                    <label htmlFor="reg-fee-input" className="text-xs font-bold uppercase tracking-wider text-white cursor-pointer">
                      Base Registration Fee
                    </label>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Standard baseline registration fee used across single pass configurations.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400 font-mono">₹</span>
                  <input
                    id="reg-fee-input"
                    type="number"
                    min="0"
                    max="10000"
                    step="10"
                    value={registrationFee}
                    onChange={(e) => setRegistrationFee(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-28 px-3 py-2 rounded-xl bg-zinc-900/90 border border-white/15 text-white font-mono text-sm text-right focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                  />
                  <span className="text-xs text-zinc-400 font-mono">INR</span>
                </div>
              </div>

              {/* Quick Fee Presets */}
              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/5">
                <span className="text-[11px] font-mono text-zinc-500 mr-1">Fee Presets:</span>
                {[0, 199, 249, 299, 399, 499].map((fee) => (
                  <button
                    key={fee}
                    type="button"
                    onClick={() => setRegistrationFee(fee)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                      registrationFee === fee 
                        ? 'bg-pink-600 text-white font-bold' 
                        : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {fee === 0 ? 'Free (₹0)' : `₹${fee}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions Toolbar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/10 text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Defaults</span>
              </button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold uppercase tracking-wider font-mono shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Event Settings</span>
              </motion.button>
            </div>
          </form>
        </div>

        {/* Right 1 Col: Live Capacity Diagnostics Card */}
        <div className="space-y-6">
          <div className="rounded-3xl glass-panel border border-white/10 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                Live Capacity Meter
              </h4>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                isSoldOut 
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' 
                  : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
              }`}>
                {isSoldOut ? "SOLD OUT" : `${100 - capacityPercent}% Available`}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-400">Total Enrolled:</span>
                <span className="text-white font-bold">{totalRegistrations} delegates</span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-400">Max Capacity Cap:</span>
                <span className="text-white font-bold">{maxCapacity} seats</span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-400">Remaining Slots:</span>
                <span className={`font-bold ${isSoldOut ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {Math.max(0, maxCapacity - totalRegistrations)} slots
                </span>
              </div>

              {/* Visual Progress Bar */}
              <div className="w-full h-3 bg-zinc-900 rounded-full overflow-hidden p-0.5 border border-white/10 mt-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${capacityPercent}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    isSoldOut 
                      ? 'bg-rose-500' 
                      : capacityPercent > 80 
                      ? 'bg-amber-500' 
                      : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'
                  }`}
                />
              </div>
            </div>

            {isSoldOut && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <span>
                  Sold out threshold active! New attendees attempting registration will be blocked.
                </span>
              </div>
            )}

            {!registrationsOpen && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <span>
                  Registrations are manually paused. The public registration page is currently displaying the closed empty state.
                </span>
              </div>
            )}

            <div className="pt-3 border-t border-white/5 text-[11px] text-zinc-500 space-y-1 font-mono">
              <div>Storage Key: pixelit_event_settings</div>
              <div>Last Synced: {settings.updatedAt ? new Date(settings.updatedAt).toLocaleTimeString() : 'Current session'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
