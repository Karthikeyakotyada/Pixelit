import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Eye, 
  Download, 
  SearchX, 
  Inbox, 
  RotateCcw, 
  Printer,
  CheckCircle,
  XCircle,
  Clock,
  Trash2
} from 'lucide-react';
import Modal from '../components/Modal';
import PrintRegistrationSlip from '../components/PrintRegistrationSlip';
import { updatePaymentStatus, exportRegistrationsExcel, deleteRegistrationRecord } from '../services/registrationService';

export default function RegistrationsTable({ registrations, selectedEventId, onUpdateList, isLoading = false, isReadOnly = false }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal State for inspecting Payment Screenshot
  const [inspectingScreenshot, setInspectingScreenshot] = useState(null);

  // Modal State for inspecting complete student profile & slip
  const [inspectingStudent, setInspectingStudent] = useState(null);

  // Rejection Reason Dialog State
  const [rejectingItem, setRejectingItem] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  useEffect(() => {
    setInspectingScreenshot(null);
    setInspectingStudent(null);
    setRejectingItem(null);
    setRejectionReason('');
  }, [selectedEventId]);

  // Filter logic
  const filteredList = (registrations || []).filter((item) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
      item.fullName?.toLowerCase().includes(query) ||
      item.registerNumber?.toLowerCase().includes(query) ||
      item.email?.toLowerCase().includes(query) ||
      item.transactionId?.toLowerCase().includes(query) ||
      item.department?.toLowerCase().includes(query) ||
      item.teamName?.toLowerCase().includes(query) ||
      item.members?.some(m => m.name?.toLowerCase().includes(query) || m.registerNumber?.toLowerCase().includes(query));

    const matchesStatus = statusFilter === 'ALL' || (item.paymentStatus || '').toUpperCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleVerify = async (id) => {
    if (isReadOnly) return;
    setIsSubmittingAction(true);
    try {
      await updatePaymentStatus(id, 'VERIFIED');
      onUpdateList();
    } catch (err) {
      alert(err.message || 'Failed to verify payment');
    } finally {
      setIsSubmittingAction(false);
      setInspectingScreenshot(null);
    }
  };

  const handleOpenRejectModal = (item) => {
    if (isReadOnly) return;
    setRejectingItem(item);
    setRejectionReason('');
  };

  const handleConfirmReject = async () => {
    if (!rejectingItem || isReadOnly) return;
    setIsSubmittingAction(true);
    try {
      await updatePaymentStatus(rejectingItem.id || rejectingItem._id, 'REJECTED', rejectionReason);
      setRejectingItem(null);
      setInspectingScreenshot(null);
      onUpdateList();
    } catch (err) {
      alert(err.message || 'Failed to reject payment');
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handlePrintSlip = (student) => {
    setInspectingStudent(student);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Are you sure you want to delete registration for ${item.fullName || item.leaderName} (${item.registerNumber})? This will free up the seat.`)) {
      return;
    }
    try {
      await deleteRegistrationRecord(item.id || item._id);
      onUpdateList();
    } catch (err) {
      alert(err.message || 'Failed to delete registration record');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
  };

  const isFiltered = searchQuery || statusFilter !== 'ALL';

  return (
    <div className="space-y-4">
      {/* Hidden Printable Container for Window.print() */}
      {inspectingStudent && (
        <PrintRegistrationSlip registration={inspectingStudent} />
      )}

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by Name, Register No, Team, Email, UTR..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 transition-all"
            aria-label="Search registrations"
          />
        </div>

        {/* Filter Dropdowns & Export */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex items-center gap-2">
          {/* Payment Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full lg:w-auto min-h-[44px] px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500 cursor-pointer font-mono"
            aria-label="Filter by Payment Status"
          >
            <option value="ALL">Submitted Registrations</option>
            <option value="PENDING">Pending Review</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
            <option value="RESERVED">Unpaid Seat Holds</option>
            <option value="EXPIRED">Expired Holds</option>
          </select>

          {/* Export Excel Button */}
          {selectedEventId && (
            <button
              type="button"
              onClick={() => exportRegistrationsExcel(selectedEventId, statusFilter)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              title="Export event registrations to Excel"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Export Excel</span>
            </button>
          )}
        </div>
      </div>

      {/* SKELETON LOADING STATE */}
      {isLoading ? (
        <div className="space-y-3">
          <div className="hidden md:block rounded-2xl bg-zinc-900/70 border border-zinc-800 overflow-hidden p-4 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4 py-3 animate-pulse border-b border-zinc-800/40 last:border-0">
                <div className="h-4 bg-zinc-800 rounded w-1/4" />
                <div className="h-4 bg-zinc-800 rounded w-1/4" />
                <div className="h-4 bg-zinc-800 rounded w-1/6" />
                <div className="h-4 bg-zinc-800 rounded w-1/6" />
              </div>
            ))}
          </div>
        </div>
      ) : filteredList.length === 0 ? (
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-8 sm:p-12 text-center shadow-xl">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            {isFiltered ? <SearchX className="w-8 h-8 text-amber-400" /> : <Inbox className="w-8 h-8 text-indigo-400" />}
          </div>
          <h3 className="text-lg font-bold text-white mb-1">
            {isFiltered ? "No Matching Registrations Found" : "No Registrations Yet"}
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto mb-6 leading-relaxed">
            {isFiltered
              ? `No registrations matched filter criteria.`
              : "This event does not have any registrations yet. Users can register through the public portal."}
          </p>
          {isFiltered && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>
      ) : (
        /* TABLE CONTENT */
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-zinc-950/80 text-[10px] uppercase font-bold text-zinc-400 tracking-wider border-b border-zinc-800 font-mono">
                <tr>
                  <th className="px-4 py-3.5">Register No & Participant</th>
                  <th className="px-4 py-3.5">Contact & Dept</th>
                  <th className="px-4 py-3.5">Amount & UTR</th>
                  <th className="px-4 py-3.5 text-center">Proof</th>
                  <th className="px-4 py-3.5">Payment Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredList.map((item) => {
                  const pStatus = (item.paymentStatus || item.payment?.status || 'PENDING').toUpperCase();
                  const isVerified = pStatus === 'VERIFIED';
                  const isRejected = pStatus === 'REJECTED';

                  return (
                    <tr key={item._id || item.id} className="hover:bg-zinc-800/40 transition-colors">
                      {/* Register No & Participant */}
                      <td className="px-4 py-3.5">
                        <div className="font-mono font-bold text-indigo-400 text-xs">{item.registerNumber}</div>
                        <div className="font-bold text-white text-sm mt-0.5">{item.fullName}</div>
                        {item.teamName && (
                          <div className="text-[11px] text-zinc-400 font-medium">Team: {item.teamName} ({item.teamSize} members)</div>
                        )}
                      </td>

                      {/* Contact & Dept */}
                      <td className="px-4 py-3.5">
                        <div className="font-mono text-[11px] text-zinc-200">{item.email}</div>
                        <div className="text-[10px] text-zinc-400">{item.phone} • {item.department} ({item.year} yr)</div>
                      </td>

                      {/* Amount & UTR */}
                      <td className="px-4 py-3.5">
                        <div className="font-mono text-xs font-bold text-emerald-400">
                          ₹{Number(item.amountPaid || 0).toFixed(2)}
                        </div>
                        <div className="font-mono text-[11px] text-zinc-300 mt-0.5">
                          UTR: {item.transactionId || 'N/A'}
                        </div>
                      </td>

                      {/* Proof Thumbnail */}
                      <td className="px-4 py-3.5 text-center">
                        {item.paymentScreenshot ? (
                          <button
                            type="button"
                            onClick={() => setInspectingScreenshot(item)}
                            className="relative group inline-block cursor-pointer rounded-lg overflow-hidden border border-zinc-700 hover:border-indigo-400 transition-all p-0.5 bg-zinc-950"
                            title="Inspect payment screenshot"
                          >
                            <img
                              src={item.paymentScreenshot}
                              alt="Proof"
                              className="w-10 h-10 object-cover rounded"
                            />
                            <div className="absolute inset-0 bg-indigo-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded">
                              <Eye className="w-3.5 h-3.5 text-white" />
                            </div>
                          </button>
                        ) : (
                          <span className="text-[10px] text-zinc-500 italic">No proof</span>
                        )}
                      </td>

                      {/* Payment Status Badge & Actions */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border flex items-center gap-1.5 ${
                            isVerified
                              ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                              : isRejected
                              ? 'bg-rose-950/60 text-rose-300 border-rose-800/60'
                              : pStatus === 'PENDING'
                              ? 'bg-amber-950/60 text-amber-300 border-amber-800/60'
                              : 'bg-zinc-900/80 text-zinc-400 border-zinc-700/60'
                          }`}>
                            {isVerified ? <CheckCircle className="w-3 h-3 text-emerald-400" /> : isRejected ? <XCircle className="w-3 h-3 text-rose-400" /> : <Clock className="w-3 h-3 text-amber-400" />}
                            <span>{pStatus}</span>
                          </span>

                          {!isReadOnly && pStatus === 'PENDING' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleVerify(item._id || item.id)}
                                className="px-2 py-1 rounded bg-emerald-900/60 hover:bg-emerald-800 text-emerald-100 text-[10px] font-bold transition-colors cursor-pointer"
                                title="Approve payment"
                              >
                                Verify
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenRejectModal(item)}
                                className="px-2 py-1 rounded bg-rose-900/60 hover:bg-rose-800 text-rose-100 text-[10px] font-bold transition-colors cursor-pointer"
                                title="Reject payment"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                        {item.rejectionReason && (
                          <p className="text-[10px] text-rose-400 mt-1 italic max-w-xs">Reason: {item.rejectionReason}</p>
                        )}
                      </td>

                      {/* Action Details & Slip */}
                      <td className="px-4 py-3.5 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => setInspectingStudent(item)}
                          className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePrintSlip(item)}
                          className="px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-indigo-300 border border-zinc-700 text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1"
                          title="Print official registration slip"
                        >
                          <Printer className="w-3 h-3 text-indigo-400" />
                          <span>Slip</span>
                        </button>
                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="px-2 py-1 rounded bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800 text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1"
                            title="Delete registration record"
                          >
                            <Trash2 className="w-3 h-3 text-rose-400" />
                            <span>Delete</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Screenshot Inspector */}
      <Modal
        isOpen={!!inspectingScreenshot}
        onClose={() => setInspectingScreenshot(null)}
        title="Payment Proof Verification"
        subtitle={`Reg No: ${inspectingScreenshot?.registerNumber} • UTR: ${inspectingScreenshot?.transactionId}`}
        maxWidth="max-w-xl"
      >
        {inspectingScreenshot && (
          <div className="space-y-4">
            <div className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center max-h-[60vh] overflow-hidden">
              <img
                src={inspectingScreenshot.paymentScreenshot}
                alt="Payment Proof"
                className="max-h-[58vh] w-auto object-contain rounded-lg shadow-2xl"
              />
            </div>
            {!isReadOnly && (
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={isSubmittingAction}
                  onClick={() => handleVerify(inspectingScreenshot._id || inspectingScreenshot.id)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  Approve & Verify
                </button>
                <button
                  type="button"
                  disabled={isSubmittingAction}
                  onClick={() => handleOpenRejectModal(inspectingScreenshot)}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  Reject Payment
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal: Rejection Reason Dialog */}
      <Modal
        isOpen={!!rejectingItem}
        onClose={() => setRejectingItem(null)}
        title="Reject Payment Submission"
        subtitle={`Specify clear reason for rejecting payment for ${rejectingItem?.fullName}`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono font-semibold text-zinc-300 mb-1.5">
              Rejection Reason (Visible to participant via status lookup)
            </label>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g., Transaction ID / UTR does not match bank record, screenshot illegible..."
              className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-rose-500"
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRejectingItem(null)}
              className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSubmittingAction}
              onClick={handleConfirmReject}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer"
            >
              Confirm Rejection
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal: Full Registration Details */}
      <Modal
        isOpen={!!inspectingStudent}
        onClose={() => setInspectingStudent(null)}
        title="Registration Dossier"
        subtitle={`Register No: ${inspectingStudent?.registerNumber}`}
        maxWidth="max-w-2xl"
      >
        {inspectingStudent && (
          <div className="space-y-5 text-xs text-zinc-300">
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <span className="text-[10px] text-zinc-400 uppercase font-mono block">Participant / Leader</span>
                <strong className="text-white text-sm block mt-0.5">{inspectingStudent.fullName}</strong>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 uppercase font-mono block">Register No</span>
                <span className="text-indigo-400 font-mono font-bold block mt-0.5">{inspectingStudent.registerNumber}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 uppercase font-mono block">Team Name</span>
                <span className="text-white font-semibold block mt-0.5">{inspectingStudent.teamName || 'Solo Participant'}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 uppercase font-mono block">Email</span>
                <span className="text-zinc-200 font-mono block mt-0.5 break-all">{inspectingStudent.email}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 uppercase font-mono block">Phone</span>
                <span className="text-zinc-200 font-mono block mt-0.5">{inspectingStudent.phone}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 uppercase font-mono block">Amount Paid</span>
                <span className="text-emerald-400 font-mono font-bold text-sm block mt-0.5">₹{inspectingStudent.amountPaid || 0}</span>
              </div>
            </div>

            {/* Team Members List */}
            {inspectingStudent.members && inspectingStudent.members.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] text-zinc-400 uppercase font-mono font-bold block">Team Members ({inspectingStudent.members.length})</span>
                <div className="rounded-xl border border-zinc-800 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-zinc-950 text-zinc-400 font-mono text-[10px] uppercase">
                      <tr>
                        <th className="p-2.5">Name</th>
                        <th className="p-2.5">Register No</th>
                        <th className="p-2.5">Dept</th>
                        <th className="p-2.5">Year</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 bg-zinc-900/60">
                      {inspectingStudent.members.map((m, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5 font-medium text-white">{m.name}</td>
                          <td className="p-2.5 font-mono text-indigo-300">{m.registerNumber}</td>
                          <td className="p-2.5">{m.department}</td>
                          <td className="p-2.5">{m.year}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => handlePrintSlip(inspectingStudent)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Slip</span>
              </button>
              <button
                type="button"
                onClick={() => setInspectingStudent(null)}
                className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 font-semibold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
