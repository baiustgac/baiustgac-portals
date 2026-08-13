import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { EmailLog } from '../../types';
import { EmailPreviewModal } from '../../components/common/EmailPreviewModal';
import { DashboardSkeleton, TableSkeleton } from '../../components/common/SkeletonLoaders';
import { 
  Download, 
  BarChart3, 
  Users, 
  FileSpreadsheet, 
  CreditCard, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  FileText,
  DollarSign,
  ArrowDownToLine,
  Layers,
  Mail,
  Eye,
  Send
} from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';

const escapeCsvCell = (val: any): string => {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
};

const downloadCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
  const content = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\n');

  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const ReportsAnalyticsPage: React.FC = () => {
  const { applications = [], payments = [], allocations = [], committees = [], emailLogs = [], isLoading } = useApp();

  if (isLoading) {
    return <DashboardSkeleton />;
  }
  const [activeTab, setActiveTab] = useState<'APPLICATIONS' | 'PAYMENTS' | 'ALLOCATIONS' | 'EMAIL_LOGS'>('APPLICATIONS');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedEmail, setSelectedEmail] = useState<EmailLog | null>(null);

  // Stats Calculations
  const verifiedPayments = useMemo(() => payments.filter((p) => p.status === 'VERIFIED'), [payments]);
  const pendingPayments = useMemo(() => payments.filter((p) => p.status === 'PENDING_VERIFICATION'), [payments]);
  const totalVerifiedRevenue = useMemo(
    () => verifiedPayments.reduce((sum, p) => sum + (p.amount || 0), 0),
    [verifiedPayments]
  );
  const pendingPaymentAmount = useMemo(
    () => pendingPayments.reduce((sum, p) => sum + (p.amount || 0), 0),
    [pendingPayments]
  );
  const approvedApps = useMemo(() => applications.filter((a) => a.status === 'APPROVED'), [applications]);
  const checkedInAllocations = useMemo(() => allocations.filter((a) => a.checkedIn), [allocations]);

  // Export 1: Application Data CSV
  const handleExportApplicationsCsv = () => {
    const headers = [
      'Application ID',
      'Applicant Name',
      'Applicant Email',
      'Phone Number',
      'Institution',
      'Applicant Type',
      'Delegation Name',
      'Passport / NID',
      'MUN Experience Count',
      'Committee Preference 1',
      'Committee Preference 2',
      'Committee Preference 3',
      'Application Status',
      'Submitted Date',
      'Review Notes',
    ];

    const rows = applications.map((app) => [
      app.id,
      app.applicantName,
      app.applicantEmail,
      app.phone || 'N/A',
      app.institution,
      app.applicantType,
      app.delegationName || 'N/A',
      app.passportOrNid || 'N/A',
      app.munExperienceCount ?? 0,
      app.committeePreferences?.[0] || 'N/A',
      app.committeePreferences?.[1] || 'N/A',
      app.committeePreferences?.[2] || 'N/A',
      app.status,
      app.submittedAt ? new Date(app.submittedAt).toLocaleString() : 'N/A',
      app.reviewNotes || '',
    ]);

    downloadCsv(`BAIUST_MUN_2026_Applications_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  // Export 2: Payment Summaries CSV
  const handleExportPaymentsCsv = () => {
    const headers = [
      'Payment ID',
      'User ID',
      'Payer Name',
      'Payer Email',
      'Delegation ID',
      'Amount',
      'Currency',
      'Payment Method',
      'Transaction ID / Ref',
      'Sender Account / Phone',
      'Payment Status',
      'Submission Date',
      'Verification Date',
      'Notes',
    ];

    const rows = payments.map((pay) => [
      pay.id,
      pay.userId,
      pay.userName,
      pay.userEmail,
      pay.delegationId || 'N/A',
      pay.amount,
      pay.currency || 'BDT',
      pay.method,
      pay.transactionId || 'N/A',
      pay.senderPhoneOrAccount || 'N/A',
      pay.status,
      pay.createdAt ? new Date(pay.createdAt).toLocaleString() : 'N/A',
      pay.verifiedAt ? new Date(pay.verifiedAt).toLocaleString() : 'N/A',
      pay.notes || '',
    ]);

    downloadCsv(`BAIUST_MUN_2026_Payment_Summaries_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  // Export 3: Master Allocations Roster CSV
  const handleExportAllocationsCsv = () => {
    const headers = [
      'Allocation ID',
      'Delegate Name',
      'Delegate Email',
      'Institution',
      'Committee Code',
      'Assigned Country',
      'Seat Role',
      'Payment Status',
      'Checked-In',
      'Checked-In Time',
      'Allocation Date',
    ];

    const rows = allocations.map((alloc) => {
      const pay = payments.find((p) => p.userId === alloc.delegateId);
      return [
        alloc.id,
        alloc.delegateName,
        alloc.delegateEmail,
        alloc.institution,
        alloc.committeeCode,
        alloc.country,
        alloc.seatRole || 'Delegate',
        pay?.status || 'UNPAID',
        alloc.checkedIn ? 'YES' : 'NO',
        alloc.checkedInAt ? new Date(alloc.checkedInAt).toLocaleString() : 'N/A',
        alloc.allocatedAt ? new Date(alloc.allocatedAt).toLocaleString() : 'N/A',
      ];
    });

    downloadCsv(`BAIUST_MUN_2026_Master_Allocations_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  // Export 4: Consolidated Executive Roster CSV
  const handleExportConsolidatedCsv = () => {
    const headers = [
      'User ID',
      'Applicant Name',
      'Applicant Email',
      'Phone',
      'Institution',
      'Application Status',
      'Payment Status',
      'Amount Paid (BDT)',
      'Payment Method',
      'Transaction Ref',
      'Committee Assigned',
      'Country Assigned',
      'Onsite Check-in',
      'Application Submission Date',
    ];

    const rows = applications.map((app) => {
      const pay = payments.find((p) => p.userId === app.userId);
      const alloc = allocations.find((a) => a.delegateId === app.userId);

      return [
        app.userId,
        app.applicantName,
        app.applicantEmail,
        app.phone || 'N/A',
        app.institution,
        app.status,
        pay?.status || 'UNPAID',
        pay?.amount || 0,
        pay?.method || 'N/A',
        pay?.transactionId || 'N/A',
        alloc?.committeeCode || 'UNASSIGNED',
        alloc?.country || 'UNASSIGNED',
        alloc?.checkedIn ? 'YES' : 'NO',
        app.submittedAt ? new Date(app.submittedAt).toLocaleString() : 'N/A',
      ];
    });

    downloadCsv(`BAIUST_MUN_2026_Consolidated_Executive_Report_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  // Export 5: Automated Email Alerts Audit Log CSV
  const handleExportEmailLogsCsv = () => {
    const headers = [
      'Email Log ID',
      'Recipient Name',
      'Recipient Email',
      'User ID',
      'Category',
      'Subject',
      'Plain Body',
      'Dispatch Status',
      'Sent Timestamp',
    ];

    const rows = emailLogs.map((log) => [
      log.id,
      log.recipientName,
      log.recipientEmail,
      log.userId,
      log.category,
      log.subject,
      log.bodyText,
      log.status,
      log.sentAt ? new Date(log.sentAt).toLocaleString() : 'N/A',
    ]);

    downloadCsv(`BAIUST_MUN_2026_Email_Alerts_Audit_Log_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  // Filtered Data for Preview Table
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        app.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.applicantEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.institution.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  const filteredPayments = useMemo(() => {
    return payments.filter((pay) => {
      const matchesSearch =
        pay.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pay.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pay.transactionId?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || pay.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [payments, searchTerm, statusFilter]);

  const filteredAllocations = useMemo(() => {
    return allocations.filter((alloc) => {
      const matchesSearch =
        alloc.delegateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alloc.delegateEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alloc.committeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alloc.country.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'CHECKED_IN' && alloc.checkedIn) ||
        (statusFilter === 'NOT_CHECKED_IN' && !alloc.checkedIn);
      return matchesSearch && matchesStatus;
    });
  }, [allocations, searchTerm, statusFilter]);

  const filteredEmailLogs = useMemo(() => {
    return emailLogs.filter((log) => {
      const matchesSearch =
        log.recipientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.recipientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.subject.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = statusFilter === 'ALL' || log.category === statusFilter;
      return matchesSearch && matchesCategory;
    });
  }, [emailLogs, searchTerm, statusFilter]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#173B7A] mb-1">
            <BarChart3 className="w-4 h-4" /> Secretariat Data & Reports Hub
          </div>
          <h2 className="text-xl font-bold text-gray-900">Reports, Analytics & Data Export</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Export official Secretariat CSV reports for applications, payment verification logs, and master seat allocation rosters.
          </p>
        </div>

        <button
          onClick={handleExportConsolidatedCsv}
          className="px-5 py-2.5 bg-[#173B7A] hover:bg-[#112a58] text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition"
        >
          <ArrowDownToLine className="w-4 h-4 text-amber-300" /> Export Consolidated Master Report (CSV)
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-700 rounded-xl">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">Total Applications</p>
            <p className="text-lg font-bold text-gray-900">{applications.length}</p>
            <span className="text-[10px] text-emerald-600 font-semibold">{approvedApps.length} Approved</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">Verified Collections</p>
            <p className="text-lg font-bold text-emerald-700">৳{totalVerifiedRevenue.toLocaleString()}</p>
            <span className="text-[10px] text-gray-500">{verifiedPayments.length} Verified Fees</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-amber-50 text-amber-700 rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">Pending Verification</p>
            <p className="text-lg font-bold text-amber-700">৳{pendingPaymentAmount.toLocaleString()}</p>
            <span className="text-[10px] text-amber-600 font-semibold">{pendingPayments.length} Payments Awaiting</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-700 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">Assigned Roster Seats</p>
            <p className="text-lg font-bold text-gray-900">{allocations.length}</p>
            <span className="text-[10px] text-blue-600 font-semibold">{checkedInAllocations.length} Checked-in Onsite</span>
          </div>
        </div>
      </div>

      {/* Export Modules Cards */}
      <div>
        <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Dedicated CSV Export Modules
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Module 1: Applications */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="p-2 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold">Applications Dataset</span>
                <span className="text-xs font-bold text-gray-500">{applications.length} Records</span>
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Delegate Applications Data</h4>
              <p className="text-xs text-gray-500 mt-1">
                Full export including applicant profiles, contact numbers, institution, MUN experience, committee preferences, and review status.
              </p>
            </div>

            <button
              onClick={handleExportApplicationsCsv}
              className="w-full mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition"
            >
              <Download className="w-3.5 h-3.5" /> Export Applications CSV
            </button>
          </div>

          {/* Module 2: Payments */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="p-2 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold">Payments Dataset</span>
                <span className="text-xs font-bold text-gray-500">{payments.length} Transactions</span>
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Payment Summaries & Log</h4>
              <p className="text-xs text-gray-500 mt-1">
                Detailed transaction records including bKash, Nagad, Stripe card, transaction IDs, sender accounts, payment statuses, and verification timestamps.
              </p>
            </div>

            <button
              onClick={handleExportPaymentsCsv}
              className="w-full mt-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition"
            >
              <Download className="w-3.5 h-3.5" /> Export Payments CSV
            </button>
          </div>

          {/* Module 3: Master Roster */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="p-2 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold">Roster Dataset</span>
                <span className="text-xs font-bold text-gray-500">{allocations.length} Seats Assigned</span>
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Master Country Allocation Roster</h4>
              <p className="text-xs text-gray-500 mt-1">
                Official list of committee seat assignments, country representation, seat roles, and onsite check-in status.
              </p>
            </div>

            <button
              onClick={handleExportAllocationsCsv}
              className="w-full mt-3 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition"
            >
              <Download className="w-3.5 h-3.5" /> Export Roster CSV
            </button>
          </div>

          {/* Module 4: Email Dispatch Audit Log */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="p-2 bg-amber-50 text-amber-800 rounded-lg text-xs font-bold">Email Audit Dataset</span>
                <span className="text-xs font-bold text-gray-500">{emailLogs.length} Dispatched</span>
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Automated Email Alerts Audit</h4>
              <p className="text-xs text-gray-500 mt-1">
                Complete history of automated email notices sent for payment status changes, committee seat updates, and application review status dispatches.
              </p>
            </div>

            <button
              onClick={handleExportEmailLogsCsv}
              className="w-full mt-3 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition"
            >
              <Download className="w-3.5 h-3.5" /> Export Email Logs CSV
            </button>
          </div>
        </div>
      </div>

      {/* Analytics Visualization & Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#173B7A]" /> Committee Seat Capacity & Allocation
          </h3>

          <div className="space-y-3">
            {committees.map((c) => {
              const count = allocations.filter((a) => a.committeeCode === c.code).length;
              const pct = Math.round((count / (c.totalSeats || 1)) * 100);

              return (
                <div key={c.id} className="space-y-1 text-xs">
                  <div className="flex justify-between font-bold text-gray-800">
                    <span>
                      {c.code} <span className="text-gray-400 font-normal">({c.name})</span>
                    </span>
                    <span>
                      {count} / {c.totalSeats} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-[#173B7A] h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#173B7A]" /> Payment Method Breakdown
          </h3>

          <div className="space-y-3 text-xs">
            {['BKASH', 'NAGAD', 'STRIPE_CARD', 'BANK_TRANSFER'].map((m) => {
              const filtered = payments.filter((p) => p.method === m);
              const count = filtered.length;
              const totalAmount = filtered.filter((p) => p.status === 'VERIFIED').reduce((sum, p) => sum + p.amount, 0);

              return (
                <div key={m} className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-gray-900 block">{m.replace('_', ' ')}</span>
                    <span className="text-[11px] text-gray-500">{count} Transactions Logged</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-emerald-700 block">৳{totalAmount.toLocaleString()}</span>
                    <span className="text-[10px] text-gray-400">Verified Revenue</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Data Explorer & Table Preview */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#173B7A]" /> Interactive Data Explorer
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">Preview live Secretariat dataset tables before performing exports.</p>
          </div>

          {/* Dataset Tabs */}
          <div className="flex bg-gray-100 p-1 rounded-xl gap-1 text-xs font-bold">
            <button
              onClick={() => {
                setActiveTab('APPLICATIONS');
                setStatusFilter('ALL');
              }}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'APPLICATIONS' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Applications ({applications.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('PAYMENTS');
                setStatusFilter('ALL');
              }}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'PAYMENTS' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Payments ({payments.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('ALLOCATIONS');
                setStatusFilter('ALL');
              }}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'ALLOCATIONS' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Master Allocations ({allocations.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('EMAIL_LOGS');
                setStatusFilter('ALL');
              }}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'EMAIL_LOGS' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Email Alerts Audit ({emailLogs.length})
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, institution or transaction ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]/20 focus:border-[#173B7A] outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-xl text-xs px-3 py-2 focus:ring-2 focus:ring-[#173B7A]/20 outline-none"
            >
              <option value="ALL">All Statuses / Categories</option>
              {activeTab === 'APPLICATIONS' && (
                <>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                </>
              )}
              {activeTab === 'PAYMENTS' && (
                <>
                  <option value="VERIFIED">Verified</option>
                  <option value="PENDING_VERIFICATION">Pending Verification</option>
                  <option value="FAILED">Failed</option>
                </>
              )}
              {activeTab === 'ALLOCATIONS' && (
                <>
                  <option value="CHECKED_IN">Checked-In Onsite</option>
                  <option value="NOT_CHECKED_IN">Not Checked-In</option>
                </>
              )}
              {activeTab === 'EMAIL_LOGS' && (
                <>
                  <option value="PAYMENT_STATUS">Payment Status Alerts</option>
                  <option value="COMMITTEE_ALLOCATION">Committee Allocation Notices</option>
                  <option value="APPLICATION_STATUS">Application Status Notices</option>
                  <option value="GENERAL_ANNOUNCEMENT">General Announcements</option>
                </>
              )}
            </select>

            {activeTab === 'APPLICATIONS' && (
              <button
                onClick={handleExportApplicationsCsv}
                className="px-3 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs rounded-xl flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
            )}

            {activeTab === 'PAYMENTS' && (
              <button
                onClick={handleExportPaymentsCsv}
                className="px-3 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs rounded-xl flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
            )}

            {activeTab === 'ALLOCATIONS' && (
              <button
                onClick={handleExportAllocationsCsv}
                className="px-3 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-xs rounded-xl flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
            )}

            {activeTab === 'EMAIL_LOGS' && (
              <button
                onClick={handleExportEmailLogsCsv}
                className="px-3 py-2 bg-amber-50 text-amber-800 hover:bg-amber-100 font-bold text-xs rounded-xl flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
            )}
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto border border-gray-100 rounded-xl">
          {activeTab === 'APPLICATIONS' && (
            <table className="w-full text-left text-xs text-gray-600">
              <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-100">
                <tr>
                  <th className="p-3">Applicant Name</th>
                  <th className="p-3">Email & Contact</th>
                  <th className="p-3">Institution</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Committee Prefs</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredApplications.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-400">
                      No application records match search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50/80 transition">
                      <td className="p-3 font-bold text-gray-900">{app.applicantName}</td>
                      <td className="p-3">
                        <div className="font-semibold text-gray-800">{app.applicantEmail}</div>
                        <div className="text-[10px] text-gray-400">{app.phone || 'No phone'}</div>
                      </td>
                      <td className="p-3">{app.institution}</td>
                      <td className="p-3 font-medium text-gray-700">{app.applicantType}</td>
                      <td className="p-3">
                        <span className="font-semibold text-indigo-700">
                          {app.committeePreferences?.join(', ') || 'None'}
                        </span>
                      </td>
                      <td className="p-3">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="p-3 text-gray-400">
                        {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'PAYMENTS' && (
            <table className="w-full text-left text-xs text-gray-600">
              <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-100">
                <tr>
                  <th className="p-3">Payer Name</th>
                  <th className="p-3">Transaction Ref</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Method</th>
                  <th className="p-3">Sender Details</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-400">
                      No payment records match search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-gray-50/80 transition">
                      <td className="p-3 font-bold text-gray-900">{pay.userName}</td>
                      <td className="p-3 font-mono text-gray-800">{pay.transactionId || 'N/A'}</td>
                      <td className="p-3 font-bold text-emerald-700">৳{pay.amount}</td>
                      <td className="p-3 font-semibold text-gray-700">{pay.method}</td>
                      <td className="p-3 text-gray-500">{pay.senderPhoneOrAccount || 'N/A'}</td>
                      <td className="p-3">
                        <StatusBadge status={pay.status} />
                      </td>
                      <td className="p-3 text-gray-400">
                        {pay.createdAt ? new Date(pay.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'ALLOCATIONS' && (
            <table className="w-full text-left text-xs text-gray-600">
              <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-100">
                <tr>
                  <th className="p-3">Delegate</th>
                  <th className="p-3">Committee</th>
                  <th className="p-3">Country</th>
                  <th className="p-3">Institution</th>
                  <th className="p-3">Seat Role</th>
                  <th className="p-3">Onsite Check-In</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAllocations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-gray-400">
                      No allocation records match search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredAllocations.map((alloc) => (
                    <tr key={alloc.id} className="hover:bg-gray-50/80 transition">
                      <td className="p-3 font-bold text-gray-900">{alloc.delegateName}</td>
                      <td className="p-3 font-bold text-[#173B7A]">{alloc.committeeCode}</td>
                      <td className="p-3 font-bold text-gray-800">{alloc.country}</td>
                      <td className="p-3">{alloc.institution}</td>
                      <td className="p-3 font-semibold text-gray-600">{alloc.seatRole || 'Delegate'}</td>
                      <td className="p-3">
                        {alloc.checkedIn ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                            <CheckCircle2 className="w-3 h-3" /> Checked In
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400 font-medium">Pending</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'EMAIL_LOGS' && (
            <table className="w-full text-left text-xs text-gray-600">
              <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-100">
                <tr>
                  <th className="p-3">Recipient</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Subject</th>
                  <th className="p-3">Dispatch Status</th>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredEmailLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-gray-400">
                      No email alert dispatches match search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredEmailLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50/80 transition">
                      <td className="p-3 font-bold text-gray-900">
                        {log.recipientName}
                        <span className="block text-[10px] text-gray-400 font-normal">{log.recipientEmail}</span>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900">
                          {log.category.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-gray-800 max-w-xs truncate">{log.subject}</td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          <Send className="w-3 h-3" /> {log.status}
                        </span>
                      </td>
                      <td className="p-3 text-gray-400">
                        {log.sentAt ? new Date(log.sentAt).toLocaleString() : 'N/A'}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => setSelectedEmail(log)}
                          className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 font-bold text-[11px] text-gray-700 rounded-lg inline-flex items-center gap-1 transition"
                        >
                          <Eye className="w-3.5 h-3.5" /> Inspect Email
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Email Preview Modal */}
      {selectedEmail && (
        <EmailPreviewModal email={selectedEmail} onClose={() => setSelectedEmail(null)} />
      )}
    </div>
  );
};

