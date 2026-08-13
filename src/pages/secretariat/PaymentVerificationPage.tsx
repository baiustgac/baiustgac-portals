import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Payment, PaymentStatus } from '../../types';
import { Check, X, Eye, FileText, ExternalLink, Settings, Smartphone, Building2, Save, ShieldCheck, AlertCircle } from 'lucide-react';

export const PaymentVerificationPage: React.FC = () => {
  const { payments, verifyPayment, paymentSettings, updatePaymentSettings, isLoading } = useApp();
  const [selectedPay, setSelectedPay] = useState<Payment | null>(null);
  const [notes, setNotes] = useState('');
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Settings edit state
  const [bkashNumber, setBkashNumber] = useState(paymentSettings.bkashNumber || '+8801700112233');
  const [bankName, setBankName] = useState(paymentSettings.bank?.bankName || 'BRAC Bank Ltd.');
  const [branch, setBranch] = useState(paymentSettings.bank?.branch || 'Cumilla Main Branch');
  const [accountName, setAccountName] = useState(paymentSettings.bank?.accountName || 'BAIUST Model UN Association');
  const [accountNumber, setAccountNumber] = useState(paymentSettings.bank?.accountNumber || '012345678912');
  const [swiftCode, setSwiftCode] = useState(paymentSettings.bank?.swiftCode || 'BRAKBDDH');
  const [bkashEnabled, setBkashEnabled] = useState(paymentSettings.enabled?.BKASH ?? true);
  const [bankEnabled, setBankEnabled] = useState(paymentSettings.enabled?.BANK ?? true);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updatePaymentSettings({
      bkashNumber,
      bank: {
        bankName,
        branch,
        accountName,
        accountNumber,
        swiftCode,
      },
      enabled: {
        BKASH: bkashEnabled,
        BANK: bankEnabled,
      },
    });
    setShowSettingsModal(false);
  };

  const columns: Column<Payment>[] = [
    {
      header: 'Delegate Name',
      accessor: (row) => (
        <div>
          <p className="font-bold text-gray-900">{row.userName}</p>
          <p className="text-[10px] text-gray-400">{row.userEmail}</p>
        </div>
      ),
      sortable: true,
      sortKey: 'userName',
    },
    {
      header: 'Amount',
      accessor: (row) => (
        <span className="font-extrabold text-emerald-700 font-mono">
          {row.currency || 'BDT'} {row.amount.toLocaleString()}
        </span>
      ),
      sortable: true,
      sortKey: 'amount',
    },
    {
      header: 'Method',
      accessor: (row) => (
        <span className="px-2.5 py-1 rounded-md bg-blue-50 text-[#173B7A] font-extrabold text-[10px]">
          {row.method}
        </span>
      ),
    },
    {
      header: 'Transaction Ref / Sender',
      accessor: (row) => (
        <div>
          <p className="font-mono font-bold text-gray-900">{row.transactionId}</p>
          <p className="text-[10px] text-gray-500 font-mono">
            {row.senderAccount || row.senderPhoneOrAccount || 'N/A'}
          </p>
        </div>
      ),
    },
    {
      header: 'Proof',
      accessor: (row) => (
        row.receiptUrl ? (
          <a
            href={row.receiptUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline"
          >
            <FileText className="w-3.5 h-3.5" /> View Slip
          </a>
        ) : (
          <span className="text-[10px] text-gray-400 italic">No attachment</span>
        )
      ),
    },
    {
      header: 'Status',
      accessor: (row) => <StatusBadge status={row.status} size="sm" />,
      sortable: true,
      sortKey: 'status',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Secretariat-Finance Verification Desk</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Audit submitted bKash merchant TrxIDs and bank deposit slips against official statements.
          </p>
        </div>

        <button
          onClick={() => setShowSettingsModal(true)}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-bold text-xs transition flex items-center gap-2 border border-gray-200 shadow-xs"
        >
          <Settings className="w-4 h-4 text-[#173B7A]" /> Configure Accounts & Settings
        </button>
      </div>

      <DataTable
        isLoading={isLoading}
        data={payments}
        columns={columns}
        searchPlaceholder="Search by delegate name, email, TrxID, or account..."
        filterKeys={['userName', 'userEmail', 'transactionId', 'senderAccount', 'senderPhoneOrAccount']}
        statusFilterKey="status"
        statusOptions={['PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'FAILED']}
        keyExtractor={(row) => row.id}
        actions={(row) => (
          <div className="flex items-center justify-end gap-1.5">
            <button
              onClick={() => {
                setSelectedPay(row);
                setNotes(row.notes || '');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-[#173B7A] font-bold text-xs hover:bg-blue-100 transition flex items-center gap-1"
              title="Inspect & Verify"
            >
              <Eye className="w-3.5 h-3.5" /> Review
            </button>

            {row.status !== 'VERIFIED' && (
              <button
                onClick={() => verifyPayment(row.id, 'VERIFIED', 'Verified by Secretariat-Finance')}
                className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
                title="Quick Approve"
              >
                <Check className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      />

      {/* Inspect & Verify Modal */}
      {selectedPay && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-gray-900">{selectedPay.userName}</h3>
                <p className="text-gray-500">{selectedPay.userEmail}</p>
              </div>
              <StatusBadge status={selectedPay.status} size="sm" />
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2 font-mono">
              <div className="flex justify-between">
                <span className="text-gray-500 font-sans">Payment Ref ID:</span>
                <span className="font-bold">{selectedPay.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-sans">Amount:</span>
                <span className="font-bold text-emerald-700">{selectedPay.currency || 'BDT'} {selectedPay.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-sans">Payment Method:</span>
                <span className="font-bold text-[#173B7A]">{selectedPay.method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-sans">Transaction ID / Slip Ref:</span>
                <span className="font-bold text-[#173B7A]">{selectedPay.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-sans">Sender Phone / Account:</span>
                <span className="font-bold">{selectedPay.senderAccount || selectedPay.senderPhoneOrAccount || 'N/A'}</span>
              </div>
              {selectedPay.paymentDate && (
                <div className="flex justify-between">
                  <span className="text-gray-500 font-sans">Payment Date:</span>
                  <span className="font-bold">{selectedPay.paymentDate}</span>
                </div>
              )}
            </div>

            {selectedPay.receiptUrl && (
              <div>
                <span className="font-bold text-gray-900 block mb-1">Uploaded Proof / Deposit Slip:</span>
                <a
                  href={selectedPay.receiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-[#173B7A] font-bold flex items-center justify-between hover:bg-blue-100 transition"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Open Uploaded Proof Attachment
                  </span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}

            <div>
              <label className="block font-bold text-gray-900 mb-1">Secretariat Verification Remarks / Reason</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Enter audit notes or rejection reason..."
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setSelectedPay(null)}
                className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    verifyPayment(selectedPay.id, 'REJECTED', notes || 'Transaction reference mismatch / rejected by Secretariat-Finance');
                    setSelectedPay(null);
                  }}
                  className="px-4 py-2 border border-rose-300 text-rose-700 font-bold rounded-lg hover:bg-rose-50"
                >
                  Reject Claim
                </button>

                <button
                  type="button"
                  onClick={() => {
                    verifyPayment(selectedPay.id, 'VERIFIED', notes || 'Verified by Secretariat-Finance');
                    setSelectedPay(null);
                  }}
                  className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 shadow-sm"
                >
                  Verify & Mark Approved
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl text-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#173B7A]" /> Payment Accounts Settings
              </h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              {/* bKash Section */}
              <div className="p-4 rounded-xl bg-pink-50/50 border border-pink-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-pink-950 flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-pink-600" /> bKash Merchant Configuration
                  </span>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bkashEnabled}
                      onChange={(e) => setBkashEnabled(e.target.checked)}
                      className="w-4 h-4 text-pink-600 rounded"
                    />
                    Enabled
                  </label>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Official Merchant Phone Number</label>
                  <input
                    type="text"
                    value={bkashNumber}
                    onChange={(e) => setBkashNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg font-mono text-xs"
                  />
                </div>
              </div>

              {/* Bank Section */}
              <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#173B7A] flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[#173B7A]" /> Bank Transfer Account Configuration
                  </span>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bankEnabled}
                      onChange={(e) => setBankEnabled(e.target.checked)}
                      className="w-4 h-4 text-[#173B7A] rounded"
                    />
                    Enabled
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Branch Name</label>
                    <input
                      type="text"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Account Holder Name</label>
                  <input
                    type="text"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Account Number</label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">SWIFT / Routing Code</label>
                    <input
                      type="text"
                      value={swiftCode}
                      onChange={(e) => setSwiftCode(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#173B7A] hover:bg-[#0F2B5C] text-white font-bold rounded-lg shadow-sm flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" /> Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
