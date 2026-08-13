import React from 'react';
import { Clock, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface StatusChipProps {
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'UNDER_REVIEW' | 'VERIFIED' | 'ACTION_REQUIRED' | string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const StatusChip: React.FC<StatusChipProps> = ({
  status,
  label,
  size = 'md',
  showIcon = true,
}) => {
  const normStatus = (status || '').toUpperCase();

  let bgClass = 'bg-[#C9A227]/20 text-[#9B7B1B]';
  let Icon = Clock;
  let text = label || status;

  if (normStatus === 'APPROVED' || normStatus === 'VERIFIED' || normStatus === 'PAID') {
    bgClass = 'bg-[#1F8A70]/15 text-[#1F8A70]';
    Icon = CheckCircle2;
    text = label || (normStatus === 'VERIFIED' ? 'Verified' : normStatus === 'PAID' ? 'Paid' : 'Approved');
  } else if (normStatus === 'REJECTED' || normStatus === 'FAILED' || normStatus === 'UNPAID') {
    bgClass = 'bg-[#E74C3C]/15 text-[#E74C3C]';
    Icon = XCircle;
    text = label || (normStatus === 'FAILED' ? 'Failed' : normStatus === 'UNPAID' ? 'Unpaid' : 'Rejected');
  } else if (normStatus === 'ACTION_REQUIRED' || normStatus === 'EXPIRED') {
    bgClass = 'bg-orange-100 text-orange-800';
    Icon = AlertTriangle;
    text = label || 'Action Required';
  } else {
    // Default Pending / Under Review
    bgClass = 'bg-[#C9A227]/20 text-[#8F6E12]';
    Icon = Clock;
    text = label || (normStatus === 'UNDER_REVIEW' ? 'Under Review' : 'Pending');
  }

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[11px] gap-1 font-medium',
    md: 'px-2.5 py-1 text-xs gap-1.5 font-semibold',
    lg: 'px-3 py-1.5 text-sm gap-2 font-bold',
  };

  return (
    <span className={`inline-flex items-center rounded-full transition-colors ${bgClass} ${sizeStyles[size]}`}>
      {showIcon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      <span className="capitalize">{text}</span>
    </span>
  );
};
