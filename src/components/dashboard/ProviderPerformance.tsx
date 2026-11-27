import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Zap, ShieldCheck } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { StatusBadge } from '../ui/Badge';
import { PspBadge } from '../ui/PspBadge';
import { ProviderStat } from '../../types';
import { formatNaira, formatNumber } from '../../lib/currency';

interface ProviderPerformanceProps {
  providers: ProviderStat[];
}

export const ProviderPerformance: React.FC<ProviderPerformanceProps> = ({ providers }) => {
  return (
    <Card padding="none" className="overflow-hidden">
      <div className="p-5 border-b border-[#EEF3F5]">
        <CardHeader
          title="PSP Performance"
          subtitle="Health, volume, and routing performance across simulated PSP switches"
          className="mb-0"
          action={
            <Link
              to="/psps"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E535B] hover:underline"
            >
              <span>View all PSPs</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          }
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#FAFCFD] text-[#64748B] border-b border-[#EEF3F5] font-medium">
              <th className="py-3 px-5">PSP</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Volume (Count)</th>
              <th className="py-3 px-4 text-right">Success Rate</th>
              <th className="py-3 px-4 text-right">Response Time</th>
              <th className="py-3 px-5 text-right">Settled Volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F7] text-[#111927]">
            {providers.map((provider) => (
              <tr key={provider.id} className="hover:bg-[#F8FAFB] transition-colors">
                <td className="py-3.5 px-5">
                  <PspBadge code={provider.code} size="sm" withName customLabel={provider.name} />
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <StatusBadge status={provider.simulatedHealth === 'degraded' ? 'degraded' : provider.status} />
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#475569]">
                  {formatNumber(provider.transactionCount)}
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#109E6C]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {provider.successRate.toFixed(2)}%
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#475569] whitespace-nowrap">
                  <span className="inline-flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-500" />
                    {provider.averageLatencyMs}ms
                  </span>
                </td>
                <td className="py-3.5 px-5 text-right font-mono font-bold text-[#111927] tabular-nums whitespace-nowrap">
                  {formatNaira(provider.volume, false)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
