import React from 'react';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/common/StatCard';
import { MiniChart } from '../../components/common/MiniChart';
import { Skeleton, StatCardSkeleton, TableSkeleton } from '../../components/common/Skeleton';
import { DashboardSkeleton } from '../../components/common/SkeletonLoaders';
import {
  Users,
  CheckSquare,
  DollarSign,
  Grid,
  Sparkles,
  ShieldCheck,
  QrCode,
  Layers,
  Award,
  Bell,
  CheckCircle2,
  Clock,
  UserCheck,
  Megaphone,
} from 'lucide-react';

interface SecretariatDashboardPageProps {
  onSelectTab: (tab: string) => void;
}

export const SecretariatDashboardPage: React.FC<SecretariatDashboardPageProps> = ({ onSelectTab }) => {
  const { committees, applications, payments, allocations, ebmApplications, autoAllocateAllPending, isLoading } = useApp();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const totalApps = applications.length;
  const approvedApps = applications.filter((a) => a.status === 'APPROVED').length;
  const pendingApps = applications.filter((a) => a.status === 'PENDING' || a.status === 'UNDER_REVIEW').length;
  const pendingEbm = (ebmApplications || []).filter((e) => e.status === 'pending').length;

  const verifiedPayments = payments.filter((p) => p.status === 'VERIFIED');
  const pendingPayments = payments.filter((p) => p.status === 'PENDING_VERIFICATION');
  const totalRevenue = verifiedPayments.reduce((acc, p) => acc + p.amount, 0);

  const totalSeats = committees.reduce((acc, c) => acc + c.totalSeats, 0);
  const filledSeats = allocations.length;
  const checkedInCount = allocations.filter((a) => a.checkedIn).length;

  const financeChartData = [
    { name: 'Wk 1', Revenue: 45000, Target: 50000 },
    { name: 'Wk 2', Revenue: 120000, Target: 100000 },
    { name: 'Wk 3', Revenue: 280000, Target: 200000 },
    { name: 'Wk 4', Revenue: 490000, Target: 350000 },
    { name: 'Wk 5', Revenue: totalRevenue || 650000, Target: 500000 },
  ];

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      {/* Top Header */}
      <div className="bg-[#173B7A] rounded-2xl p-6 sm:p-8 text-white shadow-card relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C9A227]/20 border border-[#C9A227]/30 text-[#C9A227] text-xs font-bold">
            <ShieldCheck className="w-4 h-4" /> Executive Secretariat Command Centre
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif-heading font-extrabold tracking-tight">
            BAIUSTMUN 2026 Admin Portal
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
            Real-time management for delegate registrations, bKash & card payments, committee matrix allocations, and entrance QR accreditation.
          </p>
        </div>

        <button
          onClick={() => autoAllocateAllPending()}
          className="px-5 py-3 bg-[#C9A227] hover:bg-amber-400 text-[#173B7A] font-extrabold text-xs rounded-xl shadow-md flex items-center gap-2 shrink-0 transition"
        >
          <Sparkles className="w-4 h-4" /> Run Seat Allocation Engine
        </button>
      </div>

      {/* Widget Grid (Stat Cards min-width 260px) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Applications"
          value={totalApps}
          subtext={`${approvedApps} Approved · ${pendingApps} Pending`}
          icon={Users}
          accentColor="#173B7A"
          trend="+18% vs 2025"
          trendType="up"
        />
        <StatCard
          title="Revenue Cleared"
          value={`BDT ${totalRevenue.toLocaleString()}`}
          subtext={`${verifiedPayments.length} Verified Payments`}
          icon={DollarSign}
          accentColor="#1F8A70"
          trend="88% Target Reached"
          trendType="up"
        />
        <StatCard
          title="Seat Allocation"
          value={`${filledSeats} / ${totalSeats}`}
          subtext={`${Math.round((filledSeats / (totalSeats || 1)) * 100)}% Matrix Capacity`}
          icon={Grid}
          accentColor="#C9A227"
          trend="Balanced Distribution"
          trendType="neutral"
        />
        <StatCard
          title="Venue Check-Ins"
          value={checkedInCount}
          subtext="Scanned Gate Passes"
          icon={QrCode}
          accentColor="#4F8BFF"
          onClick={() => onSelectTab('sec-checkin')}
          badge="Live QR"
        />
      </div>

      {/* Main Content Split Zone */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Financial Cumulative Revenue Chart & Committee Fill Rates */}
        <div className="lg:col-span-2 space-y-6">
          {/* Finance Chart (Cumulative Revenue) */}
          <div className="bg-white rounded-2xl p-5 border border-[#E5EAF2] shadow-card space-y-3">
            <div className="flex items-center justify-between border-b border-[#E5EAF2] pb-3">
              <div>
                <h3 className="font-serif-heading font-bold text-sm text-[#173B7A] flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-[#1F8A70]" /> Cumulative Revenue Growth (BDT)
                </h3>
                <p className="text-xs text-gray-500">Weekly bKash, Nagad, and bank deposit collections</p>
              </div>
              <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-[#1F8A70]/15 text-[#1F8A70]">
                BDT {totalRevenue.toLocaleString()} Total
              </span>
            </div>

            <MiniChart
              type="area"
              data={financeChartData}
              dataKeys={[
                { key: 'Revenue', color: '#1F8A70', name: 'Verified Revenue' },
                { key: 'Target', color: '#4F8BFF', name: 'Target Projection' },
              ]}
              height={220}
            />
          </div>

          {/* Committee Fill Rate (Stacked Progress Bars) */}
          <div className="bg-white rounded-2xl p-5 border border-[#E5EAF2] shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5EAF2] pb-3">
              <h3 className="font-serif-heading font-bold text-sm text-[#173B7A] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#C9A227]" /> Committee Fill Rate & Matrix Occupancy
              </h3>
              <button
                onClick={() => onSelectTab('sec-resources')}
                className="text-xs text-[#173B7A] font-bold hover:underline"
              >
                Manage Committees
              </button>
            </div>

            <div className="space-y-3">
              {committees.map((c) => {
                const filled = allocations.filter((a) => a.committeeCode === c.code).length;
                const pct = Math.round((filled / c.totalSeats) * 100);

                return (
                  <div key={c.id} className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E5EAF2] space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-[#173B7A]">
                        {c.code} - {c.name}
                      </span>
                      <span className="text-gray-700">
                        {filled} / {c.totalSeats} Seats ({pct}%)
                      </span>
                    </div>

                    <div className="w-full bg-[#E5EAF2] rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-[#173B7A] h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 1 Column: On-site Entrance Check-in & Activity Log */}
        <div className="space-y-6">
          {/* Gate Scanner Card */}
          <div className="bg-[#173B7A] text-white rounded-2xl p-5 shadow-card space-y-3 relative overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-[#C9A227] text-[#173B7A] flex items-center justify-center">
              <QrCode className="w-6 h-6 stroke-[2.2]" />
            </div>
            <h3 className="font-serif-heading font-bold text-base">On-Site QR Entrance Scanner</h3>
            <p className="text-xs text-blue-100/90 leading-relaxed">
              Verify delegate credentials and record venue admittance at the Cumilla Cantonment auditorium gate.
            </p>

            <button
              onClick={() => onSelectTab('sec-checkin')}
              className="w-full py-2.5 bg-[#C9A227] hover:bg-amber-400 text-[#173B7A] font-black text-xs rounded-xl shadow-md transition"
            >
              Open Gate Scanner
            </button>
          </div>

          {/* Recent Activity Log */}
          <div className="bg-white rounded-2xl p-5 border border-[#E5EAF2] shadow-card space-y-3">
            <h3 className="font-serif-heading font-bold text-sm text-[#173B7A] border-b border-[#E5EAF2] pb-3 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#173B7A]" /> Live Activity Audit Log
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-[#E5EAF2] space-y-1">
                <div className="flex items-center justify-between font-bold text-[#173B7A]">
                  <span>TrxID #BK8821 verified</span>
                  <span className="text-[10px] text-gray-400">2 mins ago</span>
                </div>
                <p className="text-gray-600 text-[11px]">BDT 3,500 cleared for Delegate Asfak Ahamed.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-[#E5EAF2] space-y-1">
                <div className="flex items-center justify-between font-bold text-[#173B7A]">
                  <span>Seat UNSC-FRA Allocated</span>
                  <span className="text-[10px] text-gray-400">14 mins ago</span>
                </div>
                <p className="text-gray-600 text-[11px]">Automated match rendered for UNSC committee.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-[#E5EAF2] space-y-1">
                <div className="flex items-center justify-between font-bold text-[#173B7A]">
                  <span>EBM Application Approved</span>
                  <span className="text-[10px] text-gray-400">1 hr ago</span>
                </div>
                <p className="text-gray-600 text-[11px]">Elena Rostova approved as UNHRC Chair.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
