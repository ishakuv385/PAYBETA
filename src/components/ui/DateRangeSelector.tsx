import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, RefreshCw, Check } from 'lucide-react';
import { DateRangeKey } from '../../types';

interface DateRangeSelectorProps {
  value: DateRangeKey;
  onChange: (range: DateRangeKey) => void;
  onRefresh?: () => void;
}

const RANGE_LABELS: Record<DateRangeKey, string> = {
  today: 'May 18, 2026 (Today)',
  '7d': 'May 12 – May 18, 2026',
  '30d': 'Apr 19 – May 18, 2026',
  custom: 'Custom Period',
};

export const DateRangeSelector: React.FC<DateRangeSelectorProps> = ({
  value,
  onChange,
  onRefresh,
}) => {
  const [open, setOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRefreshClick = () => {
    setSpinning(true);
    onRefresh?.();
    setTimeout(() => setSpinning(false), 500);
  };

  return (
    <div className="inline-flex items-center gap-2" ref={containerRef}>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="inline-flex items-center gap-2.5 px-3.5 py-2 bg-white border border-[#E2E8EC] hover:border-[#C8D4DA] rounded-xl text-xs font-medium text-[#1E293B] shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5 text-[#52606D]" />
          <span>{RANGE_LABELS[value]}</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
        </button>

        {open && (
          <div className="absolute right-0 mt-1.5 w-56 bg-white border border-[#E2E8EC] rounded-xl shadow-lg py-1.5 z-40 text-xs">
            {(['today', '7d', '30d'] as DateRangeKey[]).map((key) => {
              const active = value === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    onChange(key);
                    setOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 flex items-center justify-between text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E7F2F4] text-[#0E535B] font-semibold'
                      : 'text-[#334155] hover:bg-[#F6F8F9]'
                  }`}
                >
                  <span>{RANGE_LABELS[key]}</span>
                  {active && <Check className="w-3.5 h-3.5 text-[#0E535B]" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleRefreshClick}
        title="Refresh orchestration telemetry"
        aria-label="Refresh orchestration telemetry"
        className="w-9 h-9 inline-flex items-center justify-center bg-white border border-[#E2E8EC] hover:border-[#C8D4DA] hover:bg-[#F8FAFB] rounded-xl text-[#475569] shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors cursor-pointer"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${spinning ? 'animate-spin text-[#0E535B]' : ''}`} />
      </button>
    </div>
  );
};
