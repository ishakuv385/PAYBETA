import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Card, CardHeader } from '../ui/Card';
import { formatNumber } from '../../lib/currency';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';

interface StatusItem {
  name: string;
  value: number;
  percentage: number;
  color: string;
}

interface TransactionStatusChartProps {
  data: StatusItem[];
}

export const TransactionStatusChart: React.FC<TransactionStatusChartProps> = ({ data }) => {
  const total = data.reduce((acc, curr) => acc + curr.value, 0);

  const icons: Record<string, React.ReactNode> = {
    Succeeded: <CheckCircle2 className="w-3.5 h-3.5 text-[#109E6C]" />,
    Successful: <CheckCircle2 className="w-3.5 h-3.5 text-[#109E6C]" />,
    Failed: <XCircle className="w-3.5 h-3.5 text-[#EF4444]" />,
    'Pending Hold': <Clock className="w-3.5 h-3.5 text-[#D97706]" />,
    Pending: <Clock className="w-3.5 h-3.5 text-[#D97706]" />,
  };

  return (
    <Card padding="md" className="flex flex-col justify-between h-full">
      <CardHeader
        title="Payment Lifecycle Split"
        subtitle="Verified outcomes across orchestrated rails"
      />

      <div className="relative flex items-center justify-center h-[175px] my-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              formatter={(value: any, name: any) => [
                `${formatNumber(Number(value))} (${((Number(value) / total) * 100).toFixed(2)}%)`,
                name,
              ]}
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E6ECEF',
                borderRadius: '10px',
                fontSize: '12px',
              }}
            />
            <Pie
              data={data}
              innerRadius={54}
              outerRadius={76}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-lg font-bold text-[#111927] font-mono tabular-nums">
            {formatNumber(total)}
          </span>
          <span className="text-[10px] text-[#64748B] font-medium">
            Total payments
          </span>
        </div>
      </div>

      <div className="space-y-2 pt-3 border-t border-[#EEF3F5] text-xs">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {icons[item.name] || <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />}
              <span className="font-medium text-[#111927]">{item.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[#64748B] font-mono tabular-nums">
                {formatNumber(item.value)}
              </span>
              <span className="font-semibold text-[#111927] font-mono tabular-nums w-12 text-right">
                {item.percentage.toFixed(2)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
