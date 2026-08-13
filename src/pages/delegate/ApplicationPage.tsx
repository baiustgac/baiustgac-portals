import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FileText, Send, CheckCircle2, AlertCircle, Info, Edit3 } from 'lucide-react';

export const ApplicationPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { applications, submitApplication, committees } = useApp();

  const existingApp = applications.find((a) => a.userId === currentUser?.id);

  const [formData, setFormData] = useState({
    applicantName: existingApp?.applicantName || currentUser?.name || '',
    applicantEmail: existingApp?.applicantEmail || currentUser?.email || '',
    institution: existingApp?.institution || currentUser?.institution || '',
    applicantType: (existingApp?.applicantType || 'SINGLE') as 'SINGLE' | 'DELEGATION',
    delegationName: existingApp?.delegationName || '',
    phone: existingApp?.phone || currentUser?.phone || '',
    passportOrNid: existingApp?.passportOrNid || '',
    emergencyName: existingApp?.emergencyContact?.name || '',
    emergencyRel: existingApp?.emergencyContact?.relationship || '',
    emergencyPhone: existingApp?.emergencyContact?.phone || '',
    comm1: existingApp?.committeePreferences[0] || 'UNSC',
    comm2: existingApp?.committeePreferences[1] || 'DISEC',
    comm3: existingApp?.committeePreferences[2] || 'UNHRC',
    munExperienceCount: existingApp?.munExperienceCount || 2,
    previousConferences: existingApp?.previousConferences || '',
    statementOfPurpose: existingApp?.statementOfPurpose || '',
    essayAnswer: existingApp?.essayAnswer || '',
  });

  const [isEditing, setIsEditing] = useState(!existingApp);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) return;

    submitApplication({
      userId: currentUser.id,
      applicantName: formData.applicantName,
      applicantEmail: formData.applicantEmail,
      institution: formData.institution,
      applicantType: formData.applicantType,
      delegationName: formData.delegationName,
      phone: formData.phone,
      passportOrNid: formData.passportOrNid,
      emergencyContact: {
        name: formData.emergencyName,
        relationship: formData.emergencyRel,
        phone: formData.emergencyPhone,
      },
      committeePreferences: [formData.comm1, formData.comm2, formData.comm3],
      munExperienceCount: Number(formData.munExperienceCount),
      previousConferences: formData.previousConferences,
      statementOfPurpose: formData.statementOfPurpose,
      essayAnswer: formData.essayAnswer,
    });

    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900">Delegate Registration Form</h2>
            {existingApp && <StatusBadge status={existingApp.status} />}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Submit your personal credentials and committee preferences for BAIUSTMUN 2026.
          </p>
        </div>

        {existingApp && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 border border-[#173B7A] text-[#173B7A] hover:bg-blue-50 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition"
          >
            <Edit3 className="w-4 h-4" /> Edit Submitted Info
          </button>
        )}
      </div>

      {/* Review Notes Callout if exists */}
      {existingApp?.reviewNotes && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Secretariat Review Note:</p>
            <p className="mt-0.5 text-amber-800">{existingApp.reviewNotes}</p>
          </div>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6">
        {/* Section 1: Applicant Profile */}
        <div className="space-y-4 border-b border-gray-100 pb-6">
          <h3 className="text-sm font-bold text-[#173B7A] uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-4 h-4" /> 1. Personal & Institution Profile
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                disabled={!isEditing}
                value={formData.applicantName}
                onChange={(e) => setFormData({ ...formData, applicantName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Email Address *</label>
              <input
                type="email"
                required
                disabled={!isEditing}
                value={formData.applicantEmail}
                onChange={(e) => setFormData({ ...formData, applicantEmail: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Institution / University *</label>
              <input
                type="text"
                required
                disabled={!isEditing}
                value={formData.institution}
                onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Phone Number *</label>
              <input
                type="text"
                required
                disabled={!isEditing}
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">NID / Passport Number *</label>
              <input
                type="text"
                required
                disabled={!isEditing}
                value={formData.passportOrNid}
                onChange={(e) => setFormData({ ...formData, passportOrNid: e.target.value })}
                placeholder="e.g. NID-1992817290123"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Delegate Type</label>
              <select
                disabled={!isEditing}
                value={formData.applicantType}
                onChange={(e) => setFormData({ ...formData, applicantType: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50"
              >
                <option value="SINGLE">Individual Delegate</option>
                <option value="DELEGATION">Delegation Group Member / Head</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Committee Preferences */}
        <div className="space-y-4 border-b border-gray-100 pb-6">
          <h3 className="text-sm font-bold text-[#173B7A] uppercase tracking-wider flex items-center gap-2">
            <Send className="w-4 h-4" /> 2. Committee Preferences
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">First Preference (1st Choice) *</label>
              <select
                disabled={!isEditing}
                value={formData.comm1}
                onChange={(e) => setFormData({ ...formData, comm1: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50 font-bold text-[#173B7A]"
              >
                {committees.map((c) => (
                  <option key={c.id} value={c.code}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Second Preference (2nd Choice)</label>
              <select
                disabled={!isEditing}
                value={formData.comm2}
                onChange={(e) => setFormData({ ...formData, comm2: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50"
              >
                {committees.map((c) => (
                  <option key={c.id} value={c.code}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Third Preference (3rd Choice)</label>
              <select
                disabled={!isEditing}
                value={formData.comm3}
                onChange={(e) => setFormData({ ...formData, comm3: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50"
              >
                {committees.map((c) => (
                  <option key={c.id} value={c.code}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: MUN Experience & Essay */}
        <div className="space-y-4 border-b border-gray-100 pb-6">
          <h3 className="text-sm font-bold text-[#173B7A] uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> 3. MUN Experience & Statement of Purpose
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Number of Conferences Attended</label>
              <input
                type="number"
                min="0"
                disabled={!isEditing}
                value={formData.munExperienceCount}
                onChange={(e) => setFormData({ ...formData, munExperienceCount: Number(e.target.value) })}
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Previous Conferences & Awards</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.previousConferences}
                onChange={(e) => setFormData({ ...formData, previousConferences: e.target.value })}
                placeholder="e.g. BUPMUN 2024 (Best Delegate), CUMUN 2025"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Statement of Purpose *</label>
              <textarea
                rows={3}
                required
                disabled={!isEditing}
                value={formData.statementOfPurpose}
                onChange={(e) => setFormData({ ...formData, statementOfPurpose: e.target.value })}
                placeholder="Briefly explain your interest in BAIUSTMUN 2026 and why you selected your primary committee..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A] disabled:bg-gray-50"
              />
            </div>
          </div>
        </div>

        {/* Form Actions */}
        {isEditing && (
          <div className="flex items-center justify-end gap-3 pt-2">
            {existingApp && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-100 transition"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="px-6 py-2 bg-[#173B7A] hover:bg-[#0F2B5C] text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-2"
            >
              <Send className="w-4 h-4" /> {existingApp ? 'Update Application' : 'Submit Application'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
