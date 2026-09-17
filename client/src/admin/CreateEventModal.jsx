import React, { useState } from 'react';
import { X, Sparkles, AlertCircle, Calendar } from 'lucide-react';

export default function CreateEventModal({ isOpen, onClose, onCreate }) {
  const getTodayISO = () => new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    eventName: '',
    tagline: '',
    eventDescription: '',
    eventDate: getTodayISO(),
    startTime: '',
    endTime: '',
    venue: '',
    venueAddress: '',
    registrationLimit: 150,
    feePerMember: 200,
    registrationMode: 'SOLO',
    minTeamSize: 1,
    maxTeamSize: 1,
    upiId: 'pixelit@upi'
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};
    if (!formData.eventName.trim()) {
      newErrors.eventName = 'Event Name is required.';
    }
    const capNum = Number(formData.registrationLimit);
    if (isNaN(capNum) || !Number.isInteger(capNum) || capNum < 1) {
      newErrors.registrationLimit = 'Capacity limit must be a positive natural number (1 or greater).';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onCreate(formData);
      onClose();
    } catch (err) {
      console.error('Failed to create event:', err);
      setServerError(err.message || 'Failed to create event. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#12151c] border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-950/60 border border-indigo-800/50 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Create Event (DRAFT)</h3>
              <p className="text-xs text-zinc-400">Event is saved in DRAFT state before public activation</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto font-mono text-xs">
          {serverError && (
            <div className="p-3 bg-red-950/60 border border-red-800/80 rounded-lg text-xs text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div>
            <label className="block font-semibold text-zinc-300 mb-1">
              Event Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. HackNova 2026"
              value={formData.eventName}
              onChange={(e) => setFormData(prev => ({ ...prev, eventName: e.target.value }))}
              className={`w-full px-3 py-2 bg-zinc-950 border rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 ${
                errors.eventName ? 'border-red-500/80' : 'border-zinc-800'
              }`}
            />
            {errors.eventName && (
              <p className="text-[11px] text-red-400 mt-1">{errors.eventName}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-zinc-300 mb-1">Tagline</label>
              <input
                type="text"
                placeholder="e.g. 36h Prototype Marathon"
                value={formData.tagline}
                onChange={(e) => setFormData(prev => ({ ...prev, tagline: e.target.value }))}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-zinc-300 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                <span>Event Date</span>
              </label>
              <input
                type="date"
                value={formData.eventDate}
                onChange={(e) => setFormData(prev => ({ ...prev, eventDate: e.target.value }))}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 font-mono cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-zinc-300 mb-1">Venue / Location</label>
            <input
              type="text"
              placeholder="e.g. Main Auditorium, KLU Campus"
              value={formData.venue}
              onChange={(e) => setFormData(prev => ({ ...prev, venue: e.target.value }))}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-zinc-300 mb-1">
                Max Capacity <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={formData.registrationLimit}
                onWheel={(e) => e.target.blur()}
                onKeyDown={(e) => {
                  if (['-', '+', '.', 'e', 'E'].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, '');
                  setFormData(prev => ({ ...prev, registrationLimit: raw }));
                }}
                className={`w-full px-3 py-2 bg-zinc-950 border rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 ${
                  errors.registrationLimit ? 'border-red-500/80' : 'border-zinc-800'
                }`}
              />
              {errors.registrationLimit && (
                <p className="text-[11px] text-red-400 mt-1">{errors.registrationLimit}</p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-zinc-300 mb-1">
                Registration Fee (₹) <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.feePerMember}
                onWheel={(e) => e.target.blur()}
                onChange={(e) => setFormData(prev => ({ ...prev, feePerMember: e.target.value }))}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Registration Mode & Team Configuration */}
          <div className="p-3.5 bg-zinc-950/80 border border-zinc-800 rounded-xl space-y-3">
            <label className="block font-semibold text-zinc-200">Registration Mode</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, registrationMode: 'SOLO', minTeamSize: 1, maxTeamSize: 1 }))}
                className={`flex-1 py-2 px-3 rounded-lg border text-xs font-bold font-mono transition-all cursor-pointer ${
                  formData.registrationMode === 'SOLO'
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                SOLO (1 Participant)
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({
                  ...prev,
                  registrationMode: 'TEAM',
                  minTeamSize: prev.minTeamSize < 2 ? 2 : prev.minTeamSize,
                  maxTeamSize: prev.maxTeamSize < 2 ? 5 : prev.maxTeamSize
                }))}
                className={`flex-1 py-2 px-3 rounded-lg border text-xs font-bold font-mono transition-all cursor-pointer ${
                  formData.registrationMode === 'TEAM'
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                TEAM (Multiple Members)
              </button>
            </div>

            {formData.registrationMode === 'SOLO' ? (
              <p className="text-[11px] text-zinc-400 italic">
                Solo Event: Exactly 1 participant per registration. No team details required.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-zinc-400 text-[11px] font-semibold mb-1">Min Team Size (≥ 2)</label>
                  <input
                    type="number"
                    min="2"
                    value={formData.minTeamSize}
                    onWheel={(e) => e.target.blur()}
                    onChange={(e) => {
                      const val = Math.max(2, Number(e.target.value) || 2);
                      setFormData(prev => ({
                        ...prev,
                        minTeamSize: val,
                        maxTeamSize: Math.max(val, prev.maxTeamSize)
                      }));
                    }}
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 text-[11px] font-semibold mb-1">Max Team Size (≥ Min)</label>
                  <input
                    type="number"
                    min={formData.minTeamSize || 2}
                    value={formData.maxTeamSize}
                    onWheel={(e) => e.target.blur()}
                    onChange={(e) => {
                      const val = Math.max(Number(formData.minTeamSize) || 2, Number(e.target.value) || 2);
                      setFormData(prev => ({ ...prev, maxTeamSize: val }));
                    }}
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block font-semibold text-zinc-300 mb-1">UPI ID for Payments</label>
            <input
              type="text"
              placeholder="e.g. pixelit@upi"
              value={formData.upiId}
              onChange={(e) => setFormData(prev => ({ ...prev, upiId: e.target.value }))}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-zinc-300 mb-1">UPI Payment QR Code Picture (Optional)</label>
            <div className="space-y-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    setFormData(prev => ({ ...prev, qrCodeFile: file }));
                  }
                }}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-300 focus:outline-none file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700 cursor-pointer"
              />
              {formData.qrCodeFile && (
                <div className="flex items-center gap-2 p-2 bg-zinc-950 border border-zinc-800 rounded-lg">
                  <img
                    src={URL.createObjectURL(formData.qrCodeFile)}
                    alt="QR Preview"
                    className="w-16 h-16 object-contain rounded border border-zinc-800 bg-white p-1"
                  />
                  <span className="text-[11px] text-emerald-400 font-mono">
                    ✓ QR Picture selected ({formData.qrCodeFile.name})
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer shadow-sm shadow-indigo-950"
            >
              {isSubmitting ? 'Saving Draft...' : 'Save Draft Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
