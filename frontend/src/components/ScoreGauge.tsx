import React from 'react';
import { AuditRating } from '../types';

interface ScoreGaugeProps {
  score: number;
  rating?: AuditRating;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  rating,
  size = 180,
  strokeWidth = 12,
  label,
  sublabel,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.min(100, Math.max(0, score));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  // Determine color theme based on score tier
  const getColor = (val: number) => {
    if (val >= 90) return { stroke: '#10b981', text: 'text-emerald-500 dark:text-emerald-400', bg: 'bg-emerald-500/10' };
    if (val >= 75) return { stroke: '#3b82f6', text: 'text-blue-500 dark:text-blue-400', bg: 'bg-blue-500/10' };
    if (val >= 50) return { stroke: '#f59e0b', text: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/10' };
    return { stroke: '#ef4444', text: 'text-rose-500 dark:text-rose-400', bg: 'bg-rose-500/10' };
  };

  const theme = getColor(clampedScore);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-200 dark:text-slate-800"
            fill="transparent"
          />
          {/* Animated Value Arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={theme.stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-4xl font-extrabold tracking-tight ${theme.text}`}>
            {clampedScore}
          </span>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            / 100
          </span>
          {rating && (
            <span className={`mt-1 text-xs font-medium px-2 py-0.5 rounded-full ${theme.bg} ${theme.text}`}>
              {rating}
            </span>
          )}
        </div>
      </div>

      {label && <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</p>}
      {sublabel && <p className="text-xs text-slate-500 dark:text-slate-400">{sublabel}</p>}
    </div>
  );
};
