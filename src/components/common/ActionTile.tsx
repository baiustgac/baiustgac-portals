import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ActionTileProps {
  title: string;
  subtext?: string;
  icon: LucideIcon;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'info' | 'pastel';
  badge?: string | number;
}

export const ActionTile: React.FC<ActionTileProps> = ({
  title,
  subtext,
  icon: Icon,
  onClick,
  variant = 'primary',
  badge,
}) => {
  const variantStyles = {
    primary: 'from-[#173B7A]/5 to-[#173B7A]/15 border-[#173B7A]/20 text-[#173B7A] hover:border-[#173B7A]',
    secondary: 'from-[#1F8A70]/5 to-[#1F8A70]/15 border-[#1F8A70]/20 text-[#1F8A70] hover:border-[#1F8A70]',
    accent: 'from-[#C9A227]/10 to-[#C9A227]/20 border-[#C9A227]/30 text-[#8D6F10] hover:border-[#C9A227]',
    info: 'from-[#4F8BFF]/10 to-[#4F8BFF]/20 border-[#4F8BFF]/30 text-[#2B63D9] hover:border-[#4F8BFF]',
    pastel: 'from-blue-50 to-indigo-50/80 border-indigo-100 text-[#173B7A] hover:border-indigo-300',
  };

  const iconBg = {
    primary: 'bg-[#173B7A] text-white',
    secondary: 'bg-[#1F8A70] text-white',
    accent: 'bg-[#C9A227] text-[#173B7A]',
    info: 'bg-[#4F8BFF] text-white',
    pastel: 'bg-[#173B7A] text-white',
  };

  return (
    <button
      onClick={onClick}
      className={`group relative min-w-[120px] p-4 rounded-xl border bg-gradient-to-br transition-all duration-200 text-left flex flex-col justify-between shadow-card hover:shadow-cardHover hover:-translate-y-0.5 active:translate-y-0 ${variantStyles[variant]}`}
    >
      {badge && (
        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#E74C3C] text-white shadow-xs">
          {badge}
        </span>
      )}

      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 ${iconBg[variant]}`}>
        <Icon className="w-5 h-5" />
      </div>

      <div className="mt-3">
        <h4 className="font-bold text-xs tracking-tight leading-tight group-hover:text-black">{title}</h4>
        {subtext && <p className="text-[10px] opacity-75 mt-0.5 font-medium">{subtext}</p>}
      </div>
    </button>
  );
};
