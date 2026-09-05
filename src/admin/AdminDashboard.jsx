import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Ticket, 
  Table as TableIcon, 
  QrCode, 
  BarChart3, 
  Sliders, 
  RefreshCw
} from 'lucide-react';
import AdminNavbar from './AdminNavbar';
import RegistrationsTable from './RegistrationsTable';
import CheckInScanner from './CheckInScanner';
import AnalyticsView from './AnalyticsView';
import AdminControls from './AdminControls';
import StatCard from '../components/StatCard';
import AdminLogin from './AdminLogin';
import { getRegistrations, getDashboardStats } from '../services/registrationService';
import { getEventSettings } from '../services/eventSettingsService';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('pixelit_admin_auth') === 'true';
  });
  const [activeTab, setActiveTab] = useState('registrations');
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState({});
  const [eventSettings, setEventSettings] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async (withDelay = false) => {
    setIsLoading(true);
    try {
      const [regs, st, settings] = await Promise.all([
        getRegistrations(),
        getDashboardStats(),
        getEventSettings()
      ]);
      setRegistrations(regs || []);
      setStats(st || {});
      setEventSettings(settings || {});
    } catch (err) {
      console.warn('[AdminDashboard] Error loading data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const handleSync = () => {
      loadData();
    };
    window.addEventListener('pixelit_settings_updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('pixelit_settings_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await api.post('/auth/admin/logout', {});
    } catch {}
    sessionStorage.removeItem('pixelit_admin_auth');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  // Dynamic Metrics Calculated by filtering local storage mock array
  const totalRegistrations = registrations.length;
  const pendingPayments = registrations.filter(r => (r.paymentStatus || '').toLowerCase() === 'pending').length;
  const verifiedPayments = registrations.filter(r => (r.paymentStatus || '').toLowerCase() === 'verified').length;
  const rejectedPayments = registrations.filter(r => (r.paymentStatus || '').toLowerCase() === 'rejected').length;
  const maxCap = eventSettings.maxCapacity || 500;
  const remainingSlots = Math.max(0, maxCap - totalRegistrations);
  const capacityPercent = Math.min(100, Math.round((totalRegistrations / maxCap) * 100)) || 0;

  return (
    <div className="min-h-screen pb-24 bg-[#09090b] text-zinc-100">
      {/* Admin Specific Header */}
      <AdminNavbar 
        onRefreshData={() => loadData(true)} 
        onLogout={handleLogout}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Executive Stats Row: 5 Dynamic Metrics */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-zinc-900/60 border border-zinc-800 animate-pulse p-4 flex flex-col justify-between" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
              subtitle={remainingSlots === 0 ? "Sold Out Threshold" : `${maxCap} Max Capacity`}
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
              className={`shrink-0 flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'registrations'
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Registrations & Proofs</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('controls')}
              className={`shrink-0 flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'controls'
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Event Controls</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('checkin')}
              className={`shrink-0 flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'checkin'
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Check-In Desk</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`shrink-0 flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-white text-zinc-950'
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
            title="Refresh database records"
            aria-label="Refresh database records"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-zinc-200' : ''}`} />
          </button>
        </div>

        {activeTab === 'registrations' && (
          <RegistrationsTable
            registrations={registrations}
            onUpdateList={(id, newStatus, record) => {
              if (id && newStatus) {
                if (newStatus === 'CHECKIN_TOGGLE' && record) {
                  setRegistrations(prev => prev.map(r => r.id === id ? { ...r, checkedIn: record.checkedIn, checkInTime: record.checkInTime } : r));
                } else {
                  setRegistrations(prev => prev.map(r => r.id === id ? { ...r, paymentStatus: newStatus } : r));
                }
              } else {
                loadData(false);
              }
            }}
            isLoading={isLoading}
          />
        )}

        {activeTab === 'checkin' && (
          <CheckInScanner
            registrations={registrations}
            onUpdateList={(id, newStatus, record) => {
              if (id && newStatus === 'CHECKIN_TOGGLE' && record) {
                setRegistrations(prev => prev.map(r => r.id === id ? { ...r, checkedIn: record.checkedIn, checkInTime: record.checkInTime } : r));
              } else {
                loadData(false);
              }
            }}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView stats={stats} />
        )}

        {activeTab === 'controls' && (
          <AdminControls
            totalRegistrations={registrations.length}
            onSettingsChanged={(newSettings) => {
              setEventSettings(newSettings);
              loadData(false);
            }}
          />
        )}
      </div>
    </div>
  );
}
