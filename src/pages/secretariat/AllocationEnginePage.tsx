import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { Allocation } from '../../types';
import { Grid, Sparkles, Plus, Edit3, CheckCircle2, UserCheck, Shield } from 'lucide-react';

export const AllocationEnginePage: React.FC = () => {
  const { committees, applications, payments, allocations, createAllocation, autoAllocateAllPending, isLoading } = useApp();

  const [selectedCommitteeCode, setSelectedCommitteeCode] = useState('UNSC');
  const [selectedDelegateId, setSelectedDelegateId] = useState('');
  const [countryName, setCountryName] = useState('');
  const [seatRole, setSeatRole] = useState<'Delegate' | 'Head Delegate' | 'Observer'>('Delegate');

  // Find delegates who are approved & paid but not yet allocated
  const paidUserIds = new Set(payments.filter((p) => p.status === 'VERIFIED').map((p) => p.userId));
  const allocatedUserIds = new Set(allocations.map((a) => a.delegateId));

  const eligibleApps = applications.filter(
    (app) => app.status === 'APPROVED' && paidUserIds.has(app.userId) && !allocatedUserIds.has(app.userId)
  );

  const handleManualAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDelegateId || !countryName) return;

    const app = applications.find((a) => a.userId === selectedDelegateId);
    const commObj = committees.find((c) => c.code === selectedCommitteeCode);

    if (app && commObj) {
      createAllocation({
        delegateId: app.userId,
        delegateName: app.applicantName,
        delegateEmail: app.applicantEmail,
        institution: app.institution,
        committeeId: commObj.id,
        committeeCode: commObj.code,
        country: countryName,
        countryFlag: '🌐',
        seatRole,
        badgeQrCode: `BAIUSTMUN2026-DEL-${Math.floor(10000 + Math.random() * 90000)}`,
      });

      setSelectedDelegateId('');
      setCountryName('');
    }
  };

  const columns: Column<Allocation>[] = [
    {
      header: 'Delegate',
      accessor: (row) => (
        <div>
          <p className="font-bold text-gray-900">{row.delegateName}</p>
          <p className="text-[10px] text-gray-400">{row.institution}</p>
        </div>
      ),
      sortable: true,
      sortKey: 'delegateName',
    },
    {
      header: 'Committee',
      accessor: (row) => (
        <span className="px-2 py-0.5 rounded bg-blue-50 text-[#173B7A] font-bold text-[10px]">
          {row.committeeCode}
        </span>
      ),
      sortable: true,
      sortKey: 'committeeCode',
    },
    {
      header: 'Assigned Country Seat',
      accessor: (row) => (
        <div className="flex items-center gap-1.5 font-bold text-gray-900">
          <span>{row.countryFlag}</span>
          <span>{row.country}</span>
        </div>
      ),
      sortable: true,
      sortKey: 'country',
    },
    {
      header: 'Role',
      accessor: 'seatRole',
    },
    {
      header: 'Badge Serial',
      accessor: (row) => <span className="font-mono text-[11px] text-gray-600">{row.badgeQrCode}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Committee Seat Allocation Engine</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Assign country seats and roles to approved, fee-verified delegates.
          </p>
        </div>

        <button
          onClick={() => autoAllocateAllPending()}
          className="px-4 py-2.5 bg-[#C9A227] hover:bg-amber-500 text-[#173B7A] font-black text-xs rounded-xl shadow-md flex items-center gap-2 transition"
        >
          <Sparkles className="w-4 h-4" /> Run Auto-Allocation Engine
        </button>
      </div>

      {/* Manual Seat Assignment Form */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-[#173B7A] uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
          <Plus className="w-4 h-4" /> Direct Seat Assignment
        </h3>

        <form onSubmit={handleManualAllocation} className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Unallocated Paid Delegate *</label>
            <select
              required
              value={selectedDelegateId}
              onChange={(e) => setSelectedDelegateId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A]"
            >
              <option value="">-- Select Delegate --</option>
              {eligibleApps.map((a) => (
                <option key={a.id} value={a.userId}>
                  {a.applicantName} ({a.institution})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Target Committee *</label>
            <select
              value={selectedCommitteeCode}
              onChange={(e) => setSelectedCommitteeCode(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A]"
            >
              {committees.map((c) => (
                <option key={c.id} value={c.code}>
                  {c.code} - {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Assigned Country Name *</label>
            <input
              type="text"
              required
              value={countryName}
              onChange={(e) => setCountryName(e.target.value)}
              placeholder="e.g. France, Russian Federation"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A]"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={!selectedDelegateId || !countryName}
              className="w-full py-2 px-4 bg-[#173B7A] hover:bg-[#0F2B5C] text-white font-bold text-xs rounded-lg shadow-xs transition disabled:opacity-50"
            >
              Assign Seat
            </button>
          </div>
        </form>
      </div>

      {/* Active Matrix Table */}
      <DataTable
        isLoading={isLoading}
        data={allocations}
        columns={columns}
        searchPlaceholder="Search assigned delegate, country, or committee..."
        filterKeys={['delegateName', 'country', 'committeeCode', 'badgeQrCode']}
        keyExtractor={(row) => row.id}
      />
    </div>
  );
};
