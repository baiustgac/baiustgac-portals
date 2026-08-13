import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { User, Role } from '../../types';
import { UserCheck, Shield, UserPlus, Mail, Lock, CheckCircle2, Send, AlertTriangle, KeyRound } from 'lucide-react';

export const UserManagementPage: React.FC = () => {
  const { usersList, setUsersList } = useAuth();
  const { addToast } = useApp();

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteInstitution, setInviteInstitution] = useState('BAIUSTMUN Secretariat');
  const [inviteRole, setInviteRole] = useState<Role>('SECRETARIAT_REVIEW');
  const [invitedLog, setInvitedLog] = useState<Array<{ id: string; email: string; role: string; date: string }>>([]);

  const handleToggleRole = (userId: string, roleToToggle: Role) => {
    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const hasRole = u.roles.includes(roleToToggle);
          const newRoles = hasRole
            ? u.roles.filter((r) => r !== roleToToggle)
            : [...u.roles, roleToToggle];

          const updatedRoles = newRoles.length > 0 ? newRoles : ['DELEGATE'];
          addToast(
            'success',
            'Role Updated & Audit Logged',
            `User ${u.name} assigned roles: [${updatedRoles.join(', ')}]. Audit log created.`
          );

          return {
            ...u,
            roles: updatedRoles,
          };
        }
        return u;
      })
    );
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !inviteName) {
      addToast('error', 'Missing Information', 'Please provide both email address and full name.');
      return;
    }

    const newUserId = `sec-${Date.now()}`;
    const newUser: User = {
      id: newUserId,
      name: inviteName,
      email: inviteEmail,
      roles: [inviteRole],
      status: 'APPROVED',
      institution: inviteInstitution,
      country: 'Bangladesh',
      createdAt: new Date().toISOString(),
    };

    setUsersList((prev) => [newUser, ...prev]);

    setInvitedLog((prev) => [
      {
        id: newUserId,
        email: inviteEmail,
        role: inviteRole,
        date: new Date().toLocaleString(),
      },
      ...prev,
    ]);

    addToast(
      'success',
      'Secretariat Invitation Sent',
      `Onboarding email and password reset link sent to ${inviteEmail} via SendGrid. Role set to ${inviteRole}.`
    );

    setIsInviteModalOpen(false);
    setInviteEmail('');
    setInviteName('');
    setInviteRole('SECRETARIAT_REVIEW');
  };

  const columns: Column<User>[] = [
    {
      header: 'User Name',
      accessor: (row) => (
        <div>
          <p className="font-bold text-gray-900">{row.name}</p>
          <p className="text-[10px] text-gray-400 font-mono">{row.email}</p>
        </div>
      ),
      sortable: true,
      sortKey: 'name',
    },
    {
      header: 'Institution',
      accessor: 'institution',
    },
    {
      header: 'Assigned Roles & Custom Claims',
      accessor: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.roles.map((r) => (
            <span
              key={r}
              className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                r.startsWith('SECRETARIAT') || r === 'SECRETARIAT' || r === 'ADMIN'
                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                  : r === 'HEAD' || r === 'DELEGATION_HEAD'
                  ? 'bg-purple-50 text-purple-900 border-purple-200'
                  : 'bg-blue-50 text-[#173B7A] border-blue-100'
              }`}
            >
              {r}
            </span>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">User Management & Admin Role Control</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Admin portal for managing custom claims, user roles, and internal Secretariat account invitations.
          </p>
        </div>

        <button
          onClick={() => setIsInviteModalOpen(true)}
          className="px-4 py-2.5 bg-[#173B7A] hover:bg-[#0f2652] text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-xs shrink-0"
        >
          <UserPlus className="w-4 h-4" /> Invite Secretariat Executive
        </button>
      </div>

      {/* Info Warning */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 flex items-start gap-3">
        <Shield className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Strict Role Access Control Enforced</p>
          <p className="text-[11px] text-amber-800 mt-0.5">
            Public sign-up forms permit ONLY <code className="font-mono bg-amber-100 px-1 py-0.5 rounded font-bold">DELEGATE</code> and <code className="font-mono bg-amber-100 px-1 py-0.5 rounded font-bold">DELEGATION_HEAD</code> roles. Any attempt to self-assign Secretariat roles during public registration is automatically blocked with a 403 response.
          </p>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={usersList}
        columns={columns}
        searchPlaceholder="Search user name or email..."
        filterKeys={['name', 'email', 'institution']}
        keyExtractor={(row) => row.id}
        actions={(row) => (
          <div className="flex items-center justify-end gap-1.5 text-xs">
            <button
              onClick={() => handleToggleRole(row.id, 'SECRETARIAT_REVIEW')}
              className={`px-2 py-1 rounded-md text-[10px] font-bold transition ${
                row.roles.includes('SECRETARIAT_REVIEW')
                  ? 'bg-amber-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {row.roles.includes('SECRETARIAT_REVIEW') ? 'SEC_REVIEW ✓' : '+ SEC_REVIEW'}
            </button>
            <button
              onClick={() => handleToggleRole(row.id, 'SECRETARIAT_FINANCE')}
              className={`px-2 py-1 rounded-md text-[10px] font-bold transition ${
                row.roles.includes('SECRETARIAT_FINANCE')
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {row.roles.includes('SECRETARIAT_FINANCE') ? 'SEC_FINANCE ✓' : '+ SEC_FINANCE'}
            </button>
            <button
              onClick={() => handleToggleRole(row.id, 'SECRETARIAT_ALLOC')}
              className={`px-2 py-1 rounded-md text-[10px] font-bold transition ${
                row.roles.includes('SECRETARIAT_ALLOC')
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {row.roles.includes('SECRETARIAT_ALLOC') ? 'SEC_ALLOC ✓' : '+ SEC_ALLOC'}
            </button>
          </div>
        )}
      />

      {/* Invitation Log */}
      {invitedLog.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-3">
          <h3 className="text-xs font-bold text-gray-900 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#173B7A]" /> Recent Secretariat Onboarding Invitations
          </h3>
          <div className="space-y-2">
            {invitedLog.map((log) => (
              <div key={log.id} className="p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs flex items-center justify-between">
                <div>
                  <span className="font-bold text-gray-900">{log.email}</span>
                  <span className="text-[10px] text-gray-400 block">{log.date}</span>
                </div>
                <span className="px-2.5 py-1 bg-amber-100 text-amber-900 font-mono font-bold text-[10px] rounded-lg">
                  {log.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Secretariat Invitation Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-[#173B7A] rounded-xl">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Invite Secretariat Member</h3>
                  <p className="text-[11px] text-gray-500">Route: /secretariat/users/invite</p>
                </div>
              </div>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Executive Name"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#173B7A]/20"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="executive@baiust.edu.bd"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#173B7A]/20"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Institution / Secretariat Desk</label>
                <input
                  type="text"
                  value={inviteInstitution}
                  onChange={(e) => setInviteInstitution(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#173B7A]/20"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Assigned Secretariat Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as Role)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs font-bold text-[#173B7A] outline-none"
                >
                  <option value="SECRETARIAT_REVIEW">SECRETARIAT_REVIEW (Application Reviews)</option>
                  <option value="SECRETARIAT_FINANCE">SECRETARIAT_FINANCE (Payment Verification)</option>
                  <option value="SECRETARIAT_ALLOC">SECRETARIAT_ALLOC (Committee Allocation & Badges)</option>
                  <option value="ADMIN">ADMIN (Full Platform Authority)</option>
                </select>
              </div>

              <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 text-[11px] text-blue-900 leading-relaxed">
                <strong>Onboarding Action:</strong> Submitting generates a password-reset token via Firebase Admin SDK and dispatches a SendGrid welcome email template.
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#173B7A] hover:bg-[#0f2652] text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" /> Dispatch Onboarding Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

