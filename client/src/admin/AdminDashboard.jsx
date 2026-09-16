import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Ticket, 
  Table as TableIcon, 
  BarChart3, 
  Sliders, 
  RefreshCw,
  AlertTriangle,
  Check,
  Plus,
  Layers,
  Sparkles
} from 'lucide-react';
import AdminNavbar from './AdminNavbar';
import RegistrationsTable from './RegistrationsTable';
import AnalyticsView from './AnalyticsView';
import AdminControls from './AdminControls';
import StatCard from '../components/StatCard';
import AdminLogin from './AdminLogin';
import CurrentEventBanner from './CurrentEventBanner';
import CreateEventModal from './CreateEventModal';
import EndEventModal from './EndEventModal';
import EventHistoryModal from './EventHistoryModal';
import ActivateEventModal from './ActivateEventModal';
import { getRegistrations, getDashboardStats } from '../services/registrationService';
import { getEventSettings, createEvent, activateEvent, endCurrentEvent, getAllEvents, getOverviewStats, uploadQrCode } from '../services/eventSettingsService';
import api from '../services/api';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const hasAuth = sessionStorage.getItem('pixelit_admin_auth') === 'true';
    const hasToken = !!localStorage.getItem('pixelit_admin_token');
    return hasAuth && hasToken;
  });
  const [activeTab, setActiveTab] = useState('registrations');
  const [allEvents, setAllEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [eventSettings, setEventSettings] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState(null);
  const [overviewStats, setOverviewStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEndModalOpen, setIsEndModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isActivateModalOpen, setIsActivateModalOpen] = useState(false);
  const [isActivating, setIsActivating] = useState(false);
  const [historicalEvent, setHistoricalEvent] = useState(null);

  // Toast Notification state
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToastMessage({ text: msg, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = async (showSkeleton = false, targetEventId = null) => {
    if (showSkeleton) setIsLoading(true);
    try {
      const [eventsList, systemOverview] = await Promise.all([
        getAllEvents(),
        getOverviewStats()
      ]);
      setAllEvents(eventsList || []);
      setOverviewStats(systemOverview || {});

      // Determine which eventId to target
      let targetId = targetEventId === 'RESET_OPERATIONS' ? null : (targetEventId || selectedEventId);

      // If targetId points to an ENDED event during operational mode, clear it so we pick an active/draft event
      if (targetId && eventsList && eventsList.length > 0) {
        const found = eventsList.find(e => (e._id || e.id) === targetId);
        if (found && found.status === 'ENDED') {
          targetId = null;
        }
      }

      if (!targetId && eventsList && eventsList.length > 0) {
        // Pick first ACTIVE event, or first non-ENDED draft event
        const active = eventsList.find(e => e.status === 'ACTIVE') || eventsList.find(e => e.status !== 'ENDED');
        targetId = active ? (active._id || active.id) : null;
      }

      if (targetId) {
        setSelectedEventId(targetId);
        const [settings, regs, st] = await Promise.all([
          getEventSettings(targetId),
          getRegistrations(targetId),
          getDashboardStats(targetId)
        ]);

        setEventSettings(settings || null);
        setRegistrations(regs || []);
        setStats(st || {});
      } else {
        setSelectedEventId(null);
        setEventSettings(null);
        setRegistrations([]);
        setStats({});
      }
    } catch (err) {
      console.warn('[AdminDashboard] Error loading data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData(true);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const handleSync = () => {
      loadData(false);
    };
    const handleAuthFail = () => {
      setIsAuthenticated(false);
    };
    window.addEventListener('pixelit_settings_updated', handleSync);
    window.addEventListener('pixelit_auth_failed', handleAuthFail);
    return () => {
      window.removeEventListener('pixelit_settings_updated', handleSync);
      window.removeEventListener('pixelit_auth_failed', handleAuthFail);
    };
  }, [selectedEventId]);

  const handleLogout = async () => {
    try {
      await api.post('/auth/admin/logout', {});
    } catch {}
    sessionStorage.removeItem('pixelit_admin_auth');
    localStorage.removeItem('pixelit_admin_token');
    window.dispatchEvent(new CustomEvent('pixelit_logout'));
    setIsAuthenticated(false);
  };

  const handleSelectEvent = async (eventId) => {
    setHistoricalEvent(null);
    setSelectedEventId(eventId);
    await loadData(true, eventId);
  };

  const handleCreateEvent = async (data) => {
    const { qrCodeFile, ...eventFields } = data;
    const newEvent = await createEvent(eventFields);
    const newId = newEvent._id || newEvent.id;
    if (qrCodeFile && newId) {
      try {
        await uploadQrCode(newId, qrCodeFile);
      } catch (err) {
        console.warn('[AdminDashboard] Error uploading QR code for new event:', err);
      }
    }
    setHistoricalEvent(null);
    showToast('Event created in DRAFT state', 'success');
    setSelectedEventId(newId);
    await loadData(true, newId);
  };

  const handleActivateEvent = async () => {
    if (!selectedEventId) return;
    setIsActivating(true);
    try {
      await activateEvent(selectedEventId);
      showToast('Event is now ACTIVE and live for public registration!', 'success');
      setIsActivateModalOpen(false);
      await loadData(true, selectedEventId);
    } catch (err) {
      showToast(err.message || 'Failed to activate event', 'error');
    } finally {
      setIsActivating(false);
    }
  };

  const handleEndEvent = async () => {
    if (!selectedEventId) return;
    await endCurrentEvent(selectedEventId);
    showToast('Event ended and moved to History', 'success');
    setHistoricalEvent(null);
    await loadData(true, 'RESET_OPERATIONS');
    setIsHistoryModalOpen(true);
  };

  const handleSelectHistoricalEvent = (histEvent) => {
    setHistoricalEvent(histEvent);
    setSelectedEventId(histEvent._id || histEvent.id);
    setEventSettings(histEvent);
    loadData(true, histEvent._id || histEvent.id);
  };

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  const currentEvent = historicalEvent || eventSettings;
  const isHistoricalMode = !!historicalEvent || currentEvent?.status === 'ENDED';

  // Dynamic Metrics Calculated
  const totalRegistrations = registrations.length;
  const pendingPayments = registrations.filter(r => (r.paymentStatus || '').toUpperCase() === 'PENDING').length;
  const verifiedPayments = registrations.filter(r => (r.paymentStatus || '').toUpperCase() === 'VERIFIED').length;
  const rejectedPayments = registrations.filter(r => (r.paymentStatus || '').toUpperCase() === 'REJECTED').length;
  const maxCap = currentEvent?.registrationLimit || 150;
  const remainingSlots = Math.max(0, maxCap - totalRegistrations);
  const capacityPercent = Math.min(100, Math.round((totalRegistrations / maxCap) * 100)) || 0;

  return (
    <div className="min-h-screen pb-24 bg-[#09090b] text-zinc-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Admin Specific Header */}
      <AdminNavbar 
        onLogout={handleLogout}
        currentEventName={currentEvent?.eventName}
        currentEventId={selectedEventId}
        onOpenHistory={() => setIsHistoryModalOpen(true)}
        isHistoricalMode={isHistoricalMode}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">

        {/* System Overview Bar if Multiple Events exist */}
        {overviewStats && overviewStats.totalEvents > 0 && (
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-3 px-4 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-zinc-400">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="flex items-center gap-1.5 text-zinc-200 font-bold">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                SYSTEM OVERVIEW:
              </span>
              <span>Total Events: <strong className="text-white">{overviewStats.totalEvents}</strong></span>
              <span>Active: <strong className="text-emerald-400">{overviewStats.activeEvents}</strong></span>
              <span>Drafts: <strong className="text-amber-400">{overviewStats.draftEvents}</strong></span>
              <span>Ended: <strong className="text-zinc-400">{overviewStats.endedEvents}</strong></span>
            </div>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="px-3 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Event</span>
            </button>
          </div>
        )}

        {/* Selected Event Context Banner */}
        <CurrentEventBanner
          eventSettings={currentEvent}
          totalRegistrations={totalRegistrations}
          allEvents={allEvents}
          onSelectEvent={handleSelectEvent}
          onActivateEvent={() => setIsActivateModalOpen(true)}
          onOpenSettings={() => setActiveTab('controls')}
          onEndEvent={!isHistoricalMode ? () => setIsEndModalOpen(true) : null}
          onCreateEvent={() => setIsCreateModalOpen(true)}
          onOpenHistory={() => setIsHistoryModalOpen(true)}
          isHistoricalMode={isHistoricalMode}
          onReturnToCurrent={() => {
            setHistoricalEvent(null);
            loadData(true, 'RESET_OPERATIONS');
          }}
        />

        {/* Needs Attention Bar */}
        {!isHistoricalMode && pendingPayments > 0 && (
          <div className="bg-amber-950/40 border border-amber-800/60 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-amber-200">
            <div className="flex items-center gap-2 font-mono">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong className="text-amber-100 font-bold uppercase tracking-wide">Needs Attention:</strong>{' '}
                {pendingPayments} {pendingPayments === 1 ? 'payment is' : 'payments are'} waiting for verification
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('registrations')}
              className="px-3 py-1 rounded-md bg-amber-900/60 hover:bg-amber-800/60 border border-amber-700/50 text-amber-100 text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
            >
              Review Payments →
            </button>
          </div>
        )}

        {/* Executive Stats Row: 5 Scoped Metrics */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-20 rounded-xl bg-zinc-900/60 border border-zinc-800 animate-pulse p-4 flex flex-col justify-between" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <StatCard
              title="Total Registrations"
              value={totalRegistrations}
              subtitle={`${capacityPercent}% of Cap (${maxCap})`}
              icon={Users}
            />
            <StatCard
              title="Pending Payments"
              value={pendingPayments}
              subtitle="Awaiting Verification"
              icon={Clock}
            />
            <StatCard
              title="Verified Payments"
              value={verifiedPayments}
              subtitle="Confirmed Attendees"
              icon={CheckCircle2}
            />
            <StatCard
              title="Rejected Payments"
              value={rejectedPayments}
              subtitle="Declined Proofs"
              icon={XCircle}
            />
            <StatCard
              title="Remaining Slots"
              value={remainingSlots}
              subtitle={remainingSlots === 0 ? "Sold Out" : `${maxCap} Max Capacity`}
              icon={Ticket}
            />
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-2 gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <button
              type="button"
              onClick={() => setActiveTab('registrations')}
              className={`shrink-0 flex items-center gap-2 min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'registrations'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Registrations & Payments</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('controls')}
              className={`shrink-0 flex items-center gap-2 min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'controls'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Event Configuration & Settings</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`shrink-0 flex items-center gap-2 min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Cohort Analytics</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={isLoading}
            className="min-h-[36px] min-w-[36px] shrink-0 p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer flex items-center justify-center disabled:opacity-50"
            title="Refresh event data"
            aria-label="Refresh event data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-zinc-200' : ''}`} />
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'registrations' && (
          <RegistrationsTable
            registrations={registrations}
            selectedEventId={selectedEventId}
            onUpdateList={() => loadData(false)}
            isLoading={isLoading}
            isReadOnly={isHistoricalMode}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView stats={stats} />
        )}

        {activeTab === 'controls' && (
          <AdminControls
            eventSettings={currentEvent}
            selectedEventId={selectedEventId}
            totalRegistrations={registrations.length}
            isReadOnly={isHistoricalMode}
            onSettingsChanged={() => loadData(false)}
            onActivateEvent={() => setIsActivateModalOpen(true)}
          />
        )}
      </div>

      {/* Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce-short">
          <div className={`px-4 py-3 rounded-xl border shadow-xl flex items-center gap-2 text-xs font-mono font-semibold ${
            toastMessage.type === 'error'
              ? 'bg-red-950/90 text-red-200 border-red-800'
              : 'bg-emerald-950/90 text-emerald-200 border-emerald-800'
          }`}>
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Modals */}
      <CreateEventModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateEvent}
      />

      <EndEventModal
        isOpen={isEndModalOpen}
        onClose={() => setIsEndModalOpen(false)}
        eventName={currentEvent?.eventName}
        onConfirmEnd={handleEndEvent}
      />

      <EventHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        onSelectHistoricalEvent={handleSelectHistoricalEvent}
        onCreateEvent={() => setIsCreateModalOpen(true)}
      />

      <ActivateEventModal
        isOpen={isActivateModalOpen}
        onClose={() => setIsActivateModalOpen(false)}
        onConfirm={handleActivateEvent}
        eventName={currentEvent?.eventName}
        isSubmitting={isActivating}
      />
    </div>
  );
}
