import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Info,
  GripVertical,
  MoreVertical,
  TrendingUp,
  Award,
  ShieldCheck,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { PspBadge } from '../ui/PspBadge';
import { ProviderStat, RoutingRule, RetryStep, RoutingInsight } from '../../types';
import { formatNumber } from '../../lib/currency';

/* ============================================================================
 * 1. PSP PERFORMANCE CARD (Middle-Right in Reference Image)
 * ========================================================================== */
export const PspPerformanceCard: React.FC<{ providers: ProviderStat[] }> = ({
  providers,
}) => {
  return (
    <Card padding="md" className="h-full flex flex-col justify-between">
      <div>
        <h3 className="text-[15px] font-semibold text-[#111927] tracking-tight mb-4">
          PSP Performance
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[#64748B] border-b border-[#EEF3F5]">
                <th className="pb-2.5 font-medium">PSP</th>
                <th className="pb-2.5 font-medium">
                  <span className="inline-flex items-center gap-1">
                    Success Rate
                    <span title="Verified server-side authorization & capture rate">
                      <Info className="w-3 h-3 text-[#94A3B8]" />
                    </span>
                  </span>
                </th>
                <th className="pb-2.5 font-medium text-right">Volume</th>
                <th className="pb-2.5 font-medium text-right">Response Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F7] text-[#111927]">
              {providers.map((psp) => {
                // Visual bar width scaled between 65% and 100% for clear differentiation
                const barWidth = Math.max(25, Math.min(100, (psp.successRate - 70) * 3.2));
                const isDegraded = psp.simulatedHealth === 'degraded';

                return (
                  <tr key={psp.id} className="hover:bg-[#F9FBFC] transition-colors">
                    <td className="py-3.5 pr-2 whitespace-nowrap">
                      <PspBadge code={psp.code} size="sm" withName customLabel={psp.name} />
                    </td>
                    <td className="py-3.5 px-2 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="font-semibold tabular-nums w-12 text-[#111927]">
                          {psp.successRate.toFixed(2)}%
                        </span>
                        <div className="w-16 sm:w-20 h-1.5 bg-[#E9EFF2] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isDegraded ? 'bg-amber-500' : 'bg-[#109E6C]'
                            }`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-2 text-right tabular-nums font-medium text-[#1E293B]">
                      {formatNumber(psp.transactionCount)}
                    </td>
                    <td className="py-3.5 pl-2 text-right tabular-nums font-medium text-[#475569]">
                      {psp.averageLatencyMs}ms
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Link
        to="/psps"
        className="mt-4 w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8F9] hover:bg-[#E7F2F4] text-xs font-semibold text-[#0E535B] flex items-center justify-between transition-colors"
      >
        <span>View all PSPs</span>
        <ChevronRight className="w-4 h-4" />
      </Link>
    </Card>
  );
};

/* ============================================================================
 * 2. ROUTING RULES CARD (Bottom-Left in Reference Image)
 * ========================================================================== */
export const RoutingRulesCard: React.FC<{
  rules: RoutingRule[];
  onToggleRule: (id: string) => void;
}> = ({ rules, onToggleRule }) => {
  return (
    <Card padding="md" className="h-full flex flex-col justify-between">
      <div>
        <h3 className="text-[15px] font-semibold text-[#111927] tracking-tight mb-4">
          Routing Rules
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[#64748B] border-b border-[#EEF3F5]">
                <th className="pb-2.5 font-medium w-14">Priority</th>
                <th className="pb-2.5 font-medium">Rule Name</th>
                <th className="pb-2.5 font-medium">Conditions</th>
                <th className="pb-2.5 font-medium">PSPs</th>
                <th className="pb-2.5 font-medium">Action</th>
                <th className="pb-2.5 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F7] text-[#111927]">
              {rules.slice(0, 5).map((rule) => (
                <tr key={rule.id} className="hover:bg-[#F9FBFC] transition-colors group">
                  <td className="py-3 pr-2 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-[#475569] font-medium tabular-nums">
                      <span>{rule.priority}</span>
                      <GripVertical className="w-3.5 h-3.5 text-[#94A3B8]" />
                    </span>
                  </td>
                  <td className="py-3 px-2 font-medium text-[#111927] whitespace-nowrap">
                    {rule.name}
                  </td>
                  <td className="py-3 px-2 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#E5F4F7] text-[#0E535B]">
                      {rule.conditionLabel}
                    </span>
                  </td>
                  <td className="py-3 px-2 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      {rule.psps.map((code) => (
                        <PspBadge key={code} code={code} size="xs" />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-2 text-[#475569] whitespace-nowrap">
                    {rule.action}
                  </td>
                  <td className="py-3 pl-2 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleRule(rule.id)}
                        title="Click to toggle rule status"
                        className="inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            rule.status === 'Active' ? 'bg-[#109E6C]' : 'bg-slate-400'
                          }`}
                        />
                        <span
                          className={`font-medium ${
                            rule.status === 'Active' ? 'text-[#109E6C]' : 'text-slate-500'
                          }`}
                        >
                          {rule.status}
                        </span>
                      </button>
                      <MoreVertical className="w-3.5 h-3.5 text-[#94A3B8]" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Link
        to="/rules"
        className="mt-4 w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8F9] hover:bg-[#E7F2F4] text-xs font-semibold text-[#0E535B] flex items-center justify-between transition-colors"
      >
        <span>View all rules</span>
        <ChevronRight className="w-4 h-4" />
      </Link>
    </Card>
  );
};

/* ============================================================================
 * 3. RETRY & FAILOVER LOGIC CARD (Bottom-Middle in Reference Image)
 * ========================================================================== */
export const RetryFailoverCard: React.FC<{ steps: RetryStep[] }> = ({ steps }) => {
  return (
    <Card padding="md" className="h-full flex flex-col justify-between">
      <div>
        <h3 className="text-[15px] font-semibold text-[#111927] tracking-tight mb-4">
          Retry & Failover Logic
        </h3>

        <div className="relative space-y-3">
          {/* Vertical dotted line behind circles */}
          <div
            className="absolute left-[13px] top-4 bottom-6 border-l-2 border-dotted border-[#B8CDD2]"
            aria-hidden="true"
          />

          {steps.map((s) => (
            <div key={s.step} className="relative flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <span className="relative z-10 w-7 h-7 rounded-full bg-[#0E535B] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-2xs">
                  {s.step}
                </span>

                <div className="flex-1 min-w-0 p-2.5 rounded-xl bg-[#FAFCFD] border border-[#E9EFF2]">
                  <p className="text-xs font-semibold text-[#111927] leading-tight">
                    {s.title}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <PspBadge code={s.psp} size="xs" />
                    {s.secondaryPsp && <PspBadge code={s.secondaryPsp} size="xs" />}
                    <span className="text-[11px] font-medium text-[#475569] ml-0.5">
                      {s.pspLabel}
                    </span>
                  </div>
                </div>
              </div>

              <span className="text-[11px] font-medium text-[#64748B] pt-2 shrink-0 tabular-nums">
                {s.waitLabel !== 'Final Rail' ? s.waitLabel : ''}
              </span>
            </div>
          ))}
        </div>
      </div>

      <Link
        to="/orchestration"
        className="mt-4 w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8F9] hover:bg-[#E7F2F4] text-xs font-semibold text-[#0E535B] flex items-center justify-between transition-colors"
      >
        <span>View orchestration settings</span>
        <ChevronRight className="w-4 h-4" />
      </Link>
    </Card>
  );
};

/* ============================================================================
 * 4. INSIGHTS CARD (Bottom-Right in Reference Image)
 * ========================================================================== */
export const InsightsCard: React.FC<{ insights: RoutingInsight[] }> = ({
  insights,
}) => {
  const navigate = useNavigate();

  const iconForTone = (tone: RoutingInsight['tone']) => {
    switch (tone) {
      case 'emerald':
        return (
          <div className="w-8 h-8 rounded-full bg-[#E9F7F1] text-[#109E6C] flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
        );
      case 'blue':
        return (
          <div className="w-8 h-8 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <Award className="w-4 h-4" />
          </div>
        );
      case 'amber':
        return (
          <div className="w-8 h-8 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
        );
    }
  };

  return (
    <Card padding="md" className="h-full flex flex-col justify-between">
      <div>
        <h3 className="text-[15px] font-semibold text-[#111927] tracking-tight mb-4">
          Insights
        </h3>

        <div className="space-y-2.5">
          {insights.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.targetRoute)}
              className="w-full text-left p-3 rounded-xl bg-[#FAFCFD] hover:bg-[#F1F6F8] border border-[#EDF2F5] flex items-center justify-between gap-2.5 transition-colors cursor-pointer group"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {iconForTone(item.tone)}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#111927] group-hover:text-[#0E535B] transition-colors">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-[#64748B] mt-0.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0E535B] shrink-0" />
            </button>
          ))}
        </div>
      </div>

      <Link
        to="/analytics"
        className="mt-4 w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8F9] hover:bg-[#E7F2F4] text-xs font-semibold text-[#0E535B] flex items-center justify-between transition-colors"
      >
        <span>View all insights</span>
        <ChevronRight className="w-4 h-4" />
      </Link>
    </Card>
  );
};
