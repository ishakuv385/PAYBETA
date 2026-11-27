import React from 'react';
import { PspCode } from '../../types';

const PSP_COLORS: Record<PspCode, string> = {
  A: 'bg-[#2563EB] text-white',
  B: 'bg-[#7C3AED] text-white',
  C: 'bg-[#059669] text-white',
  D: 'bg-[#1E293B] text-white',
};

interface PspBadgeProps {
  code: PspCode;
  size?: 'xs' | 'sm' | 'md';
  withName?: boolean;
  customLabel?: string;
}

export const PspBadge: React.FC<PspBadgeProps> = ({
  code,
  size = 'sm',
  withName = false,
  customLabel,
}) => {
  const dims = {
    xs: 'w-4.5 h-4.5 text-[10px] rounded-[5px]',
    sm: 'w-6 h-6 text-xs rounded-md',
    md: 'w-7 h-7 text-xs rounded-lg',
  };

  const badge = (
    <span
      className={`inline-flex items-center justify-center font-bold tracking-tight shrink-0 shadow-2xs select-none ${PSP_COLORS[code]} ${dims[size]}`}
    >
      {code}
    </span>
  );

  if (!withName) return badge;

  return (
    <span className="inline-flex items-center gap-2">
      {badge}
      <span className="font-semibold text-[#111927] text-xs sm:text-[13px]">
        {customLabel || `PSP ${code}`}
      </span>
    </span>
  );
};
