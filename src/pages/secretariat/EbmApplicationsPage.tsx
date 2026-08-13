import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { EbmApplication, ExecutiveBoardMember } from '../../types';
import { TableSkeleton } from '../../components/common/SkeletonLoaders';
import {
  ShieldCheck,
  UserCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  FileText,
  Building,
  Globe,
  Award,
  ChevronRight,
  ExternalLink,
  Check,
  X,
  MessageSquare,
  Sparkles,
  Layers,
  MapPin,
  Mail,
  Phone,
  Settings,
} from 'lucide-react';

export const EbmApplicationsPage: React.FC = () => {
  const {
    ebmApplications,
    executiveBoard,
    reviewEbmApplication,
    assignEbmCommittee,
    committees,
    addToast,
    isLoading,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'applications' | 'roster'>('applications');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  // Modal State for Review
  const [selectedApp, setSelectedApp] = useState<EbmApplication | null>(null);
  const [reviewComments, setReviewComments] = useState('');

  // Modal State for Committee Assignment
  const [assigningMember, setAssigningMember] = useState<ExecutiveBoardMember | null>(null);
  const [selectedCommittee, setSelectedCommittee] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('Chair');
  const [selectedAccom, setSelectedAccom] = useState('HOSTEL');

  const pendingCount = ebmApplications.filter((a) => a.status === 'pending').length;
  const approvedCount = ebmApplications.filter((a) => a.status === 'approved').length;
  const rejectedCount = ebmApplications.filter((a) => a.status === 'rejected').length;

  const filteredApps = ebmApplications.filter((app) => {
    const matchesSearch =
      app.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.applicantEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.institution.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.country.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenReviewModal = (app: EbmApplication) => {
    setSelectedApp(app);
    setReviewComments(app.comments || '');
  };

  const handlePerformReview = (action: 'approve' | 'reject') => {
    if (!selectedApp) return;
    reviewEbmApplication(selectedApp.id, action, reviewComments);
    setSelectedApp(null);
    setReviewComments('');
  };

  const handleOpenAssignModal = (member: ExecutiveBoardMember) => {
    setAssigningMember(member);
    setSelectedCommittee(member.committeeCode || committees[0]?.code || 'UNSC');
    setSelectedPosition(member.position || 'Chair');
    setSelectedAccom(member.accommodation || 'HOSTEL');
  };

  const handleConfirmAssign = () => {
    if (!assigningMember) return;
    assignEbmCommittee(
      assigningMember.uid,
      selectedCommittee,
      selectedPosition,
      selectedAccom
    );
    setAssigningMember(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#173B7A] rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 font-bold text-xs mb-2 border border-amber-400/30">
            <ShieldCheck className="w-4 h-4" /> Secretariat On-Boarding Engine
          </div>
          <h1 className="text-2xl font-black tracking-tight">Executive Board Applications & Roster</h1>
          <p className="text-blue-200 text-xs mt-1">
            Review public EBM registrations, assign dais seats, and manage accommodation logistics.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex bg-white/10 p-1 rounded-xl border border-white/20 self-stretch md:self-auto">
          <button
            onClick={() => setActiveTab('applications')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'applications'
                ? 'bg-white text-[#173B7A] shadow-md'
                : 'text-blue-100 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            Applications ({ebmApplications.length})
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] bg-amber-500 text-white font-extrabold rounded-full">
                {pendingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('roster')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'roster'
                ? 'bg-white text-[#173B7A] shadow-md'
                : 'text-blue-100 hover:text-white'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            Active Board Roster ({executiveBoard.length})
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#173B7A] flex items-center justify-center font-bold">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold">Total Registrations</p>
            <p className="text-2xl font-black text-gray-900">{ebmApplications.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-amber-200 bg-amber-50/30 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-amber-800 font-semibold">Pending Review</p>
            <p className="text-2xl font-black text-amber-900">{pendingCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-emerald-200 bg-emerald-50/30 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-emerald-800 font-semibold font-medium">Approved EBMs</p>
            <p className="text-2xl font-black text-emerald-900">{approvedCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-rose-200 bg-rose-50/30 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
            <XCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-rose-800 font-semibold">Declined</p>
            <p className="text-2xl font-black text-rose-900">{rejectedCount}</p>
          </div>
        </div>
      </div>

      {activeTab === 'applications' ? (
        /* Applications Review Tab */
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Controls Bar */}
          <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search applicant name, email, institution..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
              <Filter className="w-4 h-4 text-gray-400 shrink-0" />
              <span className="text-xs font-semibold text-gray-500 shrink-0">Filter:</span>
              {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition shrink-0 ${
                    statusFilter === st
                      ? 'bg-[#173B7A] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Applications Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-100/80 text-gray-600 font-bold uppercase tracking-wider text-[10px] border-b border-gray-200">
                <tr>
                  <th className="p-4">Applicant & Contact</th>
                  <th className="p-4">Institution & Nationality</th>
                  <th className="p-4">Preferred Committees</th>
                  <th className="p-4">Experience & CV</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, rIdx) => (
                    <tr key={`skel-ebm-${rIdx}`} className="p-4">
                      {Array.from({ length: 6 }).map((_, cIdx) => (
                        <td key={`skel-ebm-c-${cIdx}`} className="p-4">
                          <div className="animate-pulse bg-[#E5EAF2] rounded-md h-4 w-3/4" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filteredApps.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400">
                      No Executive Board applications match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredApps.map((app) => {
                    const isPending = app.status === 'pending';
                    const isApproved = app.status === 'approved';
                    const isRejected = app.status === 'rejected';

                    return (
                      <tr key={app.id} className="hover:bg-gray-50/80 transition">
                        <td className="p-4">
                          <div className="font-bold text-gray-900 text-sm">{app.applicantName}</div>
                          <div className="text-gray-500 text-[11px] flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3 text-gray-400" /> {app.applicantEmail}
                          </div>
                          {app.phone && (
                            <div className="text-gray-500 text-[11px] flex items-center gap-1">
                              <Phone className="w-3 h-3 text-gray-400" /> {app.phone}
                            </div>
                          )}
                        </td>

                        <td className="p-4">
                          <div className="font-semibold text-gray-800 flex items-center gap-1">
                            <Building className="w-3.5 h-3.5 text-gray-400" /> {app.institution}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-gray-600">{app.country}</span>
                            {app.isInternational && (
                              <span className="px-1.5 py-0.5 text-[9px] bg-amber-100 text-amber-800 font-extrabold rounded border border-amber-200">
                                🌐 International
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="flex flex-wrap gap-1">
                            {app.preferredCommittees.map((code) => (
                              <span
                                key={code}
                                className="px-2 py-0.5 rounded-md bg-blue-50 text-[#173B7A] font-bold text-[10px] border border-blue-200"
                              >
                                {code}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td className="p-4 max-w-xs">
                          <p className="text-gray-600 line-clamp-2 text-[11px] italic">
                            "{app.pastExperience}"
                          </p>
                          {app.cvUrl && (
                            <a
                              href={app.cvUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[#173B7A] font-bold hover:underline mt-1"
                            >
                              <FileText className="w-3 h-3" /> View CV PDF <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </td>

                        <td className="p-4">
                          {isPending && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                              <Clock className="w-3 h-3" /> Pending Review
                            </span>
                          )}
                          {isApproved && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" /> Approved
                            </span>
                          )}
                          {isRejected && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                              <XCircle className="w-3 h-3" /> Rejected
                            </span>
                          )}
                        </td>

                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleOpenReviewModal(app)}
                            className="px-3 py-1.5 rounded-xl bg-[#173B7A] hover:bg-[#0F2B5C] text-white font-extrabold text-xs transition shadow-xs inline-flex items-center gap-1"
                          >
                            Review <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Active Executive Board Roster Tab */
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#173B7A]" />
              Executive Board Dais Roster
            </h3>
            <span className="text-xs text-gray-500 font-medium">
              {executiveBoard.length} Approved Dais Members
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-100/80 text-gray-600 font-bold uppercase tracking-wider text-[10px] border-b border-gray-200">
                <tr>
                  <th className="p-4">Dais Member</th>
                  <th className="p-4">Institution & Country</th>
                  <th className="p-4">Assigned Committee</th>
                  <th className="p-4">Position</th>
                  <th className="p-4">Accommodation</th>
                  <th className="p-4 text-right">Manage Dais</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {executiveBoard.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400">
                      No approved Executive Board members found. Approve applications from the review tab.
                    </td>
                  </tr>
                ) : (
                  executiveBoard.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50/80 transition">
                      <td className="p-4">
                        <div className="font-bold text-gray-900 text-sm">{member.name}</div>
                        <div className="text-gray-500 text-[11px]">{member.email}</div>
                      </td>

                      <td className="p-4">
                        <div className="font-semibold text-gray-800">{member.institution}</div>
                        <div className="text-gray-500 text-[11px]">{member.country}</div>
                      </td>

                      <td className="p-4">
                        {member.committeeCode ? (
                          <span className="px-2.5 py-1 rounded-lg bg-blue-100 text-[#173B7A] font-extrabold text-xs border border-blue-200">
                            {member.committeeCode}
                          </span>
                        ) : (
                          <span className="text-amber-700 italic font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[11px]">
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td className="p-4 font-bold text-gray-800">
                        {member.position || 'Awaiting Assignment'}
                      </td>

                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-semibold text-[11px] border border-gray-200">
                          {member.accommodation || 'HOSTEL'}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleOpenAssignModal(member)}
                          className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs transition shadow-xs inline-flex items-center gap-1"
                        >
                          <Settings className="w-3.5 h-3.5" /> Assign Committee
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl border border-gray-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-amber-600 tracking-wider">
                  Secretariat Review Modal
                </span>
                <h3 className="text-lg font-black text-gray-900">{selectedApp.applicantName}</h3>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200">
                <div>
                  <p className="text-gray-400 font-bold uppercase text-[9px]">Email Address</p>
                  <p className="font-semibold text-gray-800">{selectedApp.applicantEmail}</p>
                </div>
                <div>
                  <p className="text-gray-400 font-bold uppercase text-[9px]">Phone</p>
                  <p className="font-semibold text-gray-800">{selectedApp.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-400 font-bold uppercase text-[9px]">Institution</p>
                  <p className="font-semibold text-gray-800">{selectedApp.institution}</p>
                </div>
                <div>
                  <p className="text-gray-400 font-bold uppercase text-[9px]">Nationality</p>
                  <p className="font-semibold text-gray-800">{selectedApp.country}</p>
                </div>
              </div>

              <div>
                <p className="font-bold text-gray-700 mb-1">Preferred Committees</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedApp.preferredCommittees.map((c) => (
                    <span key={c} className="px-2.5 py-1 bg-blue-100 text-[#173B7A] font-extrabold rounded-lg border border-blue-200">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-bold text-gray-700 mb-1">Past MUN & Debate Experience</p>
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {selectedApp.pastExperience}
                </div>
              </div>

              {selectedApp.cvUrl && (
                <div>
                  <a
                    href={selectedApp.cvUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 p-2.5 rounded-xl bg-blue-50 text-[#173B7A] font-extrabold border border-blue-200 hover:bg-blue-100 transition w-full justify-center"
                  >
                    <FileText className="w-4 h-4" /> Download Applicant Curriculum Vitae (CV) <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Secretariat Remarks / Internal Comments
                </label>
                <textarea
                  rows={2}
                  value={reviewComments}
                  onChange={(e) => setReviewComments(e.target.value)}
                  placeholder="Optional remarks sent to applicant or stored internally..."
                  className="w-full p-2.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t pt-4">
              <button
                type="button"
                onClick={() => handlePerformReview('reject')}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Reject Application
              </button>
              <button
                type="button"
                onClick={() => handlePerformReview('approve')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Approve & Grant EXEC_BOARD Claim
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dais Seat Assignment Modal */}
      {assigningMember && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-blue-600 tracking-wider">
                  Dais Assignment Engine
                </span>
                <h3 className="text-lg font-black text-gray-900">{assigningMember.name}</h3>
              </div>
              <button
                onClick={() => setAssigningMember(null)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Assign Committee *</label>
                <select
                  value={selectedCommittee}
                  onChange={(e) => setSelectedCommittee(e.target.value)}
                  className="w-full p-2.5 border border-gray-300 rounded-xl font-medium focus:ring-2 focus:ring-[#173B7A] bg-white"
                >
                  {committees.map((c) => (
                    <option key={c.id} value={c.code}>
                      {c.code} – {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Dais Position *</label>
                <select
                  value={selectedPosition}
                  onChange={(e) => setSelectedPosition(e.target.value)}
                  className="w-full p-2.5 border border-gray-300 rounded-xl font-medium focus:ring-2 focus:ring-[#173B7A] bg-white"
                >
                  <option value="Chair">Chair</option>
                  <option value="Co-Chair">Co-Chair</option>
                  <option value="Vice-Chair">Vice-Chair</option>
                  <option value="Director">Director</option>
                  <option value="Crisis Director">Crisis Director</option>
                  <option value="Head Secretary">Head Secretary</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Accommodation Logistics</label>
                <select
                  value={selectedAccom}
                  onChange={(e) => setSelectedAccom(e.target.value)}
                  className="w-full p-2.5 border border-gray-300 rounded-xl font-medium focus:ring-2 focus:ring-[#173B7A] bg-white"
                >
                  <option value="HOSTEL">BAIUST VIP Hostel (On-Campus)</option>
                  <option value="HOTEL">Cumilla Cantonment Hotel (Official Secretariat Suite)</option>
                  <option value="NONE">Self-Arranged / Non-Resident</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t pt-4">
              <button
                type="button"
                onClick={() => setAssigningMember(null)}
                className="px-4 py-2 border border-gray-300 text-gray-700 font-bold text-xs rounded-xl hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAssign}
                className="px-4 py-2 bg-[#173B7A] hover:bg-[#0F2B5C] text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Save & Send Assignment Email
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
