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
          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#0F1419]">
            {title}
          </h1>
          <span
            onClick={() => setCommandPaletteOpen(true)}
            title="Live Workspace — Press Ctrl+K / ⌘K to search"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white text-[#0F1419] border border-black/[0.06] shadow-2xs cursor-pointer hover:bg-[#F7F8F6] transition-colors"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isFailoverActive ? 'bg-amber-500 animate-pulse' : 'bg-[#1EE67B]'
              }`}
            />
            <span>{isFailoverActive ? 'Failover Active' : 'Live'}</span>
          </span>
        </div>
        <p className="text-xs sm:text-[13px] text-[#5B6470] mt-0.5">{subtitle}</p>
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
