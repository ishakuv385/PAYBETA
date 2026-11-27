import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { StatusBadge } from '../ui/Badge';
import { PspBadge } from '../ui/PspBadge';
import { Transaction } from '../../types';
import { formatCurrency } from '../../lib/currency';
import { formatDateTime } from '../../lib/date';
import { TransactionDetails } from '../transactions/TransactionDetails';

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export const RecentTransactions: React.FC<RecentTransactionsProps> = ({ transactions }) => {
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const displayList = transactions.slice(0, 6);

  return (
    <>
      <Card padding="none" className="overflow-hidden">
        <div className="p-5 border-b border-[#EEF3F5]">
          <CardHeader
            title="Recent Orchestrated Payments"
            subtitle="Separating lifecycle authorization, capture, and settlement states"
            className="mb-0"
            action={
              <Link
                to="/payments"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E535B] hover:underline"
              >
                <span>View all payments</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            }
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#FAFCFD] text-[#64748B] border-b border-[#EEF3F5] font-medium">
                <th className="py-3 px-5">Reference</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">PSP</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Lifecycle</th>
                <th className="py-3 px-4">Capture</th>
                <th className="py-3 px-5 text-right">Settlement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F7] text-[#111927]">
              {displayList.map((txn) => (
                <tr
                  key={txn.id}
                  onClick={() => setSelectedTxn(txn)}
                  className="hover:bg-[#F8FAFB] transition-colors cursor-pointer group"
                >
                  <td className="py-3.5 px-5">
                    <span className="font-mono font-semibold text-[#111927] group-hover:text-[#0E535B] transition-colors">
                      {txn.reference}
                    </span>
                    <span className="block text-[10px] text-[#64748B] font-mono">
                      {formatDateTime(txn.timestamp)}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-medium text-[#111927] block">{txn.customerName}</span>
                    <span className="text-[11px] text-[#64748B] truncate max-w-[160px] block">
                      {txn.customerEmail}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <PspBadge code={txn.pspCode} size="xs" withName customLabel={txn.provider} />
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#111927] tabular-nums whitespace-nowrap">
                    {formatCurrency(txn.amount, txn.currency)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={txn.lifecycleState} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={txn.captureState} />
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <StatusBadge status={txn.settlementState} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <TransactionDetails
        transaction={selectedTxn}
        isOpen={!!selectedTxn}
        onClose={() => setSelectedTxn(null)}
      />
    </>
  );
};
