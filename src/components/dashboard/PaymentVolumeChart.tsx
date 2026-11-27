import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Card, CardHeader } from '../ui/Card';
import { VolumeDataPoint } from '../../types';
import { formatNaira, formatCompactNaira, formatNumber } from '../../lib/currency';

interface PaymentVolumeChartProps {
  data: VolumeDataPoint[];
  periodLabel: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as VolumeDataPoint;
    return (
      <div className="bg-white p-3 rounded-xl border border-[#E2E8EC] shadow-lg text-xs space-y-1.5 z-30">
        <p className="font-semibold text-[#111927] border-b border-[#EEF3F5] pb-1">
          {label}
        </p>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#64748B]">Gross Authorized:</span>
          <span className="font-mono font-bold text-[#111927] tabular-nums">
            {formatNaira(data.volume, false)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#64748B]">Settled Volume:</span>
          <span className="font-mono text-[#109E6C] font-semibold tabular-nums">
            {formatNaira(data.successfulVolume, false)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 pt-1 border-t border-[#EEF3F5]">
          <span className="text-[#64748B]">Payments:</span>
          <span className="font-mono text-[#111927] tabular-nums font-medium">
            {formatNumber(data.count)} ({data.successRate.toFixed(1)}%)
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export const PaymentVolumeChart: React.FC<PaymentVolumeChartProps> = ({
  data,
  periodLabel,
}) => {
  return (
    <Card padding="md" className="w-full h-full">
      <CardHeader
        title="Orchestrated Volume & Settlement"
        subtitle={`Gross authorized vs settled NGN volume (${periodLabel.toLowerCase()})`}
        action={
          <div className="flex items-center gap-4 text-xs text-[#64748B]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0E535B]" />
              <span>Gross Volume</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#109E6C]" />
              <span>Settled</span>
            </div>
          </div>
        }
      />

      <div className="h-[260px] w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="petrolAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0E535B" stopOpacity={0.16} />
                <stop offset="95%" stopColor="#0E535B" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="emeraldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#109E6C" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#109E6C" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF3F5" />
            <XAxis
              dataKey="label"
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#E6ECEF' }}
              dy={6}
            />
            <YAxis
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(val) => formatCompactNaira(val)}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="volume"
              stroke="#0E535B"
              strokeWidth={2}
              fill="url(#petrolAreaGrad)"
            />
            <Area
              type="monotone"
              dataKey="successfulVolume"
              stroke="#109E6C"
              strokeWidth={1.8}
              fill="url(#emeraldAreaGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
