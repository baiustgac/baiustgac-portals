import React from 'react';
import { Check, Clock, ShieldCheck, CreditCard, Award, FileText, Send, Building2, AlertCircle } from 'lucide-react';
import { Application, Payment, Allocation, Delegation } from '../../types';

interface StatusWidgetProps {
  type: 'DELEGATE' | 'DELEGATION_HEAD';
  application?: Application;
  payment?: Payment;
  allocation?: Allocation;
  delegation?: Delegation;
}

export const StatusWidget: React.FC<StatusWidgetProps> = ({
  type,
  application,
  payment,
  allocation,
  delegation,
}) => {
  if (type === 'DELEGATE') {
    // 6-stage lifecycle
    // 1. SUBMITTED
    // 2. APPROVED_PENDING_FEE (tier & fee set)
    // 3. FEE_SUBMITTED / PENDING_VERIFICATION
    // 4. FEE_VERIFIED / PAID
    // 5. ALLOCATED
    // 6. DONE

    const isSubmitted = !!application;
    const isApproved = application?.status === 'APPROVED' || !!application?.feeAmountBDT || !!application?.calculatedFee;
    const isPaySubmitted = payment?.status === 'PENDING_VERIFICATION' || payment?.status === 'VERIFIED';
    const isPayVerified = payment?.status === 'VERIFIED';
    const isAllocated = !!allocation;
    const isDone = isAllocated && allocation.badgeReady;

    let currentStep = 1;
    if (isDone) currentStep = 6;
    else if (isAllocated) currentStep = 5;
    else if (isPayVerified) currentStep = 4;
    else if (isPaySubmitted) currentStep = 3;
    else if (isApproved) currentStep = 2;

    const delegateSteps = [
      {
        step: 1,
        title: 'Application Submitted',
        desc: 'Credentials in Secretariat Queue',
        done: isSubmitted,
        icon: <FileText className="w-4 h-4" />,
      },
      {
        step: 2,
        title: 'Tier & Fee Approved',
        desc: application?.tier ? `Tier: ${application.tier} (${application.currency || 'BDT'} ${application.calculatedFee || application.feeAmountBDT})` : 'Awaiting Secretariat Tier Assignment',
        done: isApproved,
        icon: <Award className="w-4 h-4" />,
      },
      {
        step: 3,
        title: 'Payment Claim Submitted',
        desc: payment?.transactionId ? `Ref: ${payment.transactionId}` : 'bKash or Bank Slip Submission',
        done: isPaySubmitted,
        icon: <CreditCard className="w-4 h-4" />,
      },
      {
        step: 4,
        title: 'Fee Verified',
        desc: isPayVerified ? 'Cleared by Finance' : 'Secretariat Verification Pending',
        done: isPayVerified,
        icon: <ShieldCheck className="w-4 h-4" />,
      },
      {
        step: 5,
        title: 'Committee Allocated',
        desc: allocation ? `${allocation.country} (${allocation.committeeCode})` : 'Seat Assignment Matrix',
        done: isAllocated,
        icon: <Award className="w-4 h-4" />,
      },
      {
        step: 6,
        title: 'Accreditation Pass Ready',
        desc: isDone ? 'QR Badge Generated' : 'Final Badge Generation',
        done: isDone,
        icon: <Check className="w-4 h-4" />,
      },
    ];

    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#173B7A]" /> Individual Delegate Journey Tracker
            </h3>
            <p className="text-xs text-gray-500">Live Secretariat State Machine Status</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-blue-50 text-[#173B7A] font-extrabold text-xs">
            Step {currentStep} of 6
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {delegateSteps.map((s) => {
            const isCurrent = s.step === currentStep;
            return (
              <div
                key={s.step}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between space-y-2 transition ${
                  s.done
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    : isCurrent
                    ? 'bg-blue-50 border-[#173B7A] text-[#173B7A] ring-2 ring-[#173B7A]/20'
                    : 'bg-gray-50/60 border-gray-200 text-gray-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                      s.done
                        ? 'bg-emerald-600 text-white'
                        : isCurrent
                        ? 'bg-[#173B7A] text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {s.done ? <Check className="w-3.5 h-3.5" /> : s.step}
                  </span>
                  <div className="p-1 rounded-md bg-white shadow-2xs border border-gray-100">{s.icon}</div>
                </div>

                <div>
                  <h4 className="font-bold text-xs leading-snug">{s.title}</h4>
                  <p className="text-[10px] mt-0.5 leading-tight opacity-80">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // DELEGATION_HEAD Flow
  const isHeadSubmitted = !!application;
  const isRosterApproved = application?.status === 'APPROVED' || delegation?.status === 'ACTIVE';
  const isRosterSubmitted = delegation?.rosterSubmitted || (delegation?.roster && delegation.roster.length > 0);
  const isInvoiceSent = !!delegation?.totalDue || delegation?.invoiceReady;
  const isGroupPaySubmitted = payment?.status === 'PENDING_VERIFICATION' || payment?.status === 'VERIFIED';
  const isGroupPayVerified = payment?.status === 'VERIFIED' || delegation?.paymentStatus === 'PAID';
  const isGroupAllocated = !!allocation;

  let currentHeadStep = 1;
  if (isGroupAllocated) currentHeadStep = 7;
  else if (isGroupPayVerified) currentHeadStep = 6;
  else if (isGroupPaySubmitted) currentHeadStep = 5;
  else if (isInvoiceSent) currentHeadStep = 4;
  else if (isRosterSubmitted) currentHeadStep = 3;
  else if (isRosterApproved) currentHeadStep = 2;

  const headSteps = [
    {
      step: 1,
      title: 'Head Application',
      desc: 'Institutional Delegation Request',
      done: isHeadSubmitted,
      icon: <Building2 className="w-4 h-4" />,
    },
    {
      step: 2,
      title: 'Fill Group Roster',
      desc: 'Secretariat Approved Delegation',
      done: isRosterApproved,
      icon: <FileText className="w-4 h-4" />,
    },
    {
      step: 3,
      title: 'Roster Submitted',
      desc: delegation?.roster ? `${delegation.roster.length} Delegates Locked` : 'Awaiting Roster Lock',
      done: isRosterSubmitted,
      icon: <Send className="w-4 h-4" />,
    },
    {
      step: 4,
      title: 'Invoice Issued',
      desc: delegation?.totalDue ? `Total Due: BDT ${delegation.totalDue.toLocaleString()}` : 'Finance Calculating Group Invoice',
      done: isInvoiceSent,
      icon: <CreditCard className="w-4 h-4" />,
    },
    {
      step: 5,
      title: 'Group Payment Claim',
      desc: payment?.transactionId ? `Ref: ${payment.transactionId}` : 'Bank Wire / bKash Claim',
      done: isGroupPaySubmitted,
      icon: <CreditCard className="w-4 h-4" />,
    },
    {
      step: 6,
      title: 'Group Fee Verified',
      desc: isGroupPayVerified ? 'Invoice Paid & Verified' : 'Finance Verification Pending',
      done: isGroupPayVerified,
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    {
      step: 7,
      title: 'Group Allocated',
      desc: isGroupAllocated ? 'Seats & Badges Issued' : 'Committee Matrix Allocation',
      done: isGroupAllocated,
      icon: <Award className="w-4 h-4" />,
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <div>
          <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#173B7A]" /> Delegation Head Journey Tracker
          </h3>
          <p className="text-xs text-gray-500">{delegation?.name || 'Group Delegation Workflow'}</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-blue-50 text-[#173B7A] font-extrabold text-xs">
          Step {currentHeadStep} of 7
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {headSteps.map((s) => {
          const isCurrent = s.step === currentHeadStep;
          return (
            <div
              key={s.step}
              className={`p-3 rounded-xl border text-left flex flex-col justify-between space-y-2 transition ${
                s.done
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  : isCurrent
                  ? 'bg-blue-50 border-[#173B7A] text-[#173B7A] ring-2 ring-[#173B7A]/20'
                  : 'bg-gray-50/60 border-gray-200 text-gray-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] ${
                    s.done
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-[#173B7A] text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {s.done ? <Check className="w-3 h-3" /> : s.step}
                </span>
                <div className="p-1 rounded bg-white shadow-2xs border border-gray-100">{s.icon}</div>
              </div>

              <div>
                <h4 className="font-bold text-[11px] leading-snug">{s.title}</h4>
                <p className="text-[10px] mt-0.5 leading-tight opacity-80">{s.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
