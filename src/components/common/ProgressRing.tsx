import React from 'react';

interface ProgressRingProps {
  progress: number; // 0 to 100
  size?: number; // width & height in px
  strokeWidth?: number;
  color?: string; // hex string, default #C9A227
  trackColor?: string;
  label?: string;
  sublabel?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size = 120,
  strokeWidth = 10,
  color = '#C9A227',
  trackColor = '#E5EAF2',
  label,
  sublabel,
}) => {
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Track Circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress Circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center px-1">
        <span className="text-xl font-black tracking-tight text-[#173B7A]">
          {label || `${Math.round(clampedProgress)}%`}
        </span>
        {sublabel && <span className="text-[10px] text-gray-500 font-semibold uppercase">{sublabel}</span>}
      </div>
    </div>
  );
};
