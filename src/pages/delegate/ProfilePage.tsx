import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User, Shield, Lock, Mail, Phone, Building2, Globe, Save, CheckCircle2 } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, addToast } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');
  const [displayName, setDisplayName] = useState(user?.name || 'Abrar Zahin');
  const [email] = useState(user?.email || 'abrar.zahin@baiust.edu.bd');
  const [phone, setPhone] = useState(user?.phone || '+880 1712-345678');
  const [institution, setInstitution] = useState(user?.institution || 'BAIUST');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    addToast('success', 'Profile Updated', 'Your profile info has been saved successfully.');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      addToast('error', 'Error', 'Please fill in both current and new password fields.');
      return;
    }
    addToast('success', 'Password Changed', 'Your security credentials have been updated.');
    setCurrentPassword('');
    setNewPassword('');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-[#173B7A] rounded-2xl p-6 text-white shadow-xl flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full border-2 border-[#C9A227] overflow-hidden bg-white/10 shrink-0">
            <img
              src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'}
              alt={displayName}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold">{displayName}</h1>
            <p className="text-xs text-blue-200">{email} • {institution}</p>
          </div>
        </div>

        <div className="flex bg-white/10 p-1 rounded-xl border border-white/20 text-xs">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3 py-1.5 rounded-lg font-bold transition ${activeTab === 'profile' ? 'bg-white text-[#173B7A]' : 'text-white hover:bg-white/10'}`}
          >
            Profile Info
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-3 py-1.5 rounded-lg font-bold transition ${activeTab === 'security' ? 'bg-white text-[#173B7A]' : 'text-white hover:bg-white/10'}`}
          >
            Security & RBAC
          </button>
        </div>
      </div>

      {activeTab === 'profile' ? (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">Personal Information</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-gray-700 font-bold mb-1">Full Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#173B7A]/20"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={email}
                className="w-full p-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs text-gray-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#173B7A]/20"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-1">Institution</label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#173B7A]/20"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#173B7A] hover:bg-[#0f2652] text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-xs"
            >
              <Save className="w-4 h-4" /> Save Profile
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleChangePassword} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">Security & Credentials</h3>

          <div className="space-y-3 text-xs max-w-md">
            <div>
              <label className="block text-gray-700 font-bold mb-1">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#173B7A]/20"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#173B7A]/20"
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-blue-900 text-[11px] font-medium">
              Your assigned Firebase Auth Custom Claims: <code className="bg-blue-100 px-1 py-0.5 rounded font-mono font-bold">roles: ['DELEGATE']</code>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#173B7A] hover:bg-[#0f2652] text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-xs"
            >
              <Lock className="w-4 h-4" /> Update Password
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
