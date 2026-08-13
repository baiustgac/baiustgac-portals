import React from 'react';
import { Skeleton, TableRowSkeleton } from './Skeleton';

export { Skeleton, TableRowSkeleton };

// Single Pulse Block using base Skeleton
export const SkeletonBlock: React.FC<{
  className?: string;
  width?: string;
  height?: string;
  borderRadius?: string;
}> = ({ className = '', width, height, borderRadius = 'rounded-lg' }) => (
  <Skeleton className={`${borderRadius} ${className}`} width={width} height={height} />
);

// Stat Card Skeleton
export const StatCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-xl p-5 border border-[#E5EAF2] shadow-card relative overflow-hidden space-y-4">
    <div className="absolute top-0 left-0 right-0 h-1 bg-gray-200 animate-pulse" />
    <div className="flex items-start justify-between gap-3">
      <div className="space-y-2 flex-1">
        <SkeletonBlock height="12px" width="60%" />
        <SkeletonBlock height="28px" width="40%" borderRadius="rounded-md" />
        <SkeletonBlock height="12px" width="80%" />
      </div>
      <SkeletonBlock height="40px" width="40px" borderRadius="rounded-xl" />
    </div>
    <div className="pt-2 border-t border-[#E5EAF2] flex items-center justify-between">
      <SkeletonBlock height="14px" width="30%" />
      <SkeletonBlock height="16px" width="20%" borderRadius="rounded-full" />
    </div>
  </div>
);

// Action Tile Skeleton
export const ActionTileSkeleton: React.FC = () => (
  <div className="p-4 rounded-xl border border-[#E5EAF2] bg-white shadow-card space-y-3 flex flex-col justify-between min-w-[120px]">
    <SkeletonBlock height="36px" width="36px" borderRadius="rounded-lg" />
    <div className="space-y-1.5 mt-2">
      <SkeletonBlock height="14px" width="80%" />
      <SkeletonBlock height="10px" width="60%" />
    </div>
  </div>
);

// Mini Chart Skeleton
export const ChartSkeleton: React.FC<{ height?: number }> = ({ height = 200 }) => (
  <div className="bg-white rounded-2xl p-5 border border-[#E5EAF2] shadow-card space-y-4" style={{ minHeight: height + 60 }}>
    <div className="flex items-center justify-between border-b border-[#E5EAF2] pb-3">
      <div className="space-y-1.5 flex-1">
        <SkeletonBlock height="16px" width="40%" />
        <SkeletonBlock height="12px" width="25%" />
      </div>
      <SkeletonBlock height="20px" width="80px" borderRadius="rounded-full" />
    </div>
    <div className="flex items-end justify-between gap-3 pt-4" style={{ height: height - 60 }}>
      {[40, 65, 85, 55, 90, 70, 95].map((h, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2">
          <div
            className="w-full bg-[#E5EAF2] animate-pulse rounded-t-md"
            style={{ height: `${h}%` }}
          />
          <SkeletonBlock height="10px" width="60%" />
        </div>
      ))}
    </div>
  </div>
);

// Table Skeleton
export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({ rows = 5, cols = 5 }) => (
  <div className="bg-white rounded-2xl border border-[#E5EAF2] shadow-card overflow-hidden">
    {/* Table Header Controls */}
    <div className="p-4 border-b border-[#E5EAF2] flex flex-col sm:flex-row justify-between gap-3">
      <SkeletonBlock height="36px" width="240px" borderRadius="rounded-xl" />
      <div className="flex gap-2">
        <SkeletonBlock height="36px" width="100px" borderRadius="rounded-xl" />
        <SkeletonBlock height="36px" width="100px" borderRadius="rounded-xl" />
      </div>
    </div>

    {/* Table Headers */}
    <div className="bg-[#F7F9FC] px-4 py-3 border-b border-[#E5EAF2] flex items-center gap-4">
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className="flex-1">
          <SkeletonBlock height="14px" width="70%" />
        </div>
      ))}
    </div>

    {/* Table Rows */}
    <div className="divide-y divide-[#E5EAF2]">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="px-4 py-3.5 flex items-center gap-4 hover:bg-[#F7F9FC]">
          {Array.from({ length: cols }).map((_, cIdx) => (
            <div key={cIdx} className="flex-1">
              <SkeletonBlock
                height={cIdx === 0 ? '16px' : '14px'}
                width={cIdx === 0 ? '85%' : cIdx === cols - 1 ? '50%' : '65%'}
              />
            </div>
          ))}
        </div>
      ))}
    </div>

    {/* Pagination Skeleton */}
    <div className="p-3 bg-[#F7F9FC] border-t border-[#E5EAF2] flex items-center justify-between">
      <SkeletonBlock height="14px" width="120px" />
      <div className="flex gap-2">
        <SkeletonBlock height="28px" width="60px" borderRadius="rounded-lg" />
        <SkeletonBlock height="28px" width="60px" borderRadius="rounded-lg" />
      </div>
    </div>
  </div>
);

// Full Dashboard Analytics Skeleton
export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6 max-w-[1440px] mx-auto animate-fade-in">
    {/* Banner Skeleton */}
    <div className="bg-[#173B7A]/90 rounded-2xl p-6 sm:p-8 text-white shadow-card flex flex-col md:flex-row justify-between gap-6">
      <div className="space-y-3 max-w-xl flex-1">
        <SkeletonBlock height="20px" width="180px" borderRadius="rounded-full" />
        <SkeletonBlock height="32px" width="70%" />
        <SkeletonBlock height="16px" width="90%" />
      </div>
      <div className="bg-white/10 rounded-xl p-4 min-w-[220px] space-y-2">
        <SkeletonBlock height="16px" width="120px" className="mx-auto" />
        <SkeletonBlock height="24px" width="160px" className="mx-auto" />
      </div>
    </div>

    {/* Stat Cards Grid */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <StatCardSkeleton key={i} />
      ))}
    </div>

    {/* Chart & Side Cards */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <ChartSkeleton height={220} />
      </div>
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-5 border border-[#E5EAF2] shadow-card space-y-3">
          <SkeletonBlock height="20px" width="50%" />
          <SkeletonBlock height="12px" width="100%" />
          <SkeletonBlock height="12px" width="80%" />
        </div>
      </div>
    </div>
  </div>
);
