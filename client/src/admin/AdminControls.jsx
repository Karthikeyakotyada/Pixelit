import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Save, 
  Plus, 
  Trash2, 
  QrCode, 
  Power, 
  Lock, 
  Unlock, 
  Upload, 
  Check, 
  Rocket,
  Calendar
} from 'lucide-react';
import { 
  saveEventSettings, 
  closeRegistration, 
  reopenRegistration, 
  addWhatsappGroup, 
  deleteWhatsappGroup,
  uploadQrCode,
  deleteQrCode
} from '../services/eventSettingsService';

export default function AdminControls({ eventSettings, selectedEventId, totalRegistrations = 0, isReadOnly = false, onSettingsChanged, onActivateEvent }) {
  const defaultFormFields = {
    showDepartment: true,
    showYear: true,
    showSection: true,
    showGender: true,
    showResidenceType: true,
    showCollegeName: true
  };

  const [formData, setFormData] = useState({
    eventName: eventSettings?.eventName || '',
    tagline: eventSettings?.tagline || '',
    eventDescription: eventSettings?.eventDescription || '',
    eventDate: eventSettings?.eventDate || '',
    startTime: eventSettings?.startTime || '',
    endTime: eventSettings?.endTime || '',
    venue: eventSettings?.venue || '',
    venueAddress: eventSettings?.venueAddress || '',
    registrationLimit: eventSettings?.registrationLimit || 150,
    feePerMember: eventSettings?.feePerMember || 200,
    registrationMode: eventSettings?.registrationMode || 'SOLO',
    minTeamSize: eventSettings?.minTeamSize || (eventSettings?.registrationMode === 'TEAM' ? 2 : 1),
    maxTeamSize: eventSettings?.maxTeamSize || (eventSettings?.registrationMode === 'TEAM' ? 5 : 1),
    upiId: eventSettings?.upiId || '',
    instructions: eventSettings?.instructions || '',
    formFields: {
      showDepartment: eventSettings?.formFields?.showDepartment !== false,
      showYear: eventSettings?.formFields?.showYear !== false,
      showSection: eventSettings?.formFields?.showSection !== false,
      showGender: eventSettings?.formFields?.showGender !== false,
      showResidenceType: eventSettings?.formFields?.showResidenceType !== false,
      showCollegeName: eventSettings?.formFields?.showCollegeName !== false
    }
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // QR Code upload state
  const [qrFile, setQrFile] = useState(null);
  const [qrPreview, setQrPreview] = useState(null);
  const [isUploadingQr, setIsUploadingQr] = useState(false);

  // New WhatsApp group state
  const [newGroup, setNewGroup] = useState({ name: '', url: '' });

  useEffect(() => {
    if (eventSettings) {
      setFormData({
        eventName: eventSettings.eventName || '',
        tagline: eventSettings.tagline || '',
        eventDescription: eventSettings.eventDescription || '',
        eventDate: eventSettings.eventDate || '',
        startTime: eventSettings.startTime || '',
        endTime: eventSettings.endTime || '',
        venue: eventSettings.venue || '',
        venueAddress: eventSettings.venueAddress || '',
        registrationLimit: eventSettings.registrationLimit || 150,
        feePerMember: eventSettings.feePerMember || 200,
        registrationMode: eventSettings.registrationMode || 'SOLO',
        minTeamSize: eventSettings.minTeamSize || (eventSettings.registrationMode === 'TEAM' ? 2 : 1),
        maxTeamSize: eventSettings.maxTeamSize || (eventSettings.registrationMode === 'TEAM' ? 5 : 1),
        upiId: eventSettings.upiId || '',
        instructions: eventSettings.instructions || '',
        formFields: {
          showDepartment: eventSettings.formFields?.showDepartment !== false,
          showYear: eventSettings.formFields?.showYear !== false,
          showSection: eventSettings.formFields?.showSection !== false,
          showGender: eventSettings.formFields?.showGender !== false,
          showResidenceType: eventSettings.formFields?.showResidenceType !== false,
          showCollegeName: eventSettings.formFields?.showCollegeName !== false
        }
      });
      setQrFile(null);
      setQrPreview(null);
      setNewGroup({ name: '', url: '' });
    }
  }, [eventSettings, selectedEventId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (isReadOnly || !selectedEventId) return;

    const capNum = Number(formData.registrationLimit);
    if (isNaN(capNum) || !Number.isInteger(capNum) || capNum < 1) {
      alert('Capacity Limit must be a positive natural number (1 or greater).');
      return;
    }

    setIsSaving(true);
    try {
      await saveEventSettings(formData, selectedEventId);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      onSettingsChanged();
    } catch (err) {
      alert(err.message || 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseRegistration = async () => {
    if (isReadOnly || !selectedEventId) return;
    try {
      await closeRegistration(selectedEventId);
      onSettingsChanged();
    } catch (err) {
      alert(err.message || 'Failed to close registration');
    }
  };

  const handleReopenRegistration = async () => {
    if (isReadOnly || !selectedEventId) return;
    try {
      await reopenRegistration(selectedEventId);
      onSettingsChanged();
    } catch (err) {
      alert(err.message || 'Failed to reopen registration');
    }
  };

  const handleAddTrack = async (e) => {
    e.preventDefault();
    if (isReadOnly || !selectedEventId || !trackForm.title.trim()) return;

    try {
      await addTrack(selectedEventId, trackForm);
      setIsAddingTrack(false);
      setTrackForm({ title: '', category: '', description: '', price: 200, maxTeamSize: 5 });
      onSettingsChanged();
    } catch (err) {
      alert(err.message || 'Failed to add track');
    }
  };

  const handleUpdateTrack = async (e) => {
    e.preventDefault();
    if (!editingTrack || isReadOnly || !selectedEventId) return;

    try {
      await updateTrack(selectedEventId, editingTrack._id || editingTrack.trackId, editingTrack);
      setEditingTrack(null);
      onSettingsChanged();
    } catch (err) {
      alert(err.message || 'Failed to update track');
    }
  };

  const handleDeleteTrack = async (trackId) => {
    if (isReadOnly || !selectedEventId) return;
    try {
      const res = await deleteTrack(selectedEventId, trackId);
      if (res?.archived) {
        alert('Track has existing registrations. It has been archived so existing registrations remain intact.');
      }
      onSettingsChanged();
    } catch (err) {
      alert(err.message || 'Failed to delete track');
    }
  };

  const handleAddWhatsappGroup = async (e) => {
    e.preventDefault();
    if (isReadOnly || !selectedEventId || !newGroup.name || !newGroup.url) return;
    try {
      await addWhatsappGroup(selectedEventId, newGroup);
      setNewGroup({ name: '', url: '' });
      onSettingsChanged();
    } catch (err) {
      alert(err.message || 'Failed to add WhatsApp group');
    }
  };

  const handleDeleteWhatsappGroup = async (groupId) => {
    if (isReadOnly || !selectedEventId) return;
    try {
      await deleteWhatsappGroup(selectedEventId, groupId);
      onSettingsChanged();
    } catch (err) {
      alert(err.message || 'Failed to delete WhatsApp group');
    }
  };

  const handleQrFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedEventId || isReadOnly) return;

    setQrFile(file);
    setQrPreview(URL.createObjectURL(file));
    setIsUploadingQr(true);
    try {
      await uploadQrCode(selectedEventId, file);
      setQrFile(null);
      setQrPreview(null);
      onSettingsChanged();
    } catch (err) {
      console.error('[AdminControls] QR auto-upload error:', err);
      alert(err.message || 'Failed to upload QR code. Please try clicking "Upload & Publish QR Code" manually.');
    } finally {
      setIsUploadingQr(false);
    }
  };

  const handleUploadQrCode = async () => {
    if (!qrFile || !selectedEventId || isReadOnly) return;
    setIsUploadingQr(true);
    try {
      await uploadQrCode(selectedEventId, qrFile);
      setQrFile(null);
      setQrPreview(null);
      onSettingsChanged();
    } catch (err) {
      alert(err.message || 'Failed to upload QR code');
    } finally {
      setIsUploadingQr(false);
    }
  };

  const handleDeleteQrCode = async () => {
    if (!selectedEventId || isReadOnly) return;
    if (!window.confirm('Remove UPI QR Code for this event?')) return;
    try {
      await deleteQrCode(selectedEventId);
      setQrFile(null);
      setQrPreview(null);
      onSettingsChanged();
    } catch (err) {
      alert(err.message || 'Failed to delete QR code');
    }
  };

  if (!eventSettings) {
    return (
      <div className="p-8 text-center text-zinc-500 font-mono text-xs">
        No event selected. Please select an event to edit settings.
      </div>
    );
  }

  const tracks = eventSettings.tracks || [];
  const status = eventSettings.status || 'DRAFT';
  const regStatus = eventSettings.registrationStatus || 'CLOSED';
  const isDraft = status === 'DRAFT';

  return (
    <div className="space-y-8 max-w-4xl mx-auto">

      {/* SECTION 1: LIVE OPERATIONAL CONTROLS */}
      <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-xl space-y-4">
        <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
          <Power className="w-4 h-4 text-indigo-400" />
          <span>LIVE OPERATIONAL CONTROLS</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Registration Control */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
            <span className="text-xs font-mono font-semibold text-zinc-400 block">Registration Control</span>
            <div className="flex items-center justify-between">
              {isDraft ? (
                <div>
                  <span className="text-xs font-mono font-bold text-zinc-400 block">
                    STATUS: DRAFT (NOT PUBLISHED)
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono block mt-1">
                    Activate event to publish to website & open registrations.
                  </span>
                </div>
              ) : (
                <>
                  <span className={`text-xs font-mono font-bold ${regStatus === 'OPEN' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    STATUS: {regStatus}
                  </span>
                  {!isReadOnly && (
                    regStatus === 'OPEN' ? (
                      <button
                        type="button"
                        onClick={handleCloseRegistration}
                        className="px-3 py-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 border border-amber-800/50 text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Close Registration</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleReopenRegistration}
                        className="px-3 py-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800/50 text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
                      >
                        <Unlock className="w-3.5 h-3.5" />
                        <span>Reopen Registration</span>
                      </button>
                    )
                  )}
                </>
              )}
            </div>
          </div>

          {/* Event Status Control */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
            <span className="text-xs font-mono font-semibold text-zinc-400 block">Event Lifecycle Status</span>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-mono font-bold uppercase ${isDraft ? 'text-zinc-300' : status === 'ACTIVE' ? 'text-emerald-400' : 'text-amber-300'}`}>
                {status}
              </span>

              {isDraft && onActivateEvent && !isReadOnly && (
                <button
                  type="button"
                  onClick={onActivateEvent}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold transition-all cursor-pointer shadow-md shadow-emerald-950 flex items-center gap-1.5"
                >
                  <Rocket className="w-3.5 h-3.5" />
                  <span>Activate Event</span>
                </button>
              )}

              {!isDraft && (
                <span className="text-[11px] text-zinc-500 font-mono">
                  {status === 'ENDED' ? 'Read-only archived' : 'Active configuration'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: EVENT GENERAL CONFIGURATION */}
      <form onSubmit={handleSaveSettings} className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <span>GENERAL EVENT SETTINGS</span>
          </h3>
          {!isReadOnly && (
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs font-mono transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-950 disabled:opacity-50"
            >
              {isSaving ? (
                <span>Saving...</span>
              ) : saveSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Settings</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div>
            <label className="block text-zinc-400 font-semibold mb-1">Event Name *</label>
            <input
              type="text"
              name="eventName"
              disabled={isReadOnly}
              value={formData.eventName}
              onChange={handleInputChange}
              className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
              required
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">Tagline</label>
            <input
              type="text"
              name="tagline"
              disabled={isReadOnly}
              value={formData.tagline}
              onChange={handleInputChange}
              className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>Event Date</span>
            </label>
            <input
              type="date"
              name="eventDate"
              disabled={isReadOnly}
              value={formData.eventDate}
              onChange={handleInputChange}
              className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50 font-mono cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">Venue Name</label>
            <input
              type="text"
              name="venue"
              disabled={isReadOnly}
              value={formData.venue}
              onChange={handleInputChange}
              placeholder="e.g. Main Auditorium"
              className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">Capacity Limit *</label>
            <input
              type="number"
              name="registrationLimit"
              min="1"
              step="1"
              disabled={isReadOnly}
              value={formData.registrationLimit}
              onWheel={(e) => e.target.blur()}
              onKeyDown={(e) => {
                if (['-', '+', '.', 'e', 'E'].includes(e.key)) {
                  e.preventDefault();
                }
              }}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setFormData(prev => ({ ...prev, registrationLimit: val }));
              }}
              className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
              required
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">Fee per Member (₹) *</label>
            <input
              type="number"
              name="feePerMember"
              disabled={isReadOnly}
              value={formData.feePerMember}
              onWheel={(e) => e.target.blur()}
              onChange={handleInputChange}
              className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
              required
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">UPI ID for Payments</label>
            <input
              type="text"
              name="upiId"
              disabled={isReadOnly}
              value={formData.upiId}
              onChange={handleInputChange}
              placeholder="e.g. pixelit@upi"
              className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
            />
          </div>

          {/* REGISTRATION FORM FIELD VISIBILITY CONFIGURATION */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3 md:col-span-2">
            <div className="border-b border-zinc-800/80 pb-2">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                <span>REGISTRATION FORM FIELD VISIBILITY</span>
              </h4>
              <p className="text-[11px] text-zinc-400 font-mono mt-0.5">
                Toggle which participant credential fields show up on the public registration page for this event.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
              {[
                { key: 'showDepartment', label: 'Department', desc: 'Department input (e.g. CSE, ECE)' },
                { key: 'showYear', label: 'Year of Study', desc: 'Year selection dropdown (1st-4th Year)' },
                { key: 'showSection', label: 'Section', desc: 'Section input field' },
                { key: 'showGender', label: 'Gender', desc: 'Gender selection dropdown' },
                { key: 'showResidenceType', label: 'Residence & Hostel Details', desc: 'Hosteller / Day Scholar & Hostel Name/Room' },
                { key: 'showCollegeName', label: 'College Name', desc: 'College Name dropdown & Specify custom' }
              ].map((f) => {
                const isChecked = formData.formFields?.[f.key] !== false;
                return (
                  <label
                    key={f.key}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-zinc-900/90 border-indigo-500/50 text-white'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-500'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span className="text-xs font-mono font-bold block">{f.label}</span>
                      <span className="text-[10px] font-mono text-zinc-400 block">{f.desc}</span>
                    </div>
                    <input
                      type="checkbox"
                      disabled={isReadOnly}
                      checked={isChecked}
                      onChange={(e) => {
                        const val = e.target.checked;
                        setFormData(prev => ({
                          ...prev,
                          formFields: {
                            ...(prev.formFields || {}),
                            [f.key]: val
                          }
                        }));
                      }}
                      className="w-4 h-4 rounded border-zinc-700 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer disabled:opacity-50 shrink-0"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* UPI QR Code Image Uploader */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3 md:col-span-2">
            <div className="flex items-center justify-between">
              <label className="block text-zinc-200 font-semibold font-mono text-xs flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-indigo-400" />
                <span>UPI Payment QR Code Image (Displays on User Registration Page)</span>
              </label>
              {eventSettings.qrCode?.url && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                  ● ACTIVE ON PUBLIC REGISTRATION PAGE
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
              {/* QR Image Preview */}
              <div className="w-28 h-28 rounded-xl border border-zinc-800 bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden relative group shadow-md">
                {qrPreview || eventSettings.qrCode?.url ? (
                  <img
                    src={qrPreview || eventSettings.qrCode.url}
                    alt="UPI QR Code"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-center p-2">
                    <QrCode className="w-8 h-8 text-zinc-400 mx-auto mb-1" />
                    <span className="text-[10px] text-zinc-500 block font-mono">No QR Image</span>
                  </div>
                )}
              </div>

              {/* Upload & Action Controls */}
              <div className="space-y-2 flex-1 w-full text-xs font-mono">
                <input
                  type="file"
                  accept="image/*"
                  disabled={isReadOnly || isUploadingQr}
                  onChange={handleQrFileChange}
                  className="w-full p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs focus:outline-none file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700 cursor-pointer disabled:opacity-50"
                />

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {qrFile && !isReadOnly && (
                    <button
                      type="button"
                      onClick={handleUploadQrCode}
                      disabled={isUploadingQr}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shadow-md shadow-indigo-950"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingQr ? 'Uploading QR Image...' : 'Upload & Publish QR Code'}</span>
                    </button>
                  )}

                  {eventSettings.qrCode?.url && !isReadOnly && (
                    <button
                      type="button"
                      onClick={handleDeleteQrCode}
                      className="px-3 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/60 text-red-300 border border-red-800/50 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove QR Image</span>
                    </button>
                  )}
                </div>

                <p className="text-[11px] text-zinc-400 leading-relaxed pt-1">
                  Selecting and uploading a QR Code image here automatically displays it to attendees in Step 3 (Payment Proof Submission) on the public registration page.
                </p>
              </div>
            </div>
          </div>

          {/* Registration Mode Configuration */}
          <div className="md:col-span-2 p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3 font-mono text-xs">
            <label className="block text-zinc-200 font-semibold">Registration Mode</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isReadOnly}
                onClick={() => setFormData(prev => ({ ...prev, registrationMode: 'SOLO', minTeamSize: 1, maxTeamSize: 1 }))}
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold font-mono transition-all cursor-pointer disabled:opacity-50 ${
                  formData.registrationMode === 'SOLO'
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                SOLO (1 Participant)
              </button>
              <button
                type="button"
                disabled={isReadOnly}
                onClick={() => setFormData(prev => ({
                  ...prev,
                  registrationMode: 'TEAM',
                  minTeamSize: prev.minTeamSize < 2 ? 2 : prev.minTeamSize,
                  maxTeamSize: prev.maxTeamSize < 2 ? 5 : prev.maxTeamSize
                }))}
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold font-mono transition-all cursor-pointer disabled:opacity-50 ${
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
                Solo Event Mode: Registration collects exactly 1 participant per registration.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-zinc-400 font-semibold mb-1">Min Team Size (≥ 2)</label>
                  <input
                    type="number"
                    name="minTeamSize"
                    min="2"
                    disabled={isReadOnly}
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
                    className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 font-semibold mb-1">Max Team Size (≥ Min)</label>
                  <input
                    type="number"
                    name="maxTeamSize"
                    min={formData.minTeamSize || 2}
                    disabled={isReadOnly}
                    value={formData.maxTeamSize}
                    onWheel={(e) => e.target.blur()}
                    onChange={(e) => {
                      const val = Math.max(Number(formData.minTeamSize) || 2, Number(e.target.value) || 2);
                      setFormData(prev => ({ ...prev, maxTeamSize: val }));
                    }}
                    className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-zinc-400 font-semibold mb-1">Event Description</label>
            <textarea
              name="eventDescription"
              rows={3}
              disabled={isReadOnly}
              value={formData.eventDescription}
              onChange={handleInputChange}
              className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
            />
          </div>
        </div>
      </form>

      {/* SECTION 3: WHATSAPP GROUPS */}
      <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-xl space-y-4">
        <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white">WHATSAPP COMMUNICATION GROUPS</h3>

        {!isReadOnly && (
          <form onSubmit={handleAddWhatsappGroup} className="flex gap-2 text-xs font-mono">
            <input
              type="text"
              placeholder="Group Name (e.g. Official WhatsApp Group 1)"
              value={newGroup.name}
              onChange={(e) => setNewGroup(prev => ({ ...prev, name: e.target.value }))}
              className="flex-1 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white"
            />
            <input
              type="url"
              placeholder="https://chat.whatsapp.com/..."
              value={newGroup.url}
              onChange={(e) => setNewGroup(prev => ({ ...prev, url: e.target.value }))}
              className="flex-1 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
            >
              Add Group
            </button>
          </form>
        )}

        <div className="space-y-2">
          {(eventSettings.whatsappGroups || []).map((grp) => (
            <div key={grp._id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between text-xs font-mono">
              <div>
                <span className="font-bold text-white">{grp.name}</span>
                <span className="text-zinc-500 block text-[10px]">{grp.url}</span>
              </div>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => handleDeleteWhatsappGroup(grp._id)}
                  className="p-1.5 text-red-400 hover:bg-zinc-900 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
