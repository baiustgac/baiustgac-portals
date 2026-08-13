import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon?: LucideIcon;
  trend?: string;
  trendType?: 'up' | 'down' | 'neutral';
  accentColor?: string; // hex or Tailwind color
  badge?: string;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  trend,
  trendType = 'up',
  accentColor = '#173B7A',
  badge,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl p-5 border border-[#E5EAF2] shadow-card card-hover-transition relative overflow-hidden ${
        onClick ? 'cursor-pointer hover:border-[#173B7A]/30' : ''
      }`}
    >
      {/* Top Accent Line */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{ backgroundColor: accentColor }}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1F2937]/70">{title}</p>
          <p className="text-2xl font-black tracking-tight text-[#173B7A]">{value}</p>
          {subtext && <p className="text-xs text-gray-500">{subtext}</p>}
        </div>

        {Icon && (
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
            style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
          >
            <Icon className="w-5 h-5 stroke-[2.2]" />
          </div>
        )}
      </div>

      {(trend || badge) && (
        <div className="mt-3 pt-2 border-t border-[#E5EAF2] flex items-center justify-between text-xs">
          {trend && (
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                trendType === 'up'
                  ? 'text-[#1F8A70]'
                  : trendType === 'down'
                  ? 'text-[#E74C3C]'
                  : 'text-gray-500'
              }`}
            >
              {trendType === 'up' && <TrendingUp className="w-3.5 h-3.5" />}
              {trendType === 'down' && <TrendingDown className="w-3.5 h-3.5" />}
              {trendType === 'neutral' && <Minus className="w-3.5 h-3.5" />}
              {trend}
            </span>
          )}
          {badge && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#173B7A]/10 text-[#173B7A]">
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
