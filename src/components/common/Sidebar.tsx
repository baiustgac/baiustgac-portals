import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  FileText,
  Users,
  CreditCard,
  Award,
  BookOpen,
  FolderUp,
  Bell,
  HelpCircle,
  ShieldCheck,
  CheckSquare,
  DollarSign,
  Grid,
  Layers,
  UserCheck,
  QrCode,
  BarChart3,
  Globe,
  X,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  currentTab?: string;
  activeTab?: string;
  onSelectTab: (tab: string) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  activeTab,
  onSelectTab,
  isOpenMobile = false,
  onCloseMobile = () => {},
}) => {
  const { activeRole, currentUser } = useAuth();
  const { notifications = [], applications = [], payments = [], ebmApplications = [] } = useApp();

  const selectedTab = currentTab || activeTab || 'dashboard';
  const isSec = activeRole === 'SECRETARIAT' || activeRole === 'ADMIN';
  const isEb = activeRole === 'EXEC_BOARD';
  const isEbmApplicant = activeRole === 'EXEC_BOARD_APPLICANT';

  // Counts for badges
  const unreadNotifs = (notifications || []).filter((n) => !n.read && n.userId === currentUser?.id).length;
  const pendingApps = (applications || []).filter((a) => a.status === 'PENDING' || a.status === 'UNDER_REVIEW').length;
  const pendingPayments = (payments || []).filter((p) => p.status === 'PENDING_VERIFICATION').length;
  const pendingEbmApps = (ebmApplications || []).filter((a) => a.status === 'pending').length;

  const ebmApplicantNav = [
    { id: 'dashboard', label: 'EBM Review Status', icon: LayoutDashboard },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs > 0 ? unreadNotifs : null },
    { id: 'profile', label: 'Profile & Credentials', icon: UserCheck },
    { id: 'support', label: 'Support & FAQs', icon: HelpCircle },
  ];

  const execBoardNav = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'resources', label: 'Study Guides & RoP', icon: BookOpen },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs > 0 ? unreadNotifs : null },
    { id: 'profile', label: 'Profile & Credentials', icon: UserCheck },
    { id: 'support', label: 'Support & FAQs', icon: HelpCircle },
  ];

  const delegateNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'application', label: 'My Application', icon: FileText },
    ...(currentUser?.isHeadOfDelegation || activeRole === 'HEAD'
      ? [{ id: 'delegation-members', label: 'Delegation Members', icon: Users }]
      : []),
    { id: 'payment-centre', label: 'Payment Centre', icon: CreditCard },
    { id: 'allocations', label: 'Allocations & Badge', icon: Award },
    { id: 'resources', label: 'Study Guides & RoP', icon: BookOpen },
    { id: 'documents', label: 'Document Uploads', icon: FolderUp },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs > 0 ? unreadNotifs : null },
    { id: 'profile', label: 'Profile & Security', icon: UserCheck },
    { id: 'verify', label: 'Public Badge Verify', icon: QrCode },
    { id: 'support', label: 'Support & FAQs', icon: HelpCircle },
  ];

  const secretariatNav = [
    { id: 'sec-dashboard', label: 'Overview Metrics', icon: ShieldCheck },
    { id: 'sec-applications', label: 'Applications', icon: CheckSquare, badge: pendingApps > 0 ? pendingApps : null },
    { id: 'sec-ebm-apps', label: 'EBM Applications', icon: UserCheck, badge: pendingEbmApps > 0 ? pendingEbmApps : null },
    { id: 'sec-payments', label: 'Payment Verification', icon: DollarSign, badge: pendingPayments > 0 ? pendingPayments : null },
    { id: 'sec-allocations', label: 'Allocation Engine', icon: Grid },
    { id: 'sec-badges', label: 'Badges & Accreditation', icon: CreditCard },
    { id: 'sec-resources', label: 'Committees & Resources', icon: Layers },
    { id: 'sec-users', label: 'User Roles & Claims', icon: UserCheck },
    { id: 'sec-checkin', label: 'On-Site QR Check-In', icon: QrCode },
    { id: 'sec-reports', label: 'Reports & Export', icon: BarChart3 },
  ];

  const navItems = isSec ? secretariatNav : isEb ? execBoardNav : isEbmApplicant ? ebmApplicantNav : delegateNav;

  const handleNavClick = (id: string) => {
    onSelectTab(id);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static top-0 left-0 bottom-0 z-50 w-64 bg-[#173B7A] text-white flex flex-col transition-transform duration-300 ease-in-out shrink-0 ${
          isOpenMobile ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Header Branding */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/dark.svg"
              alt="BAIUSTMUN 2026 Logo"
              className="w-8 h-8 object-contain drop-shadow-md shrink-0"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="font-brand font-bold text-base tracking-wide leading-tight text-white">BAIUSTMUN 2026</h1>
              <p className="text-[11px] text-amber-300 font-medium tracking-wider uppercase">Conference 2026</p>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="lg:hidden text-white/70 hover:text-white p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Portal Scope Switch Badge */}
        <div className="px-5 pt-4 pb-2">
          <div className="px-3 py-1.5 rounded-md bg-white/10 border border-white/15 text-xs flex items-center justify-between text-amber-200">
            <span className="font-semibold tracking-wider uppercase text-[10px]">
              {isSec
                ? 'Secretariat Control'
                : isEb
                ? 'Executive Board Dais'
                : isEbmApplicant
                ? 'EBM Applicant Portal'
                : activeRole === 'HEAD'
                ? 'Head Delegation'
                : 'Delegate Portal'}
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
        </div>

        {/* Navigation Menu */}
        <nav id="sidebar-nav" className="flex-1 px-3 py-3 overflow-y-auto space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = selectedTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-200 ease-in-out ${
                  isActive
                    ? 'bg-white text-[#173B7A] font-semibold shadow-xs'
                    : 'text-blue-100 hover:bg-white/12 hover:text-white hover:shadow-xs hover:translate-x-0.5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 transition-colors duration-200 ${isActive ? 'text-[#173B7A]' : 'text-blue-200 group-hover:text-white'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge ? (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#C9A227] text-[#173B7A] shadow-xs">
                    {item.badge}
                  </span>
                ) : (
                  isActive && <ChevronRight className="w-3.5 h-3.5 text-[#173B7A]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Avatar Card */}
        <div className="p-3 border-t border-white/10 bg-black/15">
          <div className="p-2.5 rounded-xl bg-white/10 border border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {currentUser?.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/20"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#C9A227] text-[#173B7A] font-extrabold flex items-center justify-center text-xs shrink-0 shadow-xs">
                  {currentUser?.name?.charAt(0) || 'D'}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-bold text-xs text-white truncate">{currentUser?.name || 'User'}</p>
                <p className="text-[10px] text-amber-200/90 truncate capitalize">{activeRole.toLowerCase().replace('_', ' ')}</p>
              </div>
            </div>

            <button
              onClick={() => handleNavClick('profile')}
              className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[10px] font-bold text-amber-300 shrink-0 transition"
            >
              Account
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="px-4 py-2.5 border-t border-white/10 bg-black/20 text-[10px] text-blue-200/80 flex items-center justify-between">
          <span className="font-medium">BAIUSTMUN 2026</span>
          <span className="font-mono text-amber-300/90">v2.4.0</span>
        </div>
      </aside>
    </>
  );
};
