import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { Menu, Bell, Shield, User as UserIcon, Check, LogOut, Sparkles, Search, RefreshCw } from 'lucide-react';

interface TopBarProps {
  currentTab: string;
  onOpenMobileSidebar: () => void;
  onSelectTab: (tab: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({ currentTab, onOpenMobileSidebar, onSelectTab }) => {
  const { currentUser, activeRole, setActiveRole, loginAsPreset, logout } = useAuth();
  const { notifications = [], markNotificationRead, refreshData, isLoading } = useApp();
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');

  const myNotifs = (notifications || []).filter((n) => n.userId === currentUser?.id);
  const unreadCount = myNotifs.filter((n) => !n.read).length;

  const getPageTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return { title: 'Delegate Dashboard', desc: 'Welcome back to your conference portal' };
      case 'application':
        return { title: 'Delegate Application', desc: 'Manage your committee preferences and bio' };
      case 'delegation-members':
        return { title: 'Delegation Management', desc: 'Manage registered group delegates' };
      case 'payment-centre':
        return { title: 'Payment Centre', desc: 'Fee breakdown, invoice & payment submission' };
      case 'allocations':
        return { title: 'Seat Allocations & Badge', desc: 'View assigned committee, country seat & QR badge' };
      case 'resources':
        return { title: 'Study Guides & Resources', desc: 'Official study guides, RoP, & schedules' };
      case 'documents':
        return { title: 'Document Uploads', desc: 'Submit government ID and formal passport photo' };
      case 'notifications':
        return { title: 'Notifications & Alerts', desc: 'All conference announcements and system notices' };
      case 'messages':
        return { title: 'Secretariat Messaging', desc: 'Direct message channel with Executive Board' };
      case 'profile':
      case 'profile-security':
        return { title: 'Profile & Security', desc: 'Manage your personal info and security credentials' };
      case 'resource-detail':
        return { title: 'Resource Details', desc: 'Study guide modules and reference downloads' };
      case 'verify':
        return { title: 'Public Badge Verification', desc: 'Authenticate delegate accreditation passes' };
      case 'support':
        return { title: 'Helpdesk & Support', desc: 'Frequently Asked Questions & Secretariat contact' };
      case 'sec-dashboard':
        return { title: 'Secretariat Overview', desc: 'Real-time registration KPIs and financial stats' };
      case 'sec-applications':
        return { title: 'Applications Management', desc: 'Review, approve, and manage delegate applications' };
      case 'sec-payments':
        return { title: 'Payment Verification', desc: 'Verify bKash, Nagad, and bank deposit transactions' };
      case 'sec-allocations':
        return { title: 'Allocation Engine', desc: 'Assign committee seats and country matrix' };
      case 'sec-badges':
        return { title: 'Accreditation Pass & Badge Management', desc: 'CR-80 300 DPI ID pass preview, bulk generation & ZIP export' };
      case 'sec-resources':
        return { title: 'Committees & Resources', desc: 'Publish study guides and manage committee details' };
      case 'sec-users':
        return { title: 'User Roles & Claims', desc: 'Manage user access levels and custom roles' };
      case 'sec-checkin':
        return { title: 'On-Site QR Check-In Scanner', desc: 'Scan delegate badges for real-time venue check-in' };
      case 'sec-reports':
        return { title: 'Reports & Export', desc: 'Generate delegate rosters and CSV analytics' };
      default:
        return { title: 'Portal Home', desc: 'BAIUSTMUN 2026' };
    }
  };

  const { title, desc } = getPageTitle(currentTab);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-3 sm:px-4 lg:px-8 py-3 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg shrink-0"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <img
          src="/dark.svg"
          alt="BAIUSTMUN 2026 Logo"
          className="lg:hidden w-8 h-8 object-contain shrink-0 drop-shadow-md"
          referrerPolicy="no-referrer"
        />

        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold font-serif-heading text-[#173B7A] leading-tight truncate">{title}</h2>
          <p className="text-xs text-gray-500 hidden sm:block truncate">{desc}</p>
        </div>
      </div>

      {/* Global Search Bar (Desktop / Tablet) */}
      <div className="hidden lg:flex items-center relative max-w-xs w-full mx-4">
        <Search className="w-4 h-4 absolute left-3 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={globalSearchQuery}
          onChange={(e) => setGlobalSearchQuery(e.target.value)}
          placeholder="Global search (delegates, committees, resources)..."
          className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F7F9FC] border border-[#E5EAF2] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#173B7A] focus:bg-white transition-all shadow-xs"
        />
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Role Quick Switcher Preset (For Evaluator Convenience) */}
        <div className="relative shrink-0">
          <button
            onClick={() => {
              setShowRoleDropdown(!showRoleDropdown);
              setShowNotifDropdown(false);
              setShowUserDropdown(false);
            }}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold hover:bg-amber-100 transition shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="hidden md:inline">Mode:</span>
            <span className="font-bold text-[#173B7A] text-[11px] sm:text-xs">{activeRole}</span>
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50 text-xs animate-in fade-in slide-in-from-top-2">
              <div className="px-3 py-1.5 border-b border-gray-100 text-[10px] font-bold uppercase text-gray-400">
                Switch Portal Perspective
              </div>

              <button
                onClick={() => {
                  loginAsPreset('user-del-1');
                  onSelectTab('dashboard');
                  setShowRoleDropdown(false);
                }}
                className="w-full text-left px-3 py-2.5 hover:bg-blue-50 flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-gray-800">Delegate Mode</p>
                  <p className="text-[10px] text-gray-500">Asfak Ahamed (Single Delegate)</p>
                </div>
                {activeRole === 'DELEGATE' && <Check className="w-4 h-4 text-[#173B7A]" />}
              </button>

              <button
                onClick={() => {
                  loginAsPreset('user-head-1');
                  onSelectTab('dashboard');
                  setShowRoleDropdown(false);
                }}
                className="w-full text-left px-3 py-2.5 hover:bg-blue-50 flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-gray-800">Head of Delegation</p>
                  <p className="text-[10px] text-gray-500">Sarah Chen (DUMUNA Group Head)</p>
                </div>
                {activeRole === 'HEAD' && <Check className="w-4 h-4 text-[#173B7A]" />}
              </button>

              <button
                onClick={() => {
                  loginAsPreset('user-ebm-app-1');
                  onSelectTab('dashboard');
                  setShowRoleDropdown(false);
                }}
                className="w-full text-left px-3 py-2.5 hover:bg-emerald-50 flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-emerald-900">EBM Applicant Mode</p>
                  <p className="text-[10px] text-emerald-700">Fahim Rahman (Pending Review)</p>
                </div>
                {activeRole === 'EXEC_BOARD_APPLICANT' && <Check className="w-4 h-4 text-emerald-600" />}
              </button>

              <button
                onClick={() => {
                  loginAsPreset('user-ebm-app-2');
                  onSelectTab('dashboard');
                  setShowRoleDropdown(false);
                }}
                className="w-full text-left px-3 py-2.5 hover:bg-blue-50 flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-[#173B7A]">Executive Board Mode</p>
                  <p className="text-[10px] text-gray-500">Elena Rostova (Chair - UNHRC)</p>
                </div>
                {activeRole === 'EXEC_BOARD' && <Check className="w-4 h-4 text-[#173B7A]" />}
              </button>

              <button
                onClick={() => {
                  loginAsPreset('user-sec-1');
                  onSelectTab('sec-dashboard');
                  setShowRoleDropdown(false);
                }}
                className="w-full text-left px-3 py-2.5 hover:bg-amber-50 flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-[#173B7A]">Secretariat Admin</p>
                  <p className="text-[10px] text-gray-500">Dr. Tariq Rahman (Sec General)</p>
                </div>
                {(activeRole === 'SECRETARIAT' || activeRole === 'ADMIN') && <Check className="w-4 h-4 text-[#173B7A]" />}
              </button>
            </div>
          )}
        </div>

        {/* Refresh / Reload Simulation Button */}
        <button
          onClick={() => refreshData()}
          disabled={isLoading}
          className="p-1.5 sm:p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-[#173B7A] transition shrink-0 title-tooltip"
          title="Simulate Data Refresh & Skeleton State"
          aria-label="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#173B7A]' : ''}`} />
        </button>

        {/* Notifications Popover */}
        <div className="relative shrink-0">
          <button
            onClick={() => {
              setShowNotifDropdown(!showNotifDropdown);
              setShowRoleDropdown(false);
              setShowUserDropdown(false);
            }}
            className="p-1.5 sm:p-2 rounded-lg text-gray-600 hover:bg-gray-100 relative transition shrink-0"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-72 sm:w-96 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                <span className="font-bold text-xs text-gray-900">Notifications ({myNotifs.length})</span>
                <button
                  onClick={() => {
                    onSelectTab('notifications');
                    setShowNotifDropdown(false);
                  }}
                  className="text-xs text-[#173B7A] font-semibold hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-gray-100">
                {myNotifs.length === 0 ? (
                  <p className="p-4 text-xs text-gray-500 text-center">No notifications yet</p>
                ) : (
                  myNotifs.slice(0, 5).map((n, idx) => (
                    <div
                      key={`${n.id}-${idx}`}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.linkUrl) onSelectTab(n.linkUrl.replace('/', ''));
                        setShowNotifDropdown(false);
                      }}
                      className={`p-3 text-xs cursor-pointer hover:bg-gray-50 transition ${
                        !n.read ? 'bg-blue-50/50' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-gray-900">{n.title}</span>
                        {!n.read && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                      </div>
                      <p className="text-gray-600 text-[11px] line-clamp-2">{n.message}</p>
                      <span className="text-[10px] text-gray-400 mt-1 block">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative shrink-0">
          <button
            onClick={() => {
              setShowUserDropdown(!showUserDropdown);
              setShowRoleDropdown(false);
              setShowNotifDropdown(false);
            }}
            className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 transition border border-gray-200 shrink-0"
            aria-label="User Profile"
          >
            {currentUser?.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#173B7A] text-white font-bold flex items-center justify-center text-xs shrink-0">
                {currentUser?.name?.charAt(0) || 'U'}
              </div>
            )}
          </button>

          {showUserDropdown && (
            <div className="absolute right-0 mt-2 w-56 sm:w-60 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50 text-xs animate-in fade-in slide-in-from-top-2">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="font-bold text-gray-900 truncate">{currentUser?.name}</p>
                <p className="text-[11px] text-gray-500 truncate">{currentUser?.email}</p>
                <p className="text-[10px] font-medium text-[#173B7A] mt-0.5 truncate">{currentUser?.institution}</p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    onSelectTab('application');
                    setShowUserDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2 text-gray-700"
                >
                  <UserIcon className="w-4 h-4 text-gray-500" /> My Profile & App
                </button>
                <button
                  onClick={() => {
                    logout();
                    setShowUserDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-red-50 flex items-center gap-2 text-rose-600 font-medium"
                >
                  <LogOut className="w-4 h-4 text-rose-600" /> Sign Out / Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
