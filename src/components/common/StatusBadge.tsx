import React from 'react';
import { UserStatus, PaymentStatus } from '../../types';
import { CheckCircle, Clock, AlertCircle, XCircle, ShieldCheck } from 'lucide-react';

interface StatusBadgeProps {
  status: UserStatus | PaymentStatus | 'VERIFIED' | 'PENDING' | 'REJECTED' | string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  let bgColor = 'bg-gray-100 text-gray-800 border-gray-200';
  let icon = <Clock className="w-3.5 h-3.5" />;
  let label = status;

  switch (status) {
    case 'APPROVED':
    case 'VERIFIED':
      bgColor = 'bg-emerald-50 text-emerald-800 border-emerald-200';
      icon = <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />;
      label = status === 'APPROVED' ? 'Approved' : 'Verified';
      break;
    case 'PENDING':
    case 'UNDER_REVIEW':
    case 'PENDING_VERIFICATION':
      bgColor = 'bg-amber-50 text-amber-900 border-amber-200';
      icon = <Clock className="w-3.5 h-3.5 text-amber-600" />;
      label = status === 'UNDER_REVIEW' ? 'Under Review' : status === 'PENDING_VERIFICATION' ? 'Pending Check' : 'Pending';
      break;
    case 'ACTION_REQUIRED':
      bgColor = 'bg-orange-50 text-orange-900 border-orange-200';
      icon = <AlertCircle className="w-3.5 h-3.5 text-orange-600" />;
      label = 'Action Needed';
      break;
    case 'REJECTED':
    case 'FAILED':
      bgColor = 'bg-rose-50 text-rose-800 border-rose-200';
      icon = <XCircle className="w-3.5 h-3.5 text-rose-600" />;
      label = status === 'FAILED' ? 'Failed' : 'Rejected';
      break;
    case 'ACTIVE':
      bgColor = 'bg-blue-50 text-blue-800 border-blue-200';
      icon = <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />;
      label = 'Active';
      break;
  }

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5 font-medium',
    lg: 'px-3 py-1.5 text-sm gap-2 font-semibold',
  };

  return (
    <span className={`inline-flex items-center rounded-md border ${bgColor} ${sizeClasses[size]}`}>
      {icon}
      <span>{label}</span>
    </span>
  );
};
