import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  CreditCard,
  Building2,
  PhoneCall,
  Globe,
  SearchX,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { StatusBadge } from '../ui/Badge';
import { PspBadge } from '../ui/PspBadge';
import { Transaction } from '../../types';
import { formatCurrency } from '../../lib/currency';
import { formatDateTime } from '../../lib/date';
import { TransactionDetails } from './TransactionDetails';

interface TransactionTableProps {
  transactions: Transaction[];
  onResetFilters?: () => void;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  onResetFilters,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const pageSize = 10;

  const totalPages = Math.max(1, Math.ceil(transactions.length / pageSize));
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * pageSize;
  const currentTransactions = transactions.slice(startIndex, startIndex + pageSize);

  const getMethodBadge = (method: Transaction['paymentMethod']) => {
    switch (method) {
      case 'card':
        return (
          <span className="inline-flex items-center gap-1.5 text-[#475569]">
            <CreditCard className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Card</span>
          </span>
        );
      case 'bank_transfer':
        return (
          <span className="inline-flex items-center gap-1.5 text-[#475569]">
            <Building2 className="w-3.5 h-3.5 text-[#64748B]" />
            <span>NIP Transfer</span>
          </span>
        );
      case 'ussd':
        return (
          <span className="inline-flex items-center gap-1.5 text-[#475569]">
            <PhoneCall className="w-3.5 h-3.5 text-[#64748B]" />
            <span>USSD</span>
          </span>
        );
      case 'cross_border_fx':
        return (
          <span className="inline-flex items-center gap-1.5 text-[#0E535B] font-medium">
            <Globe className="w-3.5 h-3.5 text-[#0E535B]" />
            <span>FX Cross-Border</span>
          </span>
        );
    }
  };

  if (transactions.length === 0) {
    return (
      <Card padding="lg" className="text-center py-12">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 text-[#64748B]">
          <SearchX className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-semibold text-[#111927]">No matching payments</h4>
        <p className="text-xs text-[#64748B] max-w-sm mx-auto mt-1 mb-4">
          No orchestrated payment intents match your current search and lifecycle filter.
        </p>
        {onResetFilters && (
          <button
            onClick={onResetFilters}
            className="px-3.5 py-2 text-xs font-medium bg-[#0E535B] text-white rounded-xl hover:bg-[#0A3E45] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </Card>
    );
  }

  return (
    <>
      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#FAFCFD] text-[#64748B] border-b border-[#EEF3F5] font-medium">
                <th className="py-3 px-5">Reference / Idempotency</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">PSP</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Lifecycle</th>
                <th className="py-3 px-4">Capture</th>
                <th className="py-3 px-4">Settlement</th>
                <th className="py-3 px-5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F7] text-[#111927]">
              {currentTransactions.map((txn) => (
                <tr
                  key={txn.id}
                  onClick={() => setSelectedTxn(txn)}
                  className="hover:bg-[#F8FAFB] transition-colors cursor-pointer group"
                >
                  <td className="py-3.5 px-5 whitespace-nowrap">
                    <span className="font-mono font-semibold text-[#111927] group-hover:text-[#0E535B] block">
                      {txn.reference}
                    </span>
                    <span className="text-[10px] font-mono text-[#64748B]">
                      Key: {txn.idempotencyKey}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-medium text-[#111927] block">{txn.customerName}</span>
                    <span className="text-[11px] text-[#64748B]">{formatDateTime(txn.timestamp)}</span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <PspBadge code={txn.pspCode} size="xs" withName customLabel={txn.provider} />
                      {txn.fallbackTriggered && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#E7F2F4] text-[#0E535B] font-medium">
                          Failover
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {getMethodBadge(txn.paymentMethod)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-[#111927] tabular-nums whitespace-nowrap">
                    {formatCurrency(txn.amount, txn.currency)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={txn.lifecycleState} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={txn.captureState} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={txn.settlementState} />
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTxn(txn);
                      }}
                      className="px-2.5 py-1 rounded-lg text-[#0E535B] hover:bg-[#E7F2F4] transition-colors inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Trace</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-[#EEF3F5] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <div>
            Showing <span className="font-mono font-semibold text-[#111927]">{startIndex + 1}</span>–
            <span className="font-mono font-semibold text-[#111927]">
              {Math.min(startIndex + pageSize, transactions.length)}
            </span>{' '}
            of <span className="font-mono font-semibold text-[#111927]">{transactions.length}</span>{' '}
            orchestrated intents
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={validPage <= 1}
              className="p-1.5 rounded-lg border border-[#E2E8EC] bg-white hover:bg-slate-50 text-[#111927] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono font-medium text-[#111927]">
              Page {validPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={validPage >= totalPages}
              className="p-1.5 rounded-lg border border-[#E2E8EC] bg-white hover:bg-slate-50 text-[#111927] disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Card>

      <TransactionDetails
        transaction={
          selectedTxn
            ? transactions.find((t) => t.id === selectedTxn.id) || selectedTxn
            : null
        }
        isOpen={!!selectedTxn}
        onClose={() => setSelectedTxn(null)}
      />
    </>
  );
};
