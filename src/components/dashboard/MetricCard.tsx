import React, { useId } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { Card } from '../ui/Card';

interface MetricCardProps {
  title: string;
  value: string;
  indicator: string;
  trend?: 'up' | 'down' | 'neutral';
  /** When true, a downward arrow is styled in positive emerald (e.g., latency reduction ↓ 15.3%) */
  downIsPositive?: boolean;
  subtext?: string;
  icon?: React.ReactNode;
  sparkline?: number[];
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  indicator,
  trend = 'up',
  downIsPositive = false,
  subtext,
  icon,
  sparkline,
}) => {
  const gradId = useId().replace(/:/g, '');

  const isPositiveTone =
    trend === 'up' || (trend === 'down' && downIsPositive);

  // Build SVG path from sparkline numbers
  const renderSparkline = () => {
    if (!sparkline || sparkline.length < 2) return null;
    const width = 200;
    const height = 34;
    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const span = max - min || 1;

    const pts = sparkline.map((v, i) => {
      const x = (i / (sparkline.length - 1)) * width;
      const y = height - 4 - ((v - min) / span) * (height - 10);
      return { x, y };
    });

    // Smooth cubic bezier curve
    let linePath = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = ((p0.x + p1.x) / 2).toFixed(1);
      linePath += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }

    const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

    return (
      <div className="mt-3 -mx-1 h-8 w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`spark_${gradId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0E535B" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0E535B" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#spark_${gradId})`} />
          <path
            d={linePath}
            fill="none"
            stroke="#0E535B"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  };

  return (
    <Card padding="sm" className="flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-[#52606D] leading-snug">
          {title}
        </span>
        {icon && (
          <div className="w-8 h-8 rounded-full bg-[#E7F2F4] text-[#0E535B] flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-2 flex-wrap">
        <span className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#111927] tabular-nums">
          {value}
        </span>

        <span
          className={`inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums ${
            trend === 'neutral'
              ? 'text-[#64748B]'
              : isPositiveTone
              ? 'text-[#109E6C]'
              : 'text-[#E11D48]'
          }`}
        >
          {trend === 'up' && <ArrowUp className="w-3 h-3 stroke-[2.5]" />}
          {trend === 'down' && <ArrowDown className="w-3 h-3 stroke-[2.5]" />}
          <span>{indicator}</span>
        </span>
      </div>

      {subtext && !sparkline && (
        <p className="text-[11px] text-[#64748B] mt-1.5 truncate">{subtext}</p>
      )}

      {renderSparkline()}
    </Card>
  );
};
