import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  CheckCircle2,
  Share2,
  Landmark,
  Plus,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { MetricCard } from '../components/dashboard/MetricCard';
import { PaymentVolumeChart } from '../components/dashboard/PaymentVolumeChart';
import { TransactionStatusChart } from '../components/dashboard/TransactionStatusChart';
import { PspPerformanceCard } from '../components/dashboard/RoutingWidgets';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { DateRangeKey } from '../types';
import { useOrchestrator } from '../context/OrchestratorContext';
import { useToast } from '../components/ui/Toast';
import {
  getVolumeDataForRange,
  getKpisForRange,
  mockStatusDistribution,
} from '../data/mockAnalytics';
import { sparklineSeries } from '../data/orchestrationData';
import { formatCompactNaira, formatNumber } from '../lib/currency';

export const OverviewPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const { transactions, providers, addSimulatedTransaction } = useOrchestrator();
  const { showToast } = useToast();

  const kpis = getKpisForRange(dateRange);
  const volumeData = getVolumeDataForRange(dateRange);

  const handleDispatchDemoTx = () => {
    const tx = addSimulatedTransaction();
    showToast(
      'Simulated Payment Processed',
      `${tx.reference} routed to ${tx.provider} · Ledger updated`,
      'success'
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Home Overview"
        subtitle="Unified collection, smart PSP routing, and ledger-derived merchant balances"
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={handleDispatchDemoTx}
            icon={<Plus className="w-3.5 h-3.5" />}
          >
            Simulate Payment
          </Button>
        }
      />

      {/* Separate Currency Ledger Balances Strip (Ledger Rule #5: Keep currencies separate) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card padding="sm" className="bg-gradient-to-br from-[#0E535B] to-[#093B42] text-white border-0">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/80 font-medium">NGN Merchant Payable (Ledger Verified)</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/15">NGN · Kobo</span>
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums mt-2">₦48,920,450.00</p>
          <div className="flex items-center justify-between text-[11px] text-white/75 mt-2 pt-2 border-t border-white/10">
            <span>Clearing Receivable: ₦6,410,000</span>
            <Link to="/settlements" className="inline-flex items-center gap-1 text-white font-semibold hover:underline">
              Ledger <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </Card>

        <Card padding="sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#52606D] font-medium">GBP Cross-Border Clearing</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#E7F2F4] text-[#0E535B]">GBP · Pence</span>
          </div>
          <p className="text-2xl font-bold font-mono text-[#111927] tabular-nums mt-2">£14,280.00</p>
          <div className="flex items-center justify-between text-[11px] text-[#64748B] mt-2 pt-2 border-t border-[#EEF3F5]">
            <span>FX Quote Lock: £1 = ₦2,045</span>
            <Link to="/orchestration" className="text-[#0E535B] font-semibold hover:underline">
              FX Pipeline →
            </Link>
          </div>
        </Card>

        <Card padding="sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#52606D] font-medium">USD Acquiring Bucket</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#E7F2F4] text-[#0E535B]">USD · Cents</span>
          </div>
          <p className="text-2xl font-bold font-mono text-[#111927] tabular-nums mt-2">$29,650.00</p>
          <div className="flex items-center justify-between text-[11px] text-[#64748B] mt-2 pt-2 border-t border-[#EEF3F5]">
            <span className="inline-flex items-center gap-1 text-[#109E6C] font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> Currencies isolated
            </span>
            <Link to="/routing" className="text-[#0E535B] font-semibold hover:underline">
              Routing →
            </Link>
          </div>
        </Card>
      </div>

      {/* 4 Sparkline KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Gross Volume (NGN Eq.)"
          value={formatCompactNaira(kpis.totalVolume)}
          indicator="12.4%"
          trend="up"
          icon={<Wallet className="w-4 h-4" />}
          sparkline={sparklineSeries.totalPayments}
        />
        <MetricCard
          title="Succeeded Payments"
          value={formatNumber(kpis.successfulTx)}
          indicator="11.1%"
          trend="up"
          icon={<CheckCircle2 className="w-4 h-4" />}
          sparkline={sparklineSeries.routedPayments}
        />
        <MetricCard
          title="Orchestration Success Rate"
          value={`${kpis.successRate.toFixed(2)}%`}
          indicator="3.7%"
          trend="up"
          icon={<Share2 className="w-4 h-4" />}
          sparkline={sparklineSeries.successRate}
        />
        <MetricCard
          title="Reconciled Journals"
          value="100.0%"
          indicator="0 discrepancies"
          trend="up"
          icon={<Landmark className="w-4 h-4" />}
          sparkline={[99.8, 99.9, 100, 100, 100, 100, 100, 100]}
        />
      </div>

      {/* Volume + Lifecycle + PSPs */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5">
          <PaymentVolumeChart data={volumeData} periodLabel="Last 7 Days" />
        </div>
        <div className="xl:col-span-3">
          <TransactionStatusChart data={mockStatusDistribution} />
        </div>
        <div className="xl:col-span-4">
          <PspPerformanceCard providers={providers} />
        </div>
      </div>

      {/* Recent Orchestrated Payments */}
      <RecentTransactions transactions={transactions} />
    </div>
  );
};
