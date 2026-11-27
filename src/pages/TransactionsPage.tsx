import React, { useState, useMemo } from 'react';
import { CheckCircle2, Lock, AlertTriangle, XCircle, Plus } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { TransactionFilters } from '../components/transactions/TransactionFilters';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { useOrchestrator } from '../context/OrchestratorContext';
import { useToast } from '../components/ui/Toast';
import { formatNumber } from '../lib/currency';

export const TransactionsPage: React.FC = () => {
  const { transactions, addSimulatedTransaction } = useOrchestrator();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [providerFilter, setProviderFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  const stats = useMemo(() => {
    const succeeded = transactions.filter((t) => t.lifecycleState === 'SUCCEEDED').length;
    const authorizedHold = transactions.filter((t) => t.lifecycleState === 'AUTHORIZED').length;
    const pendingVerify = transactions.filter((t) => t.lifecycleState === 'PENDING').length;
    const failed = transactions.filter((t) => t.lifecycleState === 'FAILED').length;
    return { succeeded, authorizedHold, pendingVerify, failed };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((txn) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchRef = txn.reference.toLowerCase().includes(q);
          const matchKey = txn.idempotencyKey.toLowerCase().includes(q);
          const matchCustomer = txn.customerName.toLowerCase().includes(q);
          const matchEmail = txn.customerEmail.toLowerCase().includes(q);
          if (!matchRef && !matchKey && !matchCustomer && !matchEmail) return false;
        }
        if (statusFilter !== 'all' && txn.lifecycleState !== statusFilter) {
          return false;
        }
        if (providerFilter !== 'all' && txn.provider !== providerFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date-desc') {
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        }
        if (sortBy === 'date-asc') {
          return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        }
        if (sortBy === 'amount-desc') {
          return b.amount - a.amount;
        }
        if (sortBy === 'amount-asc') {
          return a.amount - b.amount;
        }
        return 0;
      });
  }, [transactions, searchQuery, statusFilter, providerFilter, sortBy]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setProviderFilter('all');
    setSortBy('date-desc');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Payments & Lifecycle"
        subtitle="Authorization, capture, and settlement tracked as distinct financial events"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const tx = addSimulatedTransaction({
                  amount: 100000,
                  routingOutcome: 'UNKNOWN_TIMEOUT',
                  provider: 'PSP A',
                  pspCode: 'A',
                });
                showToast(
                  'Timeout Hold Simulated',
                  `${tx.reference} held in PENDING — click row to run verifyPayment()`,
                  'warning'
                );
              }}
            >
              Simulate Timeout Hold
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => {
                const tx = addSimulatedTransaction();
                showToast('Payment Created', `${tx.reference} processed via ${tx.provider}`, 'success');
              }}
            >
              New Payment Intent
            </Button>
          </div>
        }
      />

      {/* Lifecycle State Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] flex items-center justify-center text-[#109E6C] shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-[#64748B] font-medium block">Succeeded & Captured</span>
            <span className="text-lg font-bold font-mono text-[#111927] tabular-nums">
              {formatNumber(stats.succeeded)}
            </span>
          </div>
        </Card>

        <Card padding="sm" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#EFF8FF] flex items-center justify-center text-[#175CD3] shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-[#64748B] font-medium block">Authorized (Uncaptured)</span>
            <span className="text-lg font-bold font-mono text-[#175CD3] tabular-nums">
              {formatNumber(stats.authorizedHold)}
            </span>
          </div>
        </Card>

        <Card padding="sm" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#FFFAEB] flex items-center justify-center text-[#B54708] shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-[#64748B] font-medium block">Pending Verify Hold</span>
            <span className="text-lg font-bold font-mono text-[#B54708] tabular-nums">
              {formatNumber(stats.pendingVerify)}
            </span>
          </div>
        </Card>

        <Card padding="sm" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#FEF3F2] flex items-center justify-center text-[#D92D20] shrink-0">
            <XCircle className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-[#64748B] font-medium block">Confirmed Failures</span>
            <span className="text-lg font-bold font-mono text-[#D92D20] tabular-nums">
              {formatNumber(stats.failed)}
            </span>
          </div>
        </Card>
      </div>

      <TransactionFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        providerFilter={providerFilter}
        onProviderChange={setProviderFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onClearFilters={handleClearFilters}
        totalFiltered={filteredTransactions.length}
        totalCount={transactions.length}
      />

      <TransactionTable
        transactions={filteredTransactions}
        onResetFilters={handleClearFilters}
      />
    </div>
  );
};
