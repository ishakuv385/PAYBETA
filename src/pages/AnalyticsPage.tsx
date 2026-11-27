import React, { useState } from 'react';
import {
  TrendingUp,
  CreditCard,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { MetricCard } from '../components/dashboard/MetricCard';
import { AnalyticsCharts } from '../components/analytics/AnalyticsCharts';
import { DateRangeKey } from '../types';
import {
  getVolumeDataForRange,
  getKpisForRange,
  mockProviderComparisons,
  mockChannelDistribution,
} from '../data/mockAnalytics';
import { sparklineSeries } from '../data/orchestrationData';
import { formatCompactNaira, formatNumber } from '../lib/currency';

export const AnalyticsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');

  const kpis = getKpisForRange(dateRange);
  const volumeData = getVolumeDataForRange(dateRange);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Orchestration Analytics"
        subtitle="Conversion lift, channel preferences, PSP latency percentiles, and cost-to-approval efficiency"
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Gross Settled Volume"
          value={formatCompactNaira(kpis.totalVolume)}
          indicator="12.4%"
          trend="up"
          icon={<CreditCard className="w-4 h-4" />}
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
          title="Overall Approval Rate"
          value={`${kpis.successRate.toFixed(2)}%`}
          indicator="3.7%"
          trend="up"
          icon={<TrendingUp className="w-4 h-4" />}
          sparkline={sparklineSeries.successRate}
        />
        <MetricCard
          title="Median Response Time"
          value={`${kpis.avgLatencyMs}ms`}
          indicator={kpis.latencyTrend}
          trend="down"
          downIsPositive
          icon={<Clock className="w-4 h-4" />}
          sparkline={sparklineSeries.responseTime}
        />
      </div>

      <AnalyticsCharts
        volumeData={volumeData}
        providerData={mockProviderComparisons}
        periodLabel="Selected Period"
      />

      {/* Channel Share Breakdown */}
      <Card padding="md">
        <CardHeader
          title="Payment Method & Corridor Share"
          subtitle="Settled volume across Nigerian domestic channels and GBP/USD cross-border FX corridors"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {mockChannelDistribution.map((ch) => (
            <div key={ch.channel} className="p-3.5 rounded-xl bg-[#FAFCFD] border border-[#EEF3F5]">
              <div className="flex items-center justify-between font-semibold text-[#111927]">
                <span>{ch.channel}</span>
                <span className="font-mono text-[#0E535B]">{ch.share.toFixed(1)}%</span>
              </div>
              <p className="font-mono text-sm font-bold text-[#111927] mt-1.5">
                {formatCompactNaira(ch.volume)}
              </p>
              <div className="w-full h-1.5 bg-[#E6ECEF] rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-[#0E535B] rounded-full"
                  style={{ width: `${ch.share}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
