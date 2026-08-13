import React from 'react';

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  circle?: boolean;
}

/**
 * Reusable Skeleton component using pulsing bg-gray-200 animation.
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  width,
  height,
  circle = false,
}) => {
  return (
    <div
      className={`animate-pulse bg-gray-200 ${circle ? 'rounded-full' : 'rounded-lg'} ${className}`}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
      }}
    />
  );
};

// Statistics Card Skeleton built using base Skeleton
export const StatCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-xl p-5 border border-[#E5EAF2] shadow-card relative overflow-hidden space-y-4">
    <div className="absolute top-0 left-0 right-0 h-1 bg-gray-200 animate-pulse" />
    <div className="flex items-start justify-between gap-3">
      <div className="space-y-2 flex-1">
        <Skeleton height="12px" width="60%" />
        <Skeleton height="28px" width="40%" />
        <Skeleton height="12px" width="80%" />
      </div>
      <Skeleton height="40px" width="40px" className="rounded-xl" />
    </div>
    <div className="pt-2 border-t border-[#E5EAF2] flex items-center justify-between">
      <Skeleton height="14px" width="30%" />
      <Skeleton height="16px" width="20%" circle />
    </div>
  </div>
);

// Table Row Skeleton built using base Skeleton
export const TableRowSkeleton: React.FC<{ cols?: number }> = ({ cols = 5 }) => (
  <tr className="px-4 py-3.5 border-b border-[#E5EAF2]">
    {Array.from({ length: cols }).map((_, cIdx) => (
      <td key={cIdx} className="px-4 py-3 align-middle">
        <Skeleton
          height={16}
          width={cIdx === 0 ? '80%' : cIdx === cols - 1 ? '40%' : '65%'}
        />
      </td>
    ))}
  </tr>
);

// Full Table Skeleton built using base Skeleton
export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({ rows = 5, cols = 5 }) => (
  <div className="bg-white rounded-2xl border border-[#E5EAF2] shadow-card overflow-hidden">
    <div className="p-4 border-b border-[#E5EAF2] flex justify-between gap-3">
      <Skeleton height={36} width={240} className="rounded-xl" />
      <div className="flex gap-2">
        <Skeleton height={36} width={100} className="rounded-xl" />
        <Skeleton height={36} width={100} className="rounded-xl" />
      </div>
    </div>
    <div className="bg-[#F7F9FC] px-4 py-3 border-b border-[#E5EAF2] flex items-center gap-4">
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className="flex-1">
          <Skeleton height={14} width="70%" />
        </div>
      ))}
    </div>
    <div className="divide-y divide-[#E5EAF2]">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="px-4 py-3.5 flex items-center gap-4">
          {Array.from({ length: cols }).map((_, cIdx) => (
            <div key={cIdx} className="flex-1">
              <Skeleton
                height={cIdx === 0 ? 16 : 14}
                width={cIdx === 0 ? '85%' : cIdx === cols - 1 ? '50%' : '65%'}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  </div>
);
