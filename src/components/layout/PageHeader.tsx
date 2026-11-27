import React from 'react';
import { DateRangeSelector } from '../ui/DateRangeSelector';
import { DateRangeKey } from '../../types';
import { useOrchestrator } from '../../context/OrchestratorContext';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  dateRange?: DateRangeKey;
  onDateRangeChange?: (range: DateRangeKey) => void;
  onRefresh?: () => void;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  dateRange,
  onDateRangeChange,
  onRefresh,
  actions,
}) => {
  const { isFailoverActive, setCommandPaletteOpen } = useOrchestrator();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#111927]">
            {title}
          </h1>
          <span
            onClick={() => setCommandPaletteOpen(true)}
            title="Simulated Sandbox Mode — Press Ctrl+K / ⌘K for live simulations"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#E7F2F4] text-[#0E535B] border border-[#CBE2E6] cursor-pointer hover:bg-[#DCECEF] transition-colors"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isFailoverActive ? 'bg-amber-500 animate-pulse' : 'bg-[#109E6C]'
              }`}
            />
            <span>{isFailoverActive ? 'Sandbox · Failover Active' : 'Sandbox · Simulated'}</span>
          </span>
        </div>
        <p className="text-xs sm:text-[13px] text-[#64748B] mt-0.5">{subtitle}</p>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap shrink-0">
        {actions}
        {dateRange && onDateRangeChange && (
          <DateRangeSelector
            value={dateRange}
            onChange={onDateRangeChange}
            onRefresh={onRefresh}
          />
        )}
      </div>
    </div>
  );
};
