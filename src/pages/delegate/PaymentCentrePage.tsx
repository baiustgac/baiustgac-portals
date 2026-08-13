import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FileUploader } from '../../components/common/FileUploader';
import { StatCardSkeleton } from '../../components/common/SkeletonLoaders';
import { Smartphone, Building2, CheckCircle2, DollarSign, Receipt, Copy, Check, ShieldAlert, ArrowRight, Upload, Calendar, User as UserIcon, AlertCircle } from 'lucide-react';
import { PaymentMethod } from '../../types';

export const PaymentCentrePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { payments, submitPayment, paymentSettings, calculateFee, applications, isLoading } = useApp();

  const [copiedBkash, setCopiedBkash] = useState(false);
  const [copiedBankAcc, setCopiedBankAcc] = useState(false);

  // Form state
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('BKASH');
  const [includeSocial, setIncludeSocial] = useState(true);
  const [includeHotel, setIncludeHotel] = useState(false);

  // bKash inputs
  const [bkashSenderPhone, setBkashSenderPhone] = useState(currentUser?.phone || '');
  const [bkashTrxId, setBkashTrxId] = useState('');

  // Bank inputs
  const [depositorName, setDepositorName] = useState(currentUser?.name || '');
  const [bankRefNo, setBankRefNo] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);

  // Uploaded proof
  const [receiptUrl, setReceiptUrl] = useState('');

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      </div>
    );
  }

  const myPayments = payments.filter((p) => p.userId === currentUser?.id);
  const myVerifiedPayment = myPayments.find((p) => p.status === 'VERIFIED');
  const myPendingPayment = myPayments.find((p) => p.status === 'PENDING_VERIFICATION');
  const myApp = applications.find((a) => a.userId === currentUser?.id);

  const isIntl = currentUser?.isInternational || myApp?.isInternational || false;
  const isBangladeshi = !isIntl;

  // Determine allowed methods
  const allowedMethods: { method: PaymentMethod; label: string; sublabel: string; icon: React.ReactNode; enabled: boolean }[] = [
    {
      method: 'BKASH',
      label: 'bKash Merchant Wallet',
      sublabel: 'Official Merchant Payment',
      icon: <Smartphone className="w-5 h-5 text-pink-600" />,
      enabled: isBangladeshi && (paymentSettings.enabled?.BKASH ?? true),
    },
    {
      method: 'BANK',
      label: 'Bank Wire / Cash Deposit',
      sublabel: 'Direct Conference Account Deposit',
      icon: <Building2 className="w-5 h-5 text-[#173B7A]" />,
      enabled: paymentSettings.enabled?.BANK ?? true,
    },
  ];

  // Auto-switch method if current selection is disabled for international delegates
  const effectiveMethod = isIntl ? 'BANK' : selectedMethod;

  // Calculate dynamic fee
  const feeInfo = calculateFee({
    applicantType: myApp?.applicantType || 'SINGLE',
    isInternational: isIntl,
    delegationId: myApp?.delegationName,
  });

  const currency = myApp?.currency || feeInfo.currency;
  const baseFee = myApp?.calculatedFee !== undefined ? myApp.calculatedFee : feeInfo.fee;
  const isPendingInvoice = myApp?.applicantType === 'DELEGATION' && baseFee === null;

  // Add-ons fee calculation
  const socialFee = includeSocial ? (currency === 'USD' ? 15 : 1000) : 0;
  const hotelFee = includeHotel ? (currency === 'USD' ? 30 : 2000) : 0;
  const totalAmount = (baseFee || 0) + socialFee + hotelFee;

  const handleCopyBkash = () => {
    navigator.clipboard.writeText(paymentSettings.bkashNumber || '01540790197');
    setCopiedBkash(true);
    setTimeout(() => setCopiedBkash(false), 2000);
  };

  const handleCopyBankAcc = () => {
    navigator.clipboard.writeText(paymentSettings.bank?.accountNumber || '012345678912');
    setCopiedBankAcc(true);
    setTimeout(() => setCopiedBankAcc(false), 2000);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || isPendingInvoice || baseFee === null) return;

    if (effectiveMethod === 'BKASH') {
      if (!bkashSenderPhone || !bkashTrxId) return;
      submitPayment({
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        amount: totalAmount,
        currency,
        method: 'BKASH',
        transactionId: bkashTrxId.trim().toUpperCase(),
        senderPhoneOrAccount: bkashSenderPhone.trim(),
        senderAccount: bkashSenderPhone.trim(),
        receiptUrl: receiptUrl || undefined,
        regId: myApp?.id,
      });
      setBkashTrxId('');
      setReceiptUrl('');
    } else {
      if (!depositorName || !bankRefNo) return;
      submitPayment({
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        amount: totalAmount,
        currency,
        method: 'BANK',
        transactionId: bankRefNo.trim().toUpperCase(),
        senderPhoneOrAccount: depositorName.trim(),
        senderAccount: depositorName.trim(),
        depositorName: depositorName.trim(),
        paymentDate,
        receiptUrl: receiptUrl || undefined,
        regId: myApp?.id,
      });
      setBankRefNo('');
      setReceiptUrl('');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">BAIUST MUN Manual Payment Portal</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Submit your outside payment transaction reference or deposit slip for Secretariat-Finance verification.
          </p>
        </div>

        {myVerifiedPayment ? (
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Payment Verified & Settled
          </div>
        ) : myPendingPayment ? (
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
            <ShieldAlert className="w-4 h-4 text-amber-600" /> Claim Under Verification
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Fee Breakdown & Manual Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Fee Calculation Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-[#173B7A] uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
              <DollarSign className="w-4 h-4" /> 1. Fee Breakdown & Options
            </h3>

            {isPendingInvoice ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                <p className="font-bold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-600" /> Delegation Custom Fee Quote Pending
                </p>
                <p className="text-[11px] text-amber-800">
                  Your registration is recorded as Head of Delegation. The Secretariat will issue a custom group invoice for your delegation.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <span className="font-semibold text-gray-800">
                    Delegate Registration Fee ({isIntl ? 'International Rate' : (feeInfo.tier || 'Standard Rate')})
                  </span>
                  <span className="font-extrabold text-gray-900">
                    {currency} {baseFee?.toLocaleString()}
                  </span>
                </div>

                <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 cursor-pointer hover:bg-blue-50/50 transition">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={includeSocial}
                      onChange={(e) => setIncludeSocial(e.target.checked)}
                      className="w-4 h-4 text-[#173B7A] rounded"
                    />
                    <div>
                      <span className="font-semibold text-gray-800">Gala Dinner & Social Night Pass</span>
                      <p className="text-[10px] text-gray-500">Live musical concert & grand gala buffet</p>
                    </div>
                  </div>
                  <span className="font-extrabold text-gray-900">{currency} {socialFee.toLocaleString()}</span>
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 cursor-pointer hover:bg-blue-50/50 transition">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={includeHotel}
                      onChange={(e) => setIncludeHotel(e.target.checked)}
                      className="w-4 h-4 text-[#173B7A] rounded"
                    />
                    <div>
                      <span className="font-semibold text-gray-800">2-Night Accommodation Pass</span>
                      <p className="text-[10px] text-gray-500">Includes breakfast & shuttle transport</p>
                    </div>
                  </div>
                  <span className="font-extrabold text-gray-900">{currency} {hotelFee.toLocaleString()}</span>
                </label>

                <div className="pt-3 border-t border-gray-200 flex items-center justify-between font-black text-sm text-[#173B7A]">
                  <span>Total Payable Amount:</span>
                  <span className="text-lg text-emerald-700 font-mono">{currency} {totalAmount.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

          {/* Payment Method Selector & Form */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
            <h3 className="font-bold text-sm text-[#173B7A] uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
              <Receipt className="w-4 h-4" /> 2. Manual Payment Method & Submission
            </h3>

            {/* Method Tabs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allowedMethods.map((m) => (
                <button
                  key={m.method}
                  type="button"
                  disabled={!m.enabled || isPendingInvoice}
                  onClick={() => setSelectedMethod(m.method)}
                  className={`p-4 rounded-xl border text-left flex items-start gap-3 transition ${
                    effectiveMethod === m.method
                      ? 'border-[#173B7A] bg-blue-50/60 text-[#173B7A] ring-2 ring-[#173B7A]/20'
                      : m.enabled && !isPendingInvoice
                      ? 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700'
                      : 'border-gray-100 bg-gray-100 text-gray-400 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="p-2 bg-white rounded-lg shadow-xs border border-gray-200/80">
                    {m.icon}
                  </div>
                  <div>
                    <span className="font-bold text-xs block text-gray-900">{m.label}</span>
                    <span className="text-[10px] text-gray-500 block">{m.sublabel}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Payment Details & Input Form */}
            {isPendingInvoice ? (
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-center text-xs text-gray-500">
                Payment submission is locked until Secretariat quotes your delegation fee.
              </div>
            ) : (
              <form onSubmit={handlePaySubmit} className="space-y-4 pt-2">
                {effectiveMethod === 'BKASH' && (
                  <div className="p-5 rounded-2xl bg-pink-50/40 border border-pink-200/80 space-y-4 text-xs">
                    <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-pink-200 shadow-xs">
                      <div>
                        <span className="text-[10px] font-bold text-pink-700 uppercase tracking-wider block">Official bKash Merchant Number</span>
                        <span className="font-mono text-sm font-extrabold text-gray-900">
                          {paymentSettings.bkashNumber || '01540790197'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyBkash}
                        className="px-3 py-1.5 bg-pink-100 hover:bg-pink-200 text-pink-800 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                      >
                        {copiedBkash ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedBkash ? 'Copied!' : 'Copy'}
                      </button>
                    </div>

                    <div className="space-y-1.5 text-gray-700 text-[11px] bg-white/60 p-3 rounded-xl border border-pink-100">
                      <p className="font-bold text-pink-900 mb-1">Instructions for bKash Merchant Payment:</p>
                      <p>1. Open your bKash App or dial *247# to make a Payment to the merchant number above (<strong>01540790197</strong>).</p>
                      <p>2. Enter exact amount: <strong className="font-mono text-pink-950">{currency} {totalAmount.toLocaleString()}</strong></p>
                      <p>3. Save the 10-digit Transaction ID (TrxID) and enter it below along with your sender mobile number.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block font-bold text-gray-800 mb-1">Sender Mobile Number *</label>
                        <div className="relative">
                          <Smartphone className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            required
                            value={bkashSenderPhone}
                            onChange={(e) => setBkashSenderPhone(e.target.value)}
                            placeholder="+8801712345678"
                            className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-pink-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-gray-800 mb-1">bKash TrxID *</label>
                        <input
                          type="text"
                          required
                          value={bkashTrxId}
                          onChange={(e) => setBkashTrxId(e.target.value)}
                          placeholder="e.g. TRX9B821A77C"
                          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono uppercase focus:ring-2 focus:ring-pink-500"
                        />
                      </div>
                    </div>

                    <FileUploader
                      label="Optional: Upload Screenshot of bKash SMS / App Receipt"
                      onFileUpload={(f) => setReceiptUrl(f.url)}
                    />
                  </div>
                )}

                {effectiveMethod === 'BANK' && (
                  <div className="p-5 rounded-2xl bg-blue-50/40 border border-blue-200/80 space-y-4 text-xs">
                    <div className="bg-white p-4 rounded-xl border border-blue-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                        <span className="text-[10px] font-bold text-[#173B7A] uppercase tracking-wider">Conference Bank Account Details</span>
                        <button
                          type="button"
                          onClick={handleCopyBankAcc}
                          className="px-2.5 py-1 bg-blue-100 hover:bg-blue-200 text-[#173B7A] rounded-md text-[11px] font-bold transition flex items-center gap-1"
                        >
                          {copiedBankAcc ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          {copiedBankAcc ? 'Copied' : 'Copy A/C'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-gray-800 font-medium">
                        <p><strong>Bank Name:</strong> {paymentSettings.bank?.bankName || 'BRAC Bank Ltd.'}</p>
                        <p><strong>Branch:</strong> {paymentSettings.bank?.branch || 'Cumilla Main Branch'}</p>
                        <p><strong>Account Name:</strong> {paymentSettings.bank?.accountName || 'BAIUST Model UN Association'}</p>
                        <p><strong>Account No:</strong> <span className="font-mono font-bold text-[#173B7A]">{paymentSettings.bank?.accountNumber || '012345678912'}</span></p>
                        <p><strong>SWIFT Code:</strong> <span className="font-mono">{paymentSettings.bank?.swiftCode || 'BRAKBDDH'}</span></p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-bold text-gray-800 mb-1">Depositor / Account Name *</label>
                        <div className="relative">
                          <UserIcon className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            required
                            value={depositorName}
                            onChange={(e) => setDepositorName(e.target.value)}
                            placeholder="e.g. Asfak Ahamed"
                            className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-gray-800 mb-1">Slip Ref / Deposit TrxID *</label>
                        <input
                          type="text"
                          required
                          value={bankRefNo}
                          onChange={(e) => setBankRefNo(e.target.value)}
                          placeholder="e.g. SLIP-992019"
                          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono uppercase focus:ring-2 focus:ring-[#173B7A]"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-gray-800 mb-1">Date of Payment *</label>
                        <div className="relative">
                          <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                          <input
                            type="date"
                            required
                            value={paymentDate}
                            onChange={(e) => setPaymentDate(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]"
                          />
                        </div>
                      </div>
                    </div>

                    <FileUploader
                      label="Upload Deposit Slip / Wire Confirmation PDF or Image *"
                      onFileUpload={(f) => setReceiptUrl(f.url)}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#173B7A] hover:bg-[#0F2B5C] text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
                >
                  Submit Payment Claim ({currency} {totalAmount.toLocaleString()}) <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Column: Submitted Claims & Status */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
              <Receipt className="w-4 h-4 text-[#173B7A]" /> Submitted Payment Claims
            </h3>

            {myPayments.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">No payment claims submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {myPayments.map((p) => (
                  <div key={p.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/80 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-gray-400">#{p.id}</span>
                      <StatusBadge status={p.status} size="sm" />
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-900">{p.currency || 'BDT'} {p.amount.toLocaleString()}</span>
                      <span className="text-[10px] font-extrabold text-[#173B7A] bg-blue-50 px-2 py-0.5 rounded">
                        {p.method}
                      </span>
                    </div>

                    <div className="text-[11px] text-gray-600 font-mono">
                      <span className="text-gray-400">Ref / TrxID:</span> {p.transactionId}
                    </div>

                    {p.senderAccount && (
                      <div className="text-[10px] text-gray-500">
                        <span className="text-gray-400">Account / Phone:</span> {p.senderAccount}
                      </div>
                    )}

                    {p.receiptUrl && (
                      <a
                        href={p.receiptUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 hover:underline pt-1"
                      >
                        <Upload className="w-3 h-3" /> View Submitted Slip
                      </a>
                    )}

                    {p.status === 'REJECTED' && p.notes && (
                      <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-[11px] space-y-1">
                        <span className="font-bold flex items-center gap-1 text-rose-800">
                          <AlertCircle className="w-3.5 h-3.5" /> Secretariat Rejection Remarks:
                        </span>
                        <p>{p.notes}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
