import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Application, Delegation, UserStatus } from '../../types';
import { Eye, Check, X, Building2, Users, FileText, Send, DollarSign, Calculator, AlertCircle, ShieldCheck } from 'lucide-react';

export const ApplicationsManagementPage: React.FC = () => {
  const { applications, delegations, updateApplicationStatus, issueDelegationInvoice, isLoading } = useApp();
  
  const [activeTab, setActiveTab] = useState<'APPLICATIONS' | 'ROSTERS_QUEUE'>('APPLICATIONS');
  
  // Single App Review State
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [selectedTier, setSelectedTier] = useState<'EARLY' | 'REGULAR' | 'LATE'>('REGULAR');

  // Delegation Roster Review State
  const [selectedDelegation, setSelectedDelegation] = useState<Delegation | null>(null);
  const [delegationTier, setDelegationTier] = useState<'EARLY' | 'REGULAR' | 'LATE'>('REGULAR');
  const [customPerPersonFee, setCustomPerPersonFee] = useState<number>(3500);

  const applicationColumns: Column<Application>[] = [
    {
      header: 'Applicant Name',
      accessor: (row) => (
        <div>
          <p className="font-bold text-gray-900">{row.applicantName}</p>
          <p className="text-[10px] text-gray-400">{row.applicantEmail}</p>
        </div>
      ),
      sortable: true,
      sortKey: 'applicantName',
    },
    {
      header: 'Institution',
      accessor: 'institution',
      sortable: true,
    },
    {
      header: 'Type',
      accessor: (row) => (
        <span className="px-2 py-0.5 rounded bg-blue-50 text-[#173B7A] font-bold text-[10px]">
          {row.applicantType}
        </span>
      ),
    },
    {
      header: '1st Committee',
      accessor: (row) => row.committeePreferences[0] || 'UNSC',
    },
    {
      header: 'Assigned Fee / Tier',
      accessor: (row) => (
        <div>
          <span className="font-extrabold text-emerald-700 font-mono text-xs">
            {row.currency || 'BDT'} {row.calculatedFee?.toLocaleString() || 'Unassigned'}
          </span>
          {row.tier && <span className="block text-[10px] text-gray-400">{row.tier} Tier</span>}
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (row) => <StatusBadge status={row.status} size="sm" />,
      sortable: true,
      sortKey: 'status',
    },
  ];

  const rosterQueueColumns: Column<Delegation>[] = [
    {
      header: 'Delegation Name',
      accessor: (row) => (
        <div>
          <p className="font-bold text-gray-900">{row.name}</p>
          <p className="text-[10px] text-gray-400">{row.institution}</p>
        </div>
      ),
      sortable: true,
      sortKey: 'name',
    },
    {
      header: 'Head Delegate',
      accessor: (row) => (
        <div>
          <p className="font-semibold text-gray-800">{row.headName}</p>
          <p className="text-[10px] text-gray-400">{row.headEmail}</p>
        </div>
      ),
    },
    {
      header: 'Roster Size',
      accessor: (row) => (
        <span className="px-2.5 py-1 rounded-md bg-blue-50 text-[#173B7A] font-extrabold text-xs">
          {row.roster ? row.roster.length : row.memberCount} Delegates
        </span>
      ),
    },
    {
      header: 'Group Invoice',
      accessor: (row) => (
        row.totalDue ? (
          <div>
            <span className="font-extrabold text-emerald-700 font-mono text-xs">
              BDT {row.totalDue.toLocaleString()}
            </span>
            <span className="block text-[10px] text-gray-400">@{row.feePerPersonBDT}/person</span>
          </div>
        ) : (
          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
            Invoice Pending
          </span>
        )
      ),
    },
    {
      header: 'Status',
      accessor: (row) => (
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${row.rosterSubmitted ? 'bg-emerald-50 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>
          {row.rosterSubmitted ? 'ROSTER_SUBMITTED' : 'BUILDING_ROSTER'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Secretariat Applications & Roster Queue</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Appraise applicant credentials, select fee tiers (Early/Regular/Late), and issue group invoices for submitted rosters.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200/80 text-xs font-bold">
          <button
            onClick={() => setActiveTab('APPLICATIONS')}
            className={`px-3.5 py-1.5 rounded-lg transition ${
              activeTab === 'APPLICATIONS' ? 'bg-white text-[#173B7A] shadow-xs font-black' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Individual Applications
          </button>
          <button
            onClick={() => setActiveTab('ROSTERS_QUEUE')}
            className={`px-3.5 py-1.5 rounded-lg transition ${
              activeTab === 'ROSTERS_QUEUE' ? 'bg-white text-[#173B7A] shadow-xs font-black' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Delegation Rosters Queue ({delegations.filter((d) => d.rosterSubmitted || d.roster).length})
          </button>
        </div>
      </div>

      {activeTab === 'APPLICATIONS' ? (
        <DataTable
          isLoading={isLoading}
          data={applications}
          columns={applicationColumns}
          searchPlaceholder="Search applicant, institution, or email..."
          filterKeys={['applicantName', 'applicantEmail', 'institution']}
          statusFilterKey="status"
          statusOptions={['APPROVED', 'PENDING', 'UNDER_REVIEW', 'ACTION_REQUIRED', 'REJECTED']}
          keyExtractor={(row) => row.id}
          actions={(row) => (
            <div className="flex items-center justify-end gap-1.5">
              <button
                onClick={() => {
                  setSelectedApp(row);
                  setReviewNotes(row.reviewNotes || '');
                  setSelectedTier((row.tier as any) || 'REGULAR');
                }}
                className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-[#173B7A] font-bold text-xs hover:bg-blue-100 transition flex items-center gap-1"
                title="Review Credentials & Set Tier"
              >
                <Eye className="w-3.5 h-3.5" /> Review
              </button>
            </div>
          )}
        />
      ) : (
        <DataTable
          isLoading={isLoading}
          data={delegations.filter((d) => d.rosterSubmitted || d.roster)}
          columns={rosterQueueColumns}
          searchPlaceholder="Search delegation, head, or institution..."
          filterKeys={['name', 'headName', 'institution']}
          keyExtractor={(row) => row.id}
          actions={(row) => (
            <div className="flex items-center justify-end gap-1.5">
              <button
                onClick={() => {
                  setSelectedDelegation(row);
                  const memberCount = row.roster ? row.roster.length : row.memberCount;
                  setCustomPerPersonFee(row.feePerPersonBDT || 3500);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-[#173B7A] font-bold text-xs hover:bg-blue-100 transition flex items-center gap-1"
              >
                <Calculator className="w-3.5 h-3.5" /> Review Roster & Invoice
              </button>
            </div>
          )}
        />
      )}

      {/* Single Application Review Drawer */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg text-gray-900">{selectedApp.applicantName}</h3>
                  <StatusBadge status={selectedApp.status} size="sm" />
                </div>
                <p className="text-xs text-gray-500">{selectedApp.institution} • {selectedApp.applicantEmail}</p>
              </div>
              <button onClick={() => setSelectedApp(null)} className="p-1 hover:bg-gray-100 rounded-md">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200 font-mono">
                <div>
                  <span className="text-gray-400 font-bold uppercase text-[10px] block font-sans">NID / Passport</span>
                  <p className="font-bold text-gray-800">{selectedApp.passportOrNid}</p>
                </div>
                <div>
                  <span className="text-gray-400 font-bold uppercase text-[10px] block font-sans">Phone</span>
                  <p className="font-bold text-gray-800">{selectedApp.phone}</p>
                </div>
              </div>

              <div>
                <span className="font-bold text-gray-900 block mb-1">Committee Preferences:</span>
                <div className="flex gap-2">
                  {selectedApp.committeePreferences.map((c, i) => (
                    <span key={i} className="px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#173B7A] font-bold">
                      #{i + 1}: {c}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-bold text-gray-900 block mb-1">Statement of Purpose:</span>
                <p className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-gray-700 leading-relaxed">{selectedApp.statementOfPurpose}</p>
              </div>

              {/* Fee Tier Selector */}
              <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-200/80 space-y-3">
                <label className="block font-bold text-[#173B7A] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4" /> Select Registration Fee Tier
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { tier: 'EARLY', label: 'Early Bird', fee: selectedApp.isInternational ? '35 USD' : '2,800 BDT' },
                    { tier: 'REGULAR', label: 'Regular Tier', fee: selectedApp.isInternational ? '45 USD' : '3,500 BDT' },
                    { tier: 'LATE', label: 'Late Tier', fee: selectedApp.isInternational ? '55 USD' : '4,200 BDT' },
                  ].map((t) => (
                    <button
                      key={t.tier}
                      type="button"
                      onClick={() => setSelectedTier(t.tier as any)}
                      className={`p-2.5 rounded-lg border text-center transition ${
                        selectedTier === t.tier
                          ? 'border-[#173B7A] bg-white text-[#173B7A] font-bold shadow-xs'
                          : 'border-blue-200/50 bg-white/60 text-gray-600 hover:bg-white'
                      }`}
                    >
                      <span className="block font-bold">{t.label}</span>
                      <span className="block text-[10px] text-emerald-700 font-extrabold">{t.fee}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-900 mb-1">Secretariat Review Notes</label>
                <textarea
                  rows={2}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Internal review remarks or instructions for applicant..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A]"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between border-t border-gray-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  updateApplicationStatus(selectedApp.id, 'REJECTED', reviewNotes);
                  setSelectedApp(null);
                }}
                className="px-4 py-2 border border-rose-300 text-rose-700 hover:bg-rose-50 font-bold rounded-lg transition"
              >
                Reject Application
              </button>

              <button
                type="button"
                onClick={() => {
                  updateApplicationStatus(selectedApp.id, 'APPROVED', reviewNotes, selectedTier);
                  setSelectedApp(null);
                }}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm transition flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Approve & Set {selectedTier} Tier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delegation Roster & Invoice Drawer */}
      {selectedDelegation && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-lg text-gray-900">{selectedDelegation.name}</h3>
                <p className="text-xs text-gray-500">{selectedDelegation.institution} • Head: {selectedDelegation.headName} ({selectedDelegation.headEmail})</p>
              </div>
              <button onClick={() => setSelectedDelegation(null)} className="p-1 hover:bg-gray-100 rounded-md">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* Roster Table */}
            <div className="space-y-2">
              <span className="font-bold text-gray-900 block">Submitted Delegates Roster ({selectedDelegation.roster?.length || selectedDelegation.memberCount} Members):</span>
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 font-semibold text-gray-600">
                      <th className="px-3 py-2">Delegate Name</th>
                      <th className="px-3 py-2">Email</th>
                      <th className="px-3 py-2">Phone</th>
                      <th className="px-3 py-2">1st Committee</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(selectedDelegation.roster || []).map((m, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-bold text-gray-900">{m.name}</td>
                        <td className="px-3 py-2 text-gray-600 font-mono">{m.email}</td>
                        <td className="px-3 py-2 text-gray-600 font-mono">{m.phone || 'N/A'}</td>
                        <td className="px-3 py-2 font-bold text-[#173B7A]">{m.committeePreferences?.[0] || 'UNSC'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Invoice Calculation Box */}
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-3">
              <span className="font-bold text-[#173B7A] uppercase text-[11px] block flex items-center gap-1.5">
                <Calculator className="w-4 h-4" /> Group Invoice Calculator
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Per-Person Fee Tier</label>
                  <select
                    value={delegationTier}
                    onChange={(e) => {
                      const t = e.target.value as any;
                      setDelegationTier(t);
                      setCustomPerPersonFee(t === 'EARLY' ? 2800 : t === 'REGULAR' ? 3500 : 4200);
                    }}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs"
                  >
                    <option value="EARLY">Early Bird Tier (BDT 2,800/person)</option>
                    <option value="REGULAR">Regular Tier (BDT 3,500/person)</option>
                    <option value="LATE">Late Tier (BDT 4,200/person)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Custom Per-Person Fee (BDT)</label>
                  <input
                    type="number"
                    value={customPerPersonFee}
                    onChange={(e) => setCustomPerPersonFee(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-blue-200 flex items-center justify-between font-extrabold text-sm text-[#173B7A]">
                <span>Total Due ({selectedDelegation.roster?.length || selectedDelegation.memberCount} Delegates × BDT {customPerPersonFee.toLocaleString()}):</span>
                <span className="text-lg font-mono text-emerald-700">
                  BDT {((selectedDelegation.roster?.length || selectedDelegation.memberCount) * customPerPersonFee).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedDelegation(null)}
                className="px-4 py-2 border border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  issueDelegationInvoice(selectedDelegation.id, delegationTier, customPerPersonFee);
                  setSelectedDelegation(null);
                }}
                className="px-5 py-2 bg-[#173B7A] hover:bg-[#0F2B5C] text-white font-bold rounded-lg shadow-sm flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" /> Issue Group Invoice & Send Alert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
