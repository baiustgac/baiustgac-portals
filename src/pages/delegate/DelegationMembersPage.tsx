import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { StatusWidget } from '../../components/common/StatusWidget';
import { Users, Copy, Check, Plus, Building, Send, DollarSign, ArrowRight, FileText, CheckCircle2 } from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DelegateRosterMember } from '../../types';

export const DelegationMembersPage: React.FC = () => {
  const { currentUser, usersList = [] } = useAuth();
  const { delegations = [], applications = [], payments = [], allocations = [], submitDelegationRoster } = useApp();
  
  const [copied, setCopied] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // New delegate roster member inputs
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newNid, setNewNid] = useState('');
  const [newCommitteePref, setNewCommitteePref] = useState('UNSC');

  const myDelegation = (delegations || []).find(
    (d) => d.headId === currentUser?.id || d.id === currentUser?.delegationId
  ) || delegations[0];

  const headApp = applications.find((a) => a.userId === currentUser?.id);
  const headPayment = payments.find((p) => p.userId === currentUser?.id || p.delegationId === myDelegation?.id);
  const headAlloc = allocations.find((a) => a.delegateId === currentUser?.id);

  const handleCopyCode = () => {
    if (myDelegation) {
      navigator.clipboard.writeText(myDelegation.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddMemberToRoster = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myDelegation || !newName || !newEmail) return;

    const currentRoster: DelegateRosterMember[] = myDelegation.roster ? [...myDelegation.roster] : [];
    const newMember: DelegateRosterMember = {
      id: `roster_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: newName.trim(),
      email: newEmail.trim().toLowerCase(),
      phone: newPhone.trim(),
      passportOrNid: newNid.trim(),
      committeePreferences: [newCommitteePref],
      status: 'PENDING',
    };

    const updatedRoster = [...currentRoster, newMember];
    submitDelegationRoster(myDelegation.id, updatedRoster);

    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewNid('');
    setShowAddModal(false);
  };

  const handleLockAndSubmitRoster = () => {
    if (!myDelegation) return;
    const roster = myDelegation.roster || [];
    submitDelegationRoster(myDelegation.id, roster);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Journey Tracker Widget */}
      <StatusWidget
        type="DELEGATION_HEAD"
        application={headApp}
        payment={headPayment}
        allocation={headAlloc}
        delegation={myDelegation}
      />

      {/* Delegation Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-[#173B7A] text-xs font-bold">
            <Building className="w-3.5 h-3.5" /> Institutional Delegation
          </div>
          <h2 className="text-xl font-extrabold text-gray-900">{myDelegation?.name}</h2>
          <p className="text-xs text-gray-500">{myDelegation?.institution} • Head Delegate: {myDelegation?.headName}</p>
        </div>

        {/* Delegation Invite Code Card */}
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 flex items-center gap-4 shrink-0">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Delegation Invite Code</p>
            <p className="font-mono text-base font-extrabold text-[#173B7A]">{myDelegation?.inviteCode}</p>
          </div>
          <button
            onClick={handleCopyCode}
            className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 transition"
            title="Copy Invite Code"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Invoice Banner if Generated */}
      {myDelegation?.totalDue ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-emerald-950">
          <div>
            <span className="px-2.5 py-0.5 rounded bg-emerald-200/80 text-emerald-900 font-bold text-[10px] uppercase tracking-wider">
              Group Invoice Issued by Secretariat
            </span>
            <h3 className="font-bold text-base mt-1">
              Total Fee Due: <span className="font-mono font-extrabold text-emerald-800">BDT {myDelegation.totalDue.toLocaleString()}</span>
            </h3>
            <p className="text-xs text-emerald-800">
              {myDelegation.roster?.length || myDelegation.memberCount} Delegates @ BDT {myDelegation.feePerPersonBDT?.toLocaleString()}/person ({myDelegation.feeTier || 'Regular'} Tier)
            </p>
          </div>

          <a
            href="/payment-centre"
            className="px-5 py-2.5 bg-[#173B7A] hover:bg-[#0F2B5C] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2"
          >
            Submit Group Payment Claim <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      ) : myDelegation?.rosterSubmitted ? (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-xs text-[#173B7A] flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Group Roster Submitted to Secretariat-Finance
          </div>
          <span className="text-[11px] text-gray-500">Awaiting custom invoice calculation</span>
        </div>
      ) : null}

      {/* Roster Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <p className="text-xs text-gray-500 font-medium">Head Delegate</p>
          <p className="text-base font-bold text-gray-900 mt-1">{myDelegation?.headName}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <p className="text-xs text-gray-500 font-medium">Roster Members</p>
          <p className="text-base font-bold text-[#173B7A] mt-1">
            {myDelegation?.roster?.length || 0} / {myDelegation?.maxMembers || 20} Delegates
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <p className="text-xs text-gray-500 font-medium">Roster Submission</p>
          <div className="mt-1">
            <StatusBadge status={myDelegation?.rosterSubmitted ? 'APPROVED' : 'PENDING'} size="sm" />
          </div>
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#173B7A]" /> Delegation Roster List
            </h3>
            <p className="text-xs text-gray-500">Add delegates to your institutional group roster</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl flex items-center gap-1.5 transition border border-gray-200"
            >
              <Plus className="w-4 h-4 text-[#173B7A]" /> Add Delegate
            </button>

            <button
              onClick={handleLockAndSubmitRoster}
              className="px-4 py-2 bg-[#173B7A] hover:bg-[#0F2B5C] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs transition"
            >
              <Send className="w-4 h-4" /> Lock & Submit Roster
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 font-semibold text-gray-600">
                <th className="px-4 py-3">Delegate Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">NID / Passport</th>
                <th className="px-4 py-3">1st Committee Pref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(myDelegation?.roster || []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                    No delegates added to roster yet. Click "Add Delegate" above to fill your group roster.
                  </td>
                </tr>
              ) : (
                (myDelegation?.roster || []).map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-bold text-gray-900 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#173B7A]/10 text-[#173B7A] flex items-center justify-center font-bold text-xs">
                        {m.name.charAt(0)}
                      </div>
                      {m.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600 font-mono">{m.email}</td>
                    <td className="px-4 py-3 text-gray-600 font-mono">{m.phone || 'N/A'}</td>
                    <td className="px-4 py-3 text-gray-600 font-mono">{m.passportOrNid || 'N/A'}</td>
                    <td className="px-4 py-3 font-bold text-[#173B7A]">
                      {m.committeePreferences?.[0] || 'UNSC'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Delegate Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl text-xs">
            <h3 className="font-bold text-base text-gray-900">Add Delegate to Group Roster</h3>
            <p className="text-gray-500">
              Enter details for the delegate joining {myDelegation?.name}.
            </p>

            <form onSubmit={handleAddMemberToRoster} className="space-y-3">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Nusrat Jahan"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A]"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="delegate@institution.edu"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Mobile Phone</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+8801700000000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">NID / Passport</label>
                  <input
                    type="text"
                    value={newNid}
                    onChange={(e) => setNewNid(e.target.value)}
                    placeholder="NID-991823"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">1st Committee Preference</label>
                <select
                  value={newCommitteePref}
                  onChange={(e) => setNewCommitteePref(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                >
                  <option value="UNSC">UNSC - Security Council</option>
                  <option value="DISEC">DISEC - Disarmament Committee</option>
                  <option value="UNHRC">UNHRC - Human Rights Council</option>
                  <option value="UNFCCC">UNFCCC - Climate Conference</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 text-xs font-semibold rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#173B7A] text-white text-xs font-bold rounded-lg hover:bg-[#0F2B5C] shadow-xs"
                >
                  Save to Roster
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
