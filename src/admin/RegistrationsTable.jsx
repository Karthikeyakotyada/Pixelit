import React, { useState } from 'react';
import { 
  Search, 
  Eye, 
  UserCheck, 
  UserX,
  Download,
  SearchX,
  Inbox,
  RotateCcw,
  Sparkles,
  FileText
} from 'lucide-react';
import Modal from '../components/Modal';
import { EVENT_TRACKS } from '../services/eventService';
import { updatePaymentStatus, toggleCheckIn, exportRegistrationsCsv, resetToDefaults } from '../services/registrationService';

export default function RegistrationsTable({ registrations, onUpdateList, isLoading = false }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [checkInFilter, setCheckInFilter] = useState('ALL');

  // Modal State for inspecting Payment Screenshot
  const [inspectingScreenshot, setInspectingScreenshot] = useState(null);

  // Modal State for inspecting complete student profile
  const [inspectingStudent, setInspectingStudent] = useState(null);

  // Filter logic
  const filteredList = registrations.filter((item) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
      item.fullName?.toLowerCase().includes(query) ||
      item.registerNumber?.toLowerCase().includes(query) ||
      item.email?.toLowerCase().includes(query) ||
      item.transactionId?.toLowerCase().includes(query) ||
      item.department?.toLowerCase().includes(query) ||
      item.id?.toLowerCase().includes(query);

    const matchesTrack = trackFilter === 'ALL' || item.trackId === trackFilter;
    const matchesStatus = statusFilter === 'ALL' || item.paymentStatus === statusFilter;
    const matchesCheckIn = checkInFilter === 'ALL' || 
      (checkInFilter === 'CHECKED' && item.checkedIn) || 
      (checkInFilter === 'NOT_CHECKED' && !item.checkedIn);

    return matchesSearch && matchesTrack && matchesStatus && matchesCheckIn;
  });

  const handleStatusChange = async (id, newStatus) => {
    await updatePaymentStatus(id, newStatus);
    onUpdateList(id, newStatus);
  };

  const handleToggleCheckIn = (id) => {
    const { record } = toggleCheckIn(id);
    onUpdateList(id, 'CHECKIN_TOGGLE', record);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setTrackFilter('ALL');
    setStatusFilter('ALL');
    setCheckInFilter('ALL');
  };

  const handleLoadDemo = () => {
    resetToDefaults();
    onUpdateList();
  };

  const isFiltered = searchQuery || trackFilter !== 'ALL' || statusFilter !== 'ALL' || checkInFilter !== 'ALL';

  return (
    <div className="space-y-4">
      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by Name, Reg No, UTR, Dept..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
            aria-label="Search registrations"
          />
        </div>

        {/* Filter Dropdowns & Export */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex items-center gap-2">
          {/* Track Filter */}
          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            className="w-full lg:w-auto min-h-[44px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            aria-label="Filter by Event Track"
          >
            <option value="ALL">All Event Tracks</option>
            {EVENT_TRACKS.map(t => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>

          {/* Payment Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full lg:w-auto min-h-[44px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            aria-label="Filter by Payment Status"
          >
            <option value="ALL">All Payment Statuses</option>
            <option value="Verified">Verified</option>
            <option value="Pending">Pending Review</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Check-In Filter */}
          <select
            value={checkInFilter}
            onChange={(e) => setCheckInFilter(e.target.value)}
            className="w-full lg:w-auto min-h-[44px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            aria-label="Filter by Check-In status"
          >
            <option value="ALL">All Check-Ins</option>
            <option value="CHECKED">Checked In</option>
            <option value="NOT_CHECKED">Not Checked In</option>
          </select>

          {/* Export CSV Button */}
          <button
            type="button"
            onClick={exportRegistrationsCsv}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            title="Download CSV"
            aria-label="Download CSV report"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span className="lg:hidden">Export CSV</span>
          </button>
        </div>
      </div>

      {/* SKELETON LOADING STATE */}
      {isLoading ? (
        <div className="space-y-3">
          {/* Skeleton Cards on mobile */}
          <div className="block md:hidden space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse space-y-3">
                <div className="flex justify-between items-center">
                  <div className="h-4 bg-slate-800 rounded w-1/3" />
                  <div className="h-4 bg-slate-800 rounded w-1/4" />
                </div>
                <div className="h-3 bg-slate-800/60 rounded w-2/3" />
                <div className="h-10 bg-slate-950 rounded-xl" />
              </div>
            ))}
          </div>

          {/* Skeleton Table on desktop */}
          <div className="hidden md:block rounded-2xl bg-slate-900/70 border border-slate-800 overflow-hidden p-4 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4 py-3 animate-pulse border-b border-slate-800/40 last:border-0">
                <div className="h-4 bg-slate-800 rounded w-1/4" />
                <div className="h-4 bg-slate-800 rounded w-1/4" />
                <div className="h-4 bg-slate-800 rounded w-1/6" />
                <div className="h-4 bg-slate-800 rounded w-1/6" />
                <div className="h-4 bg-slate-800 rounded w-1/6" />
              </div>
            ))}
          </div>
        </div>
      ) : filteredList.length === 0 ? (
        /* EMPTY STATE: Rich fallback when zero results or empty registrations */
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-8 sm:p-12 text-center shadow-xl">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            {isFiltered ? (
              <SearchX className="w-8 h-8 text-amber-400" />
            ) : (
              <Inbox className="w-8 h-8 text-indigo-400" />
            )}
          </div>

          <h3 className="text-lg font-bold text-white mb-1">
            {isFiltered ? "No Matching Registrations Found" : "No Student Registrations Recorded"}
          </h3>

          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mb-6 leading-relaxed">
            {isFiltered
              ? `No attendee records matched your search query "${searchQuery}" or current filter parameters. Try clearing your filters or searching by another credential.`
              : "The registration database is currently empty. You can register delegates from the public portal or populate sample demo registrations."}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {isFiltered ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters & Search</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLoadDemo}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Load Sample Delegate Records</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* MOBILE VIEW (block md:hidden): Responsive Stacked Cards with 44px+ touch targets */}
          <div className="block md:hidden space-y-3">
            {filteredList.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg space-y-3"
              >
                {/* Card Top: Student Name, ID, & Status */}
                <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div>
                    <h4 className="font-bold text-white text-base leading-snug">{item.fullName}</h4>
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono mt-0.5">
                      <span className="text-indigo-400 font-bold">{item.id}</span>
                      <span>•</span>
                      <span className="text-slate-300 font-semibold">{item.registerNumber}</span>
                    </div>
                  </div>

                  {/* Status Dropdown */}
                  <select
                    value={item.paymentStatus || 'Pending'}
                    onChange={(e) => handleStatusChange(item.id, e.target.value)}
                    aria-label={`Change payment status for ${item.fullName}`}
                    className={`min-h-[44px] text-xs font-bold px-3 py-2 rounded-xl border focus:outline-none cursor-pointer ${
                      item.paymentStatus === 'Verified'
                        ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/50'
                        : item.paymentStatus === 'Rejected'
                        ? 'bg-rose-950/70 text-rose-300 border-rose-500/50'
                        : 'bg-amber-950/70 text-amber-300 border-amber-500/50'
                    }`}
                  >
                    <option value="Verified" className="bg-slate-900 text-emerald-400">Verified</option>
                    <option value="Pending" className="bg-slate-900 text-amber-400">Pending Review</option>
                    <option value="Rejected" className="bg-slate-900 text-rose-400">Rejected</option>
                  </select>
                </div>

                {/* Card Body: Academic & Track Info */}
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800/60">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Track</span>
                    <strong className="text-cyan-400 block truncate">{item.trackTitle}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Amount Paid</span>
                    <span className="font-mono text-emerald-400 font-bold block">
                      ₹{Number(item.amountPaid || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-slate-800/60">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Department & Section</span>
                    <span className="text-slate-300 block truncate" title={item.department}>
                      {item.department ? item.department.split('(')[0] : 'N/A'} • Sec {item.section || 'A'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Transaction UTR</span>
                    <span className="font-mono text-slate-200 text-[11px] block truncate">
                      {item.transactionId || 'N/A'}
                    </span>
                  </div>
                </div>

                {/* Card Actions: Check-in, Screenshot, Dossier */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {/* Screenshot Thumbnail */}
                  {item.paymentScreenshot ? (
                    <button
                      type="button"
                      onClick={() => setInspectingScreenshot(item)}
                      className="min-h-[44px] px-2 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500 text-xs text-slate-300 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      title="Inspect Screenshot"
                    >
                      <Eye className="w-4 h-4 text-indigo-400" />
                      <span>Proof</span>
                    </button>
                  ) : (
                    <div className="min-h-[44px] px-2 py-2 rounded-xl bg-slate-950/40 border border-slate-800 text-[11px] text-slate-500 flex items-center justify-center">
                      No proof
                    </div>
                  )}

                  {/* Check-In Toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleCheckIn(item.id)}
                    className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      item.checkedIn
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {item.checkedIn ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Admitted</span>
                      </>
                    ) : (
                      <>
                        <UserX className="w-4 h-4" />
                        <span>Check In</span>
                      </>
                    )}
                  </button>

                  {/* Dossier Modal Trigger */}
                  <button
                    type="button"
                    onClick={() => setInspectingStudent(item)}
                    className="min-h-[44px] px-2 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <FileText className="w-4 h-4 text-indigo-400" />
                    <span>Dossier</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* DESKTOP VIEW (hidden md:block): Tabular Layout with horizontal overflow guard */}
          <div className="hidden md:block rounded-2xl bg-slate-900/70 border border-slate-800 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 text-[10px] uppercase font-bold text-slate-400 tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3.5">Student & PRD Info</th>
                    <th className="px-4 py-3.5">Academic Details</th>
                    <th className="px-4 py-3.5">Track & Amount</th>
                    <th className="px-4 py-3.5">Transaction ID / UTR</th>
                    <th className="px-4 py-3.5 text-center">Payment Proof</th>
                    <th className="px-4 py-3.5">Payment Status</th>
                    <th className="px-4 py-3.5 text-center">Desk Check-In</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredList.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                      {/* Student Info */}
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-white text-sm">{item.fullName}</div>
                        <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                          <span className="text-indigo-400 font-semibold">{item.id}</span>
                          <span>•</span>
                          <span>{item.gender}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[180px]">{item.email}</div>
                      </td>

                      {/* Academic PRD Details */}
                      <td className="px-4 py-3.5">
                        <div className="inline-block px-2 py-0.5 rounded bg-slate-950 border border-slate-800 font-mono font-bold text-indigo-300 text-xs">
                          {item.registerNumber}
                        </div>
                        <div className="text-[11px] text-slate-300 font-medium truncate max-w-[190px] mt-1" title={item.department}>
                          {item.department ? item.department.split('(')[0] : 'N/A'}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {item.year ? item.year.split(' ')[0] : 'Year N/A'} • Sec {item.section || 'A'}
                        </div>
                      </td>

                      {/* Track & Amount */}
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-cyan-300">{item.trackTitle}</div>
                        <div className="text-[11px] font-mono text-white font-bold mt-0.5">
                          ₹{Number(item.amountPaid || 0).toFixed(2)}
                        </div>
                        {item.promoCode && (
                          <div className="text-[10px] text-emerald-400">Promo: {item.promoCode}</div>
                        )}
                      </td>

                      {/* Transaction ID */}
                      <td className="px-4 py-3.5">
                        <div className="font-mono text-xs font-semibold text-slate-200 bg-slate-950 px-2 py-1 rounded border border-slate-800/80 inline-block">
                          {item.transactionId || 'N/A'}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">Method: {item.paymentMethod || 'UPI'}</div>
                      </td>

                      {/* Payment Screenshot Thumbnail */}
                      <td className="px-4 py-3.5 text-center">
                        {item.paymentScreenshot ? (
                          <button
                            type="button"
                            onClick={() => setInspectingScreenshot(item)}
                            className="relative group inline-block cursor-pointer rounded-lg overflow-hidden border border-slate-700 hover:border-indigo-400 transition-all p-0.5 bg-slate-950"
                            title="Click to zoom and inspect payment screenshot"
                            aria-label={`Inspect payment proof for ${item.fullName}`}
                          >
                            <img
                              src={item.paymentScreenshot}
                              alt="Screenshot proof"
                              className="w-10 h-10 object-cover rounded"
                            />
                            <div className="absolute inset-0 bg-indigo-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded">
                              <Eye className="w-3.5 h-3.5 text-white" />
                            </div>
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-500 italic">No proof</span>
                        )}
                      </td>

                      {/* Payment Status Dropdown / Pill */}
                      <td className="px-4 py-3.5">
                        <select
                          value={item.paymentStatus || 'Pending'}
                          onChange={(e) => handleStatusChange(item.id, e.target.value)}
                          aria-label={`Payment status for ${item.fullName}`}
                          className={`min-h-[38px] text-xs font-bold px-2.5 py-1 rounded-lg border focus:outline-none cursor-pointer ${
                            item.paymentStatus === 'Verified'
                              ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/40'
                              : item.paymentStatus === 'Rejected'
                              ? 'bg-rose-950/50 text-rose-300 border-rose-500/40'
                              : 'bg-amber-950/50 text-amber-300 border-amber-500/40'
                          }`}
                        >
                          <option value="Verified" className="bg-slate-900 text-emerald-400">Verified</option>
                          <option value="Pending" className="bg-slate-900 text-amber-400">Pending Review</option>
                          <option value="Rejected" className="bg-slate-900 text-rose-400">Rejected</option>
                        </select>
                      </td>

                      {/* Check-In Toggle */}
                      <td className="px-4 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleCheckIn(item.id)}
                          className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 mx-auto cursor-pointer ${
                            item.checkedIn
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700'
                          }`}
                          title={item.checkedIn ? "Click to revoke check-in" : "Click to mark checked-in"}
                          aria-label={item.checkedIn ? `Revoke check-in for ${item.fullName}` : `Check in ${item.fullName}`}
                        >
                          {item.checkedIn ? (
                            <>
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Checked In</span>
                            </>
                          ) : (
                            <>
                              <UserX className="w-3.5 h-3.5" />
                              <span>Pending</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Detail Actions */}
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setInspectingStudent(item)}
                          className="min-h-[38px] px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                          aria-label={`View full dossier for ${item.fullName}`}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Modal: Full-Size Screenshot Lightbox */}
      <Modal
        isOpen={!!inspectingScreenshot}
        onClose={() => setInspectingScreenshot(null)}
        title="Payment Screenshot Proof"
        subtitle={`Delegate: ${inspectingScreenshot?.fullName} (${inspectingScreenshot?.registerNumber}) • UTR: ${inspectingScreenshot?.transactionId}`}
        maxWidth="max-w-xl"
      >
        {inspectingScreenshot && (
          <div className="space-y-4">
            <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center max-h-[60vh] overflow-hidden">
              <img
                src={inspectingScreenshot.paymentScreenshot}
                alt="Full Payment Proof"
                className="max-h-[58vh] w-auto object-contain rounded-lg shadow-2xl"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs gap-3">
              <div>
                <span className="text-slate-400 block text-[11px]">Payment Amount</span>
                <strong className="text-emerald-400 font-mono text-base">
                  ₹{Number(inspectingScreenshot.amountPaid).toFixed(2)}
                </strong>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleStatusChange(inspectingScreenshot.id, 'Verified');
                    setInspectingScreenshot(null);
                  }}
                  className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center"
                >
                  Approve & Verify
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleStatusChange(inspectingScreenshot.id, 'Rejected');
                    setInspectingScreenshot(null);
                  }}
                  className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Full Student Profile with all 8 PRD fields */}
      <Modal
        isOpen={!!inspectingStudent}
        onClose={() => setInspectingStudent(null)}
        title="Student Registration Dossier"
        subtitle={`Official Credentials for Registration ID: ${inspectingStudent?.id}`}
        maxWidth="max-w-2xl"
      >
        {inspectingStudent && (
          <div className="space-y-5 text-xs text-slate-300">
            {/* 8 PRD Fields Grid */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Full Name</span>
                <strong className="text-white text-sm block mt-0.5">{inspectingStudent.fullName}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Register Number</span>
                <strong className="text-indigo-300 font-mono text-sm block mt-0.5">{inspectingStudent.registerNumber}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Gender</span>
                <span className="text-white block mt-0.5">{inspectingStudent.gender}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Year of Study</span>
                <span className="text-white block mt-0.5">{inspectingStudent.year}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Department</span>
                <span className="text-white block mt-0.5">{inspectingStudent.department}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Section</span>
                <span className="text-white block mt-0.5">Section {inspectingStudent.section}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Phone</span>
                <span className="text-white font-mono block mt-0.5">{inspectingStudent.phone}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Email</span>
                <span className="text-white block mt-0.5 break-all">{inspectingStudent.email}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Registered Track</span>
                <strong className="text-cyan-400 block mt-0.5">{inspectingStudent.trackTitle}</strong>
              </div>
            </div>

            {/* Payment & Verification Row */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Transaction UTR</span>
                <span className="font-mono text-white font-semibold text-sm">{inspectingStudent.transactionId || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Amount</span>
                <span className="font-mono text-emerald-400 font-bold text-sm">₹{Number(inspectingStudent.amountPaid || 0).toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Current Status</span>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                  inspectingStudent.paymentStatus === 'Verified' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                }`}>
                  {inspectingStudent.paymentStatus}
                </span>
              </div>
            </div>

            {/* Close */}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setInspectingStudent(null)}
                className="min-h-[44px] px-6 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs cursor-pointer transition-colors"
              >
                Close Dossier
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
