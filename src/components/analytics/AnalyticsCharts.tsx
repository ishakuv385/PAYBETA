import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Card, CardHeader } from '../ui/Card';
import { PspBadge } from '../ui/PspBadge';
import { VolumeDataPoint, ProviderComparisonData } from '../../types';
import { formatNaira, formatCompactNaira } from '../../lib/currency';
import { TransactionStatusChart } from '../dashboard/TransactionStatusChart';
import { mockStatusDistribution } from '../../data/mockAnalytics';

interface AnalyticsChartsProps {
  volumeData: VolumeDataPoint[];
  providerData: ProviderComparisonData[];
  periodLabel: string;
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({
  volumeData,
  providerData,
  periodLabel,
}) => {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card padding="md">
          <CardHeader
            title="Orchestrated Payment Volume"
            subtitle={`Gross NGN-equivalent volume over ${periodLabel.toLowerCase()}`}
          />
          <div className="h-[250px] w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsPetrolGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0E535B" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0E535B" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3F5" />
                <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} axisLine={{ stroke: '#E6ECEF' }} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => formatCompactNaira(val)} />
                <Tooltip
                  formatter={(val: any) => [formatNaira(Number(val), false), 'Gross Volume']}
                  contentStyle={{ backgroundColor: '#fff', borderColor: '#E6ECEF', borderRadius: '10px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="volume" stroke="#0E535B" strokeWidth={2} fill="url(#analyticsPetrolGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="md">
          <CardHeader
            title="Approval Conversion Rate"
            subtitle="Server-verified success percentage across routed rails"
          />
          <div className="h-[250px] w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={volumeData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3F5" />
                <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} axisLine={{ stroke: '#E6ECEF' }} />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  domain={[90, 98]}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip
                  formatter={(val: any) => [`${Number(val).toFixed(2)}%`, 'Success Rate']}
                  contentStyle={{ backgroundColor: '#fff', borderColor: '#E6ECEF', borderRadius: '10px', fontSize: '12px' }}
                />
                <Line
                  type="monotone"
                  dataKey="successRate"
                  stroke="#109E6C"
                  strokeWidth={2.2}
                  dot={{ r: 3, fill: '#109E6C' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <TransactionStatusChart data={mockStatusDistribution} />

        <Card padding="md" className="flex flex-col justify-between">
          <div>
            <CardHeader
              title="PSP Volume & Fee Efficiency"
              subtitle="Settled volume routed across PSP A, B, C, and D"
            />
            <div className="h-[230px] w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={providerData}
                  margin={{ top: 10, right: 10, left: -5, bottom: 0 }}
                  barSize={36}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3F5" />
                  <XAxis dataKey="provider" stroke="#64748B" fontSize={11} tickLine={false} axisLine={{ stroke: '#E6ECEF' }} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => formatCompactNaira(val)} />
                  <Tooltip
                    formatter={(val: any) => [formatNaira(Number(val), false), 'Routed Volume']}
                    contentStyle={{ backgroundColor: '#fff', borderColor: '#E6ECEF', borderRadius: '10px', fontSize: '12px' }}
                  />
                  <Bar dataKey="volume" fill="#0E535B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 text-xs pt-3 border-t border-[#EEF3F5] mt-2">
            {providerData.map((p) => (
              <div key={p.provider} className="flex flex-col items-center text-center">
                <PspBadge code={p.pspCode} size="xs" withName customLabel={p.provider} />
                <span className="font-mono text-[#109E6C] font-semibold mt-1">
                  {p.successRate.toFixed(2)}%
                </span>
                <span className="text-[10px] text-[#64748B] font-mono">Fee: {p.feePct}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
