import React, { useState } from 'react';
import {
  CreditCard,
  TrendingUp,
  Share2,
  RotateCcw,
  Clock,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { MetricCard } from '../components/dashboard/MetricCard';
import { PaymentFlowDiagram } from '../components/dashboard/PaymentFlowDiagram';
import {
  PspPerformanceCard,
  RoutingRulesCard,
  RetryFailoverCard,
  InsightsCard,
} from '../components/dashboard/RoutingWidgets';
import { useOrchestrator } from '../context/OrchestratorContext';
import { useToast } from '../components/ui/Toast';
import { getKpisForRange } from '../data/mockAnalytics';
import { retrySteps, routingInsights, sparklineSeries } from '../data/orchestrationData';
import { DateRangeKey } from '../types';
import { formatNumber } from '../lib/currency';

export const RoutingPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const {
    providers,
    rules,
    transactions,
    toggleRuleStatus,
    isFailoverActive,
  } = useOrchestrator();
  const { showToast } = useToast();

  const kpis = getKpisForRange(dateRange);
  const pendingHoldCount = transactions.filter(
    (t) => t.routingOutcome === 'UNKNOWN_TIMEOUT' && t.lifecycleState === 'PENDING'
  ).length;

  const effectiveSuccessRate = isFailoverActive
    ? +(kpis.successRate - 0.42).toFixed(2)
    : kpis.successRate;

  const handleRefresh = () => {
    showToast(
      'Telemetry synchronized',
      'PSP health scores, latency percentiles, and routing counters refreshed.',
      'info'
    );
  };

  const handleToggleRule = (id: string) => {
    toggleRuleStatus(id);
    showToast('Routing policy updated', 'Rule status toggled in active orchestrator state.', 'info');
  };

  return (
    <div className="space-y-5">
      {/* Reference Top Header */}
      <PageHeader
        title="Payment Routing"
        subtitle="Intelligent orchestration for higher success rates"
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onRefresh={handleRefresh}
      />

      {/* Row 1: 5 KPI Cards with Sparklines (Reference Image Match) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard
          title="Total Payments"
          value={formatNumber(kpis.totalPayments)}
          indicator="12.4%"
          trend="up"
          icon={<CreditCard className="w-4 h-4" />}
          sparkline={sparklineSeries.totalPayments}
        />
        <MetricCard
          title="Overall Success Rate"
          value={`${effectiveSuccessRate.toFixed(2)}%`}
          indicator="3.7%"
          trend="up"
          icon={<TrendingUp className="w-4 h-4" />}
          sparkline={sparklineSeries.successRate}
        />
        <MetricCard
          title="Routed Payments"
          value={formatNumber(kpis.routedPayments)}
          indicator="11.1%"
          trend="up"
          icon={<Share2 className="w-4 h-4" />}
          sparkline={sparklineSeries.routedPayments}
        />
        <MetricCard
          title="Fallback Triggered"
          value={formatNumber(kpis.fallbackTriggered)}
          indicator="8.6%"
          trend="up"
          icon={<RotateCcw className="w-4 h-4" />}
          sparkline={sparklineSeries.fallbackTriggered}
        />
        <MetricCard
          title="Avg. Response Time"
          value={`${kpis.avgLatencyMs}ms`}
          indicator={kpis.latencyTrend}
          trend="down"
          downIsPositive
          icon={<Clock className="w-4 h-4" />}
          sparkline={sparklineSeries.responseTime}
        />
      </div>

      {/* Row 2: Payment Flow Overview (Left 7 cols) + PSP Performance (Right 5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7">
          <PaymentFlowDiagram
            providers={providers}
            totalPayments={kpis.totalPayments}
            overallSuccessRate={effectiveSuccessRate}
            isFailoverActive={isFailoverActive}
            pendingHoldCount={pendingHoldCount}
          />
        </div>
        <div className="xl:col-span-5">
          <PspPerformanceCard providers={providers} />
        </div>
      </div>

      {/* Row 3: Routing Rules (6 cols) + Retry & Failover Logic (3 cols) + Insights (3 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-6">
          <RoutingRulesCard rules={rules} onToggleRule={handleToggleRule} />
        </div>
        <div className="xl:col-span-3">
          <RetryFailoverCard steps={retrySteps} />
        </div>
        <div className="xl:col-span-3">
          <InsightsCard insights={routingInsights} />
        </div>
      </div>
    </div>
  );
};
