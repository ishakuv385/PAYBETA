import React from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  ShieldAlert,
  RefreshCw,
  Code2,
  CheckCircle2,
  Percent,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PspBadge } from '../components/ui/PspBadge';
import { StatusBadge } from '../components/ui/Badge';
import { useOrchestrator } from '../context/OrchestratorContext';
import { useToast } from '../components/ui/Toast';
import { formatCompactNaira, formatNumber } from '../lib/currency';

export const PspsPage: React.FC = () => {
  const {
    providers,
    isFailoverActive,
    triggerFailoverSimulation,
    resetFailover,
  } = useOrchestrator();
  const { showToast } = useToast();

  return (
    <div className="space-y-5">
      <PageHeader
        title="Payment Service Providers (PSPs)"
        subtitle="Standardized provider adapters translating external APIs, webhooks, and error codes into one interface"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant={isFailoverActive ? 'secondary' : 'outline'}
              size="sm"
              icon={isFailoverActive ? <RefreshCw className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
              onClick={() => {
                if (isFailoverActive) {
                  resetFailover();
                  showToast('PSP A Restored', 'All 4 provider adapters operating normally.', 'info');
                } else {
                  triggerFailoverSimulation();
                  showToast('PSP A Degraded', 'Simulated latency spike on PSP A; traffic shifting to PSP B.', 'warning');
                }
              }}
            >
              {isFailoverActive ? 'Restore PSP A' : 'Simulate PSP A Degradation'}
            </Button>
            <Link to="/integrations">
              <Button variant="primary" size="sm" icon={<Code2 className="w-3.5 h-3.5" />}>
                Adapter SDK Spec
              </Button>
            </Link>
          </div>
        }
      />

      {/* 4 PSP Adapter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {providers.map((psp) => {
          const isDegraded = psp.simulatedHealth === 'degraded';
          const barWidth = Math.max(25, Math.min(100, (psp.successRate - 70) * 3.2));

          return (
            <Card key={psp.id} padding="md" className="flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <PspBadge code={psp.code} size="md" />
                    <div>
                      <h3 className="text-base font-bold text-[#111927]">{psp.name}</h3>
                      <p className="text-[11px] font-mono text-[#0E535B]">{psp.adapterName}</p>
                    </div>
                  </div>
                  <StatusBadge status={isDegraded ? 'degraded' : psp.status} />
                </div>

                <p className="text-xs text-[#52606D] mt-3 leading-relaxed">{psp.tagline}</p>

                {/* Success Rate Progress Bar */}
                <div className="mt-4 p-3 rounded-xl bg-[#F8FAFB] border border-[#EEF3F5] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748B] font-medium">Approval Success Rate</span>
                    <span className="font-mono font-bold text-[#111927]">
                      {psp.successRate.toFixed(2)}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#E6ECEF] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isDegraded ? 'bg-amber-500' : 'bg-[#109E6C]'
                      }`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Metrics Grid: Cost vs Latency vs Volume (Section 3B Trade-off) */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EEF3F5] text-xs">
                <div>
                  <span className="text-[10px] text-[#64748B] block">Processing Fee</span>
                  <span className="font-mono font-semibold text-[#111927] inline-flex items-center gap-0.5">
                    <Percent className="w-3 h-3 text-[#0E535B]" />
                    {psp.processingFeePct.toFixed(1)}%
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#64748B] block">Avg. Response</span>
                  <span className="font-mono font-semibold text-[#111927] inline-flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-500" />
                    {psp.averageLatencyMs}ms
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#64748B] block">Routed Volume</span>
                  <span className="font-mono font-semibold text-[#0E535B]">
                    {formatCompactNaira(psp.volume)} ({formatNumber(psp.transactionCount)})
                  </span>
                </div>
              </div>

              {/* Supported Currencies & Settlement Schedule */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F7] text-[11px]">
                <div className="flex items-center gap-1.5">
                  {psp.supportedCurrencies.map((cur) => (
                    <span
                      key={cur}
                      className="px-2 py-0.5 rounded bg-[#E7F2F4] text-[#0E535B] font-mono font-semibold text-[10px]"
                    >
                      {cur}
                    </span>
                  ))}
                  {psp.supportedMethods.map((m) => (
                    <span
                      key={m}
                      className="px-2 py-0.5 rounded bg-slate-100 text-[#475569] capitalize text-[10px]"
                    >
                      {m.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
                <span className="text-[#64748B] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#109E6C]" />
                  {psp.settlementSchedule}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Cost vs Reliability Note (Section 3B of Spec) */}
      <Card padding="md" className="bg-[#F4F9FA] border-[#D5E6EA]">
        <CardHeader
          title="Why Cheapest ≠ Best Route"
          subtitle="PayBeta's routing engine evaluates approval probability alongside processing cost"
          className="mb-1"
        />
        <p className="text-xs text-[#334155] leading-relaxed">
          <strong>PSP B</strong> charges <strong>1.0%</strong> while <strong>PSP A</strong> charges <strong>1.5%</strong>, yet PSP A delivers a <strong>96.31%</strong> card approval rate vs 93.24%. On ₦100M of card checkout volume, a +3.07% approval lift recovers <strong>₦3,070,000</strong> in merchant sales for only ₦500,000 in incremental gateway fees.
        </p>
      </Card>
    </div>
  );
};
