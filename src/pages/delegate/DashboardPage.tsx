import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { StatusChip } from '../../components/common/StatusChip';
import { ProgressRing } from '../../components/common/ProgressRing';
import { DelegateQRModal } from '../../components/common/DelegateQRModal';
import { Skeleton, StatCardSkeleton, TableSkeleton } from '../../components/common/Skeleton';
import { DashboardSkeleton } from '../../components/common/SkeletonLoaders';
import {
  Sparkles,
  CreditCard,
  Award,
  BookOpen,
  ArrowRight,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  HelpCircle,
  Smartphone,
  Bell,
  Check,
} from 'lucide-react';

interface DashboardPageProps {
  onSelectTab: (tab: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onSelectTab }) => {
  const { currentUser, activeRole } = useAuth();
  const { applications, payments, allocations, notifications, ebmApplications, isLoading } = useApp();
  const [showQrModal, setShowQrModal] = useState(false);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const isEbmApplicant =
    activeRole === 'EXEC_BOARD_APPLICANT' ||
    currentUser?.roles?.includes('EXEC_BOARD_APPLICANT');

  const myEbmApp = ebmApplications.find(
    (a) => a.applicantUid === currentUser?.id || a.applicantEmail === currentUser?.email
  );

  const myApp = applications.find((a) => a.userId === currentUser?.id);
  const myPayment = payments.find((p) => p.userId === currentUser?.id);
  const myAlloc = allocations.find((a) => a.delegateId === currentUser?.id);

  if (isEbmApplicant) {
    const isApproved = myEbmApp?.status === 'approved';
    const isRejected = myEbmApp?.status === 'rejected';

    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Banner */}
        <div className="bg-[#173B7A] rounded-2xl p-6 sm:p-8 text-white shadow-card space-y-3 relative overflow-hidden">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C9A227]/20 text-[#C9A227] font-bold text-xs border border-[#C9A227]/30">
            <Sparkles className="w-3.5 h-3.5" /> Executive Board Applicant Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif-heading font-extrabold tracking-tight">
            Welcome, {currentUser?.name || 'Applicant'}
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
            Your application to serve on the Executive Board at BAIUSTMUN 2026 is stored securely.
          </p>
        </div>

        {/* Application Status Card */}
        <div className="bg-white rounded-2xl border border-[#E5EAF2] p-6 shadow-card space-y-6">
          <div className="flex items-center justify-between border-b border-[#E5EAF2] pb-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">
                Registration Reference #{myEbmApp?.id || 'EBM-APP-NEW'}
              </span>
              <h2 className="text-lg font-serif-heading font-extrabold text-[#173B7A]">Application Review Status</h2>
            </div>

            <div>
              <StatusChip status={myEbmApp?.status || 'PENDING'} size="lg" />
            </div>
          </div>

          {/* Alert Callout */}
          {isApproved ? (
            <div className="bg-[#1F8A70]/10 border border-[#1F8A70]/30 rounded-xl p-4 text-xs text-[#1F8A70] space-y-1">
              <p className="font-bold text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#1F8A70]" /> Executive Board Claim Granted!
              </p>
              <p>
                The Secretariat has approved your Executive Board application. Please log out and log back in to refresh your account permissions and access committee details.
              </p>
            </div>
          ) : isRejected ? (
            <div className="bg-[#E74C3C]/10 border border-[#E74C3C]/30 rounded-xl p-4 text-xs text-[#E74C3C] space-y-1">
              <p className="font-bold text-sm">Application Update</p>
              <p>
                Due to high seat demand, we were unable to offer a dais seat for this edition. You are warmly invited to register as an Individual Delegate or Head of Delegation.
              </p>
            </div>
          ) : (
            <div className="bg-[#C9A227]/10 border border-[#C9A227]/30 rounded-xl p-4 text-xs text-[#8F6E12] space-y-1">
              <p className="font-bold text-sm flex items-center gap-2">
                <Clock className="w-4 h-4" /> Under Active Secretariat Review
              </p>
              <p>
                The Director General and Executive Board Board are assessing your preferred committees and CV credentials. You will receive an email and in-portal alert when a decision is rendered.
              </p>
            </div>
          )}

          {/* Details Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#F7F9FC] p-4 rounded-xl border border-[#E5EAF2]">
            <div>
              <span className="text-gray-400 font-bold text-[10px] uppercase block">Institution</span>
              <span className="font-semibold text-[#1F2937]">{myEbmApp?.institution || currentUser?.institution}</span>
            </div>
            <div>
              <span className="text-gray-400 font-bold text-[10px] uppercase block">Nationality</span>
              <span className="font-semibold text-[#1F2937]">{myEbmApp?.country || currentUser?.country}</span>
            </div>
            <div>
              <span className="text-gray-400 font-bold text-[10px] uppercase block">Preferred Committees</span>
              <span className="font-semibold text-[#1F2937]">
                {myEbmApp?.preferredCommittees.join(', ') || 'UNSC, DISEC'}
              </span>
            </div>
            <div>
              <span className="text-gray-400 font-bold text-[10px] uppercase block">Submitted At</span>
              <span className="font-semibold text-[#1F2937]">
                {myEbmApp?.submittedAt
                  ? new Date(myEbmApp.submittedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'Just now'}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Determine current stepper index (0..4)
  let stepperIndex = 0;
  if (myApp) {
    if (myApp.status === 'APPROVED') {
      stepperIndex = 2; // Fee Payment
      if (myPayment && myPayment.status === 'VERIFIED') {
        stepperIndex = 3; // Allocation
        if (myAlloc) {
          stepperIndex = 4; // QR Pass Ready
        }
      }
    } else {
      stepperIndex = 1; // Secretariat Review
    }
  }



  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      {/* Top Banner */}
      <div className="bg-[#173B7A] rounded-2xl p-6 sm:p-8 text-white shadow-card relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-60 h-60 rounded-full bg-white/5 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C9A227]/20 border border-[#C9A227]/30 text-[#C9A227] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> BAIUSTMUN 2026 Portal
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif-heading font-extrabold tracking-tight">
              Welcome, {currentUser?.name || 'Delegate'}!
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Your central diplomatic portal for BAIUSTMUN 2026, BAIUST, Cumilla 3501. Track registration status, fee clearance, seat matrix, and committee study guides below.
            </p>
          </div>

          {/* Conference Date & Countdown Tile */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15 text-center min-w-[220px] self-stretch md:self-auto flex flex-col justify-center">
            <div className="flex items-center justify-center gap-1.5 text-[#C9A227] text-xs font-bold uppercase tracking-wider mb-1">
              <Calendar className="w-4 h-4" /> Conference Date
            </div>
            <p className="text-xl font-brand font-extrabold text-white">NOVEMBER 7-9, 2026</p>
            <div className="flex items-center justify-center gap-1 text-[11px] text-blue-200 mt-1">
              <MapPin className="w-3 h-3 text-[#C9A227]" /> BAIUST, Cumilla 3501
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Zone (Two-Column Grid > lg, Single-Column < lg) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Payment Status, Allocation, and Chart */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Payment Status Card (Progress Ring in Soft Gold) */}
            <div className="bg-white rounded-2xl p-5 border border-[#E5EAF2] shadow-card flex items-center justify-between gap-4 card-hover-transition">
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Payment Clearance</span>
                <h3 className="text-base font-serif-heading font-bold text-[#173B7A]">Registration Fee</h3>
                <p className="text-xs text-gray-500">
                  {myPayment?.status === 'VERIFIED'
                    ? '100% Cleared & Verified'
                    : myPayment?.status === 'PENDING_VERIFICATION'
                    ? 'Pending Verification'
                    : 'Unpaid - BDT 3,500 Due'}
                </p>
                <button
                  onClick={() => onSelectTab('payment-centre')}
                  className="btn-primary text-xs h-8 px-3 mt-1"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  {myPayment?.status === 'VERIFIED' ? 'View Invoice' : 'Pay Registration'}
                </button>
              </div>

              <ProgressRing
                progress={myPayment?.status === 'VERIFIED' ? 100 : myPayment?.status === 'PENDING_VERIFICATION' ? 50 : 0}
                size={100}
                strokeWidth={9}
                color="#C9A227"
                label={myPayment?.status === 'VERIFIED' ? '100%' : myPayment?.status === 'PENDING_VERIFICATION' ? '50%' : '0%'}
                sublabel={myPayment?.status === 'VERIFIED' ? 'Paid' : 'Due'}
              />
            </div>

            {/* Allocation Card (Committee Badge, Country Flag) */}
            <div className="bg-white rounded-2xl p-5 border border-[#E5EAF2] shadow-card space-y-3 card-hover-transition flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Assigned Seat</span>
                  {myAlloc ? (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#1F8A70]/15 text-[#1F8A70]">
                      Allocated
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#C9A227]/20 text-[#8F6E12]">
                      In Matrix
                    </span>
                  )}
                </div>

                {myAlloc ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🇺🇳</span>
                      <div>
                        <h4 className="font-extrabold text-sm text-[#173B7A]">{myAlloc.country}</h4>
                        <p className="text-xs text-gray-500">{myAlloc.committeeName} ({myAlloc.committeeCode})</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="font-bold text-sm text-gray-800">Matching Committee Seat...</p>
                    <p className="text-xs text-gray-500">
                      Your preferences (UNSC, DISEC) are being mapped by the Secretariat Allocation Engine.
                    </p>
                  </div>
                )}
              </div>

              <button
                onClick={() => (myAlloc ? setShowQrModal(true) : onSelectTab('allocations'))}
                className="btn-secondary text-xs h-8 px-3 w-full justify-center mt-2"
              >
                {myAlloc ? (
                  <>
                    <Smartphone className="w-3.5 h-3.5" /> Open Mobile Pass
                  </>
                ) : (
                  <>
                    <Award className="w-3.5 h-3.5" /> Check Allocation Details
                  </>
                )}
              </button>
            </div>
          </div>


        </div>

        {/* Right 1 Column: Timeline & Notifications Feed */}
        <div className="space-y-6">
          {/* Timeline Card (Countdown Bar in Emerald Teal) */}
          <div className="bg-white rounded-2xl p-5 border border-[#E5EAF2] shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-heading font-bold text-sm text-[#173B7A]">Conference Countdown</h3>
              <span className="text-xs font-bold text-[#1F8A70]">63 Days Left</span>
            </div>

            {/* Countdown Progress Bar in Emerald Teal */}
            <div className="space-y-1.5">
              <div className="w-full h-2.5 rounded-full bg-[#E5EAF2] overflow-hidden">
                <div className="h-full bg-[#1F8A70] rounded-full transition-all duration-500" style={{ width: '70%' }} />
              </div>
              <div className="flex justify-between text-[10px] text-gray-500 font-semibold">
                <span>Registration Opened</span>
                <span>Opening Ceremony</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E5EAF2] text-xs space-y-2">
              <div className="flex items-center gap-2 text-[#173B7A] font-bold">
                <Clock className="w-3.5 h-3.5 text-[#C9A227]" /> Key Deadlines
              </div>
              <ul className="space-y-1 text-gray-600 text-[11px]">
                <li className="flex justify-between">
                  <span>Early Bird Fee Payment:</span>
                  <span className="font-bold text-gray-800">Sept 15, 2026</span>
                </li>
                <li className="flex justify-between">
                  <span>Study Guide & ROP Release:</span>
                  <span className="font-bold text-gray-800">Sept 20, 2026</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Notifications List */}
          <div className="bg-white rounded-2xl p-5 border border-[#E5EAF2] shadow-card space-y-3">
            <div className="flex items-center justify-between border-b border-[#E5EAF2] pb-3">
              <h3 className="font-serif-heading font-bold text-sm text-[#173B7A] flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-[#C9A227]" /> Announcements
              </h3>
              <button
                onClick={() => onSelectTab('notifications')}
                className="text-xs text-[#173B7A] font-bold hover:underline"
              >
                View All
              </button>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto">
              {(notifications || [])
                .filter((n) => n.userId === currentUser?.id || n.userId === 'ALL')
                .slice(0, 4)
                .map((n, idx) => (
                  <div
                    key={`${n.id}-${idx}`}
                    className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E5EAF2] text-xs space-y-1 hover:border-[#173B7A]/30 transition"
                  >
                    <p className="font-bold text-[#173B7A]">{n.title}</p>
                    <p className="text-gray-600 line-clamp-2 text-[11px]">{n.message}</p>
                    <span className="text-[10px] text-gray-400 block pt-0.5">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile QR Pass Modal */}
      {showQrModal && myAlloc && (
        <DelegateQRModal allocation={myAlloc} onClose={() => setShowQrModal(false)} />
      )}
    </div>
  );
};
