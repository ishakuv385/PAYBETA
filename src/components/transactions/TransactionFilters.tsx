import React from 'react';
import { Search, X, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

interface TransactionFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: string;
  onStatusChange: (status: string) => void;
  providerFilter: string;
  onProviderChange: (provider: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  onClearFilters: () => void;
  totalFiltered: number;
  totalCount: number;
}

export const TransactionFilters: React.FC<TransactionFiltersProps> = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  providerFilter,
  onProviderChange,
  sortBy,
  onSortChange,
  onClearFilters,
  totalFiltered,
  totalCount,
}) => {
  const hasActiveFilters =
    searchQuery !== '' ||
    statusFilter !== 'all' ||
    providerFilter !== 'all' ||
    sortBy !== 'date-desc';

  return (
    <div className="bg-white p-4 rounded-2xl border border-[#E6ECEF] space-y-3 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by reference (EP-2026-...), idempotency key, or customer..."
            className="w-full pl-9 pr-8 py-2 text-xs bg-[#F6F8F9] border border-[#E2E8EC] rounded-xl text-[#111927] placeholder:text-[#8292A0] focus:bg-white focus:border-[#0E535B] focus:outline-hidden transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#111927]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <span className="text-xs text-[#64748B]">
            Showing <strong className="text-[#111927] font-mono">{totalFiltered}</strong> of{' '}
            <span className="font-mono">{totalCount}</span>
          </span>
          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EEF3F5] text-xs">
        <div className="flex items-center gap-1.5 text-[#64748B] mr-1">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="font-medium">Lifecycle & Rail:</span>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          className="px-2.5 py-1.5 bg-[#FAFCFD] border border-[#E2E8EC] rounded-lg text-[#111927] font-medium focus:border-[#0E535B] focus:outline-hidden cursor-pointer"
        >
          <option value="all">All Lifecycle States</option>
          <option value="SUCCEEDED">SUCCEEDED</option>
          <option value="AUTHORIZED">AUTHORIZED (Auth Hold)</option>
          <option value="PENDING">PENDING (Timeout Verify Hold)</option>
          <option value="FAILED">FAILED (Confirmed Decline)</option>
          <option value="REVERSED">REVERSED (Refunded)</option>
        </select>

        <select
          value={providerFilter}
          onChange={(e) => onProviderChange(e.target.value)}
          className="px-2.5 py-1.5 bg-[#FAFCFD] border border-[#E2E8EC] rounded-lg text-[#111927] font-medium focus:border-[#0E535B] focus:outline-hidden cursor-pointer"
        >
          <option value="all">All PSP Adapters</option>
          <option value="PSP A">PSP A (Primary Card)</option>
          <option value="PSP B">PSP B (NIP Direct)</option>
          <option value="PSP C">PSP C (Cross-Border FX)</option>
          <option value="PSP D">PSP D (USSD / Fallback)</option>
        </select>

        <div className="flex items-center gap-1.5 ml-auto">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B]" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="px-2.5 py-1.5 bg-[#FAFCFD] border border-[#E2E8EC] rounded-lg text-[#111927] font-medium focus:border-[#0E535B] focus:outline-hidden cursor-pointer"
          >
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="amount-desc">Amount: High to Low</option>
            <option value="amount-asc">Amount: Low to High</option>
          </select>
        </div>
      </div>
    </div>
  );
};
