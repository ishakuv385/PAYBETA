import React, { useState } from 'react';
import {
  ShoppingCart,
  Share2,
  CheckCircle2,
  XCircle,
  GitBranch,
  ListFilter,
  ShieldAlert,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { PspBadge } from '../ui/PspBadge';
import { ProviderStat, PspCode } from '../../types';
import { formatNumber, formatCompactNaira } from '../../lib/currency';

interface PaymentFlowDiagramProps {
  providers: ProviderStat[];
  totalPayments: number;
  overallSuccessRate: number;
  isFailoverActive: boolean;
  pendingHoldCount: number;
}

export const PaymentFlowDiagram: React.FC<PaymentFlowDiagramProps> = ({
  providers,
  totalPayments,
  overallSuccessRate,
  isFailoverActive,
  pendingHoldCount,
}) => {
  const [viewMode, setViewMode] = useState<'flow' | 'matrix'>('flow');
  const [hoveredPsp, setHoveredPsp] = useState<PspCode | null>(null);

  const successfulCount = Math.round(totalPayments * (overallSuccessRate / 100));
  const failedRate = +(100 - overallSuccessRate).toFixed(2);
  const failedCount = totalPayments - successfulCount;

  // Vertical Y centers for the 4 PSP rows in a 680x300 coordinate space
  const rowYs = [46, 116, 186, 256];

  return (
    <Card padding="md" className="h-full flex flex-col justify-between">
      {/* Header + View Switcher */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-[15px] font-semibold text-[#111927] tracking-tight">
            Payment Flow Overview
          </h3>
        </div>

        <div className="inline-flex items-center p-0.5 bg-[#F2F6F8] border border-[#E3EBEE] rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode('flow')}
            title="Visual Flow Topology"
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              viewMode === 'flow'
                ? 'bg-white text-[#0E535B] shadow-2xs'
                : 'text-[#64748B] hover:text-[#111927]'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('matrix')}
            title="Rail Allocation Breakdown"
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              viewMode === 'matrix'
                ? 'bg-white text-[#0E535B] shadow-2xs'
                : 'text-[#64748B] hover:text-[#111927]'
            }`}
          >
            <ListFilter className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {viewMode === 'flow' ? (
        <div className="w-full overflow-x-auto py-1">
          {/* Fixed aspect SVG + crispforeignObject / vector hybrid for razor-sharp rendering */}
          <div className="min-w-[620px]">
            <svg
              viewBox="0 0 700 304"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Payment orchestration routing flow from Payment Request through Routing Engine to PSPs A, B, C, D and Successful/Failed outcomes"
            >
              <defs>
                <marker
                  id="arrowTeal"
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#166973" />
                </marker>
                <marker
                  id="arrowEmerald"
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#109E6C" />
                </marker>
                <marker
                  id="arrowRed"
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#EF4444" />
                </marker>
                <filter id="cardDropShadow" x="-8%" y="-8%" width="116%" height="120%">
                  <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0F172A" floodOpacity="0.045" />
                </filter>
              </defs>

              {/* 1. Connector: Payment Request -> Routing Engine */}
              <line
                x1="126"
                y1="151"
                x2="162"
                y2="151"
                stroke="#166973"
                strokeWidth="1.6"
                markerEnd="url(#arrowTeal)"
              />

              {/* 2. Connectors: Routing Engine (right tip x=254, y=151) -> 4 PSP Cards (left x=292) */}
              {rowYs.map((ry, idx) => {
                const psp = providers[idx];
                const isDegraded = psp?.simulatedHealth === 'degraded';
                const isDimmed = hoveredPsp !== null && hoveredPsp !== psp?.code;
                return (
                  <path
                    key={`in_${idx}`}
                    d={`M 254 151 L 272 151 L 272 ${ry} L 290 ${ry}`}
                    fill="none"
                    stroke={isDegraded ? '#F59E0B' : '#166973'}
                    strokeWidth={hoveredPsp === psp?.code ? '2.2' : '1.5'}
                    strokeDasharray={isDegraded ? '4 3' : undefined}
                    opacity={isDimmed ? 0.3 : 1}
                    markerEnd="url(#arrowTeal)"
                  />
                );
              })}

              {/* 3. Connectors: PSP Cards (right x=410) -> Rate Pill -> Success (y=108) & Failed (y=204) */}
              {rowYs.map((ry, idx) => {
                const psp = providers[idx];
                const isDimmed = hoveredPsp !== null && hoveredPsp !== psp?.code;
                return (
                  <g key={`out_${idx}`} opacity={isDimmed ? 0.25 : 1}>
                    {/* PSP right edge to Rate Pill */}
                    <line
                      x1="410"
                      y1={ry}
                      x2="436"
                      y2={ry}
                      stroke="#94A3B8"
                      strokeWidth="1.3"
                    />
                    {/* Success Path from Rate Pill (x=496) -> Successful Card (x=568, y=106) */}
                    <path
                      d={`M 496 ${ry} L 534 ${ry} L 534 106 L 566 106`}
                      fill="none"
                      stroke="#8FA8B2"
                      strokeWidth="1.35"
                      markerEnd="url(#arrowEmerald)"
                    />
                    {/* Failure / Fallback Dashed Path -> Failed Card (x=568, y=204) */}
                    <path
                      d={`M 496 ${ry} L 520 ${ry} L 520 204 L 566 204`}
                      fill="none"
                      stroke="#F87171"
                      strokeWidth="1.25"
                      strokeDasharray="3 3"
                      markerEnd="url(#arrowRed)"
                    />
                  </g>
                );
              })}

              {/* LEFT NODE: Payment Request Card */}
              <g filter="url(#cardDropShadow)">
                <rect
                  x="8"
                  y="78"
                  width="118"
                  height="146"
                  rx="14"
                  fill="#FFFFFF"
                  stroke="#E5ECEF"
                  strokeWidth="1.2"
                />
                <circle cx="67" cy="112" r="18" fill="#0E535B" />
              </g>
              {/* Cart icon inside circle */}
              <g transform="translate(58, 103)" stroke="#FFFFFF" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="7" cy="15" r="1.3" fill="#FFFFFF" />
                <circle cx="14" cy="15" r="1.3" fill="#FFFFFF" />
                <path d="M1.5 2.5h2.5l2.1 9.2a1.5 1.5 0 0 0 1.5 1.2h6.8a1.5 1.5 0 0 0 1.4-1.1L17 5.5H4.8" />
              </g>
              <text x="67" y="148" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="500">
                Payment
              </text>
              <text x="67" y="162" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="500">
                Request
              </text>
              <text x="67" y="186" textAnchor="middle" fill="#111927" fontSize="14.5" fontWeight="700">
                100%
              </text>
              <text x="67" y="204" textAnchor="middle" fill="#64748B" fontSize="10.5" fontWeight="500">
                {formatNumber(totalPayments)}
              </text>

              {/* DIAMOND NODE: Routing Engine (center 210, 151) */}
              <g filter="url(#cardDropShadow)">
                <rect
                  x="176"
                  y="117"
                  width="68"
                  height="68"
                  rx="11"
                  transform="rotate(45 210 151)"
                  fill="#FFFFFF"
                  stroke="#DCE6EA"
                  strokeWidth="1.3"
                />
              </g>
              {/* Share / Node icon inside diamond */}
              <g transform="translate(201, 128)" stroke="#0E535B" strokeWidth="1.6" fill="none">
                <circle cx="9" cy="4.5" r="2.2" />
                <circle cx="4" cy="13.5" r="2.2" />
                <circle cx="14" cy="13.5" r="2.2" />
                <path d="M7.8 6.5L5.2 11.5M10.2 6.5L12.8 11.5" />
              </g>
              <text x="210" y="159" textAnchor="middle" fill="#1E293B" fontSize="9.8" fontWeight="600">
                Routing
              </text>
              <text x="210" y="171" textAnchor="middle" fill="#1E293B" fontSize="9.8" fontWeight="600">
                Engine
              </text>

              {/* 4 PSP CARDS + SUCCESS RATE PILLS */}
              {providers.slice(0, 4).map((psp, idx) => {
                const ry = rowYs[idx];
                const isHovered = hoveredPsp === psp.code;
                const isDegraded = psp.simulatedHealth === 'degraded';

                return (
                  <g
                    key={psp.id}
                    onMouseEnter={() => setHoveredPsp(psp.code)}
                    onMouseLeave={() => setHoveredPsp(null)}
                    className="cursor-pointer"
                  >
                    {/* PSP Card */}
                    <g filter="url(#cardDropShadow)">
                      <rect
                        x="292"
                        y={ry - 22}
                        width="118"
                        height="44"
                        rx="10"
                        fill="#FFFFFF"
                        stroke={isHovered ? '#0E535B' : isDegraded ? '#F59E0B' : '#E5ECEF'}
                        strokeWidth={isHovered ? '1.6' : '1.2'}
                      />
                    </g>
                    {/* Colored Square Badge */}
                    <rect
                      x="304"
                      y={ry - 12}
                      width="24"
                      height="24"
                      rx="6"
                      fill={psp.badgeColor}
                    />
                    <text
                      x="316"
                      y={ry + 4}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      {psp.code}
                    </text>
                    <text
                      x="338"
                      y={ry + 4}
                      fill="#111927"
                      fontSize="12.5"
                      fontWeight="600"
                    >
                      {psp.name}
                    </text>

                    {/* Rate Pill */}
                    <rect
                      x="436"
                      y={ry - 12}
                      width="60"
                      height="24"
                      rx="7"
                      fill={isDegraded ? '#FEF3C7' : '#EAF7F0'}
                      stroke={isDegraded ? '#FDE68A' : '#CBEBD9'}
                      strokeWidth="1"
                    />
                    <text
                      x="466"
                      y={ry + 4}
                      textAnchor="middle"
                      fill={isDegraded ? '#B45309' : '#0D8A5E'}
                      fontSize="11"
                      fontWeight="600"
                    >
                      {psp.successRate.toFixed(2)}%
                    </text>
                  </g>
                );
              })}

              {/* RIGHT TOP: Successful Card */}
              <g filter="url(#cardDropShadow)">
                <rect
                  x="568"
                  y="68"
                  width="124"
                  height="76"
                  rx="12"
                  fill="#FFFFFF"
                  stroke="#E5ECEF"
                  strokeWidth="1.2"
                />
              </g>
              <circle cx="590" cy="106" r="11" fill="#109E6C" />
              <path
                d="M585.5 106.2L588.6 109.3L594.8 103"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text x="609" y="92" fill="#475569" fontSize="10.5" fontWeight="500">
                Successful
              </text>
              <text x="609" y="110" fill="#111927" fontSize="14.5" fontWeight="700">
                {overallSuccessRate.toFixed(2)}%
              </text>
              <text x="609" y="126" fill="#64748B" fontSize="10.5" fontWeight="500">
                {formatNumber(successfulCount)}
              </text>

              {/* RIGHT BOTTOM: Failed Card */}
              <g filter="url(#cardDropShadow)">
                <rect
                  x="568"
                  y="166"
                  width="124"
                  height="76"
                  rx="12"
                  fill="#FFFFFF"
                  stroke="#E5ECEF"
                  strokeWidth="1.2"
                />
              </g>
              <circle cx="590" cy="204" r="11" fill="#EF4444" />
              <path
                d="M586.5 200.5L593.5 207.5M593.5 200.5L586.5 207.5"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <text x="609" y="190" fill="#475569" fontSize="10.5" fontWeight="500">
                Failed
              </text>
              <text x="609" y="208" fill="#111927" fontSize="14.5" fontWeight="700">
                {failedRate.toFixed(2)}%
              </text>
              <text x="609" y="224" fill="#64748B" fontSize="10.5" fontWeight="500">
                {formatNumber(failedCount)}
              </text>
            </svg>
          </div>
        </div>
      ) : (
        /* Matrix Breakdown View (when user toggles the top-right list button) */
        <div className="py-2 space-y-2.5">
          {providers.map((p) => {
            const sharePct = ((p.transactionCount / 115807) * 100).toFixed(1);
            return (
              <div
                key={p.id}
                className="p-3 rounded-xl border border-[#EEF3F5] bg-[#FAFCFD] flex items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PspBadge code={p.code} size="md" />
                  <div className="min-w-0">
                    <p className="font-semibold text-[#111927]">{p.name} · {p.adapterName}</p>
                    <p className="text-[11px] text-[#64748B] truncate">{p.tagline}</p>
                  </div>
                </div>
                <div className="flex items-center gap-5 shrink-0 font-mono">
                  <div className="text-right">
                    <span className="text-[10px] text-[#64748B] block font-sans">Traffic Share</span>
                    <span className="font-semibold text-[#111927]">{sharePct}%</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#64748B] block font-sans">NGN Volume</span>
                    <span className="font-semibold text-[#0E535B]">{formatCompactNaira(p.volume)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#64748B] block font-sans">Fee</span>
                    <span className="font-semibold text-[#475569]">{p.processingFeePct.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Legend Bar at Bottom (Reference Image Match + PayBeta Safety Telemetry) */}
      <div className="pt-3 mt-1 border-t border-[#F0F4F6] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-5 h-0.5 bg-[#0E535B] rounded-full inline-block" />
            <span>Success Path</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 border-t-2 border-dashed border-[#EF4444] inline-block" />
            <span>Failure / Fallback Path</span>
          </div>
        </div>

        {(pendingHoldCount > 0 || isFailoverActive) && (
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#0E535B] bg-[#E7F2F4] px-2.5 py-1 rounded-full">
            <ShieldAlert className="w-3 h-3 text-[#0E535B]" />
            <span>
              {isFailoverActive
                ? 'PSP A degraded · Safe failover routing active'
                : `${pendingHoldCount} timeout held in PENDING (0 blind retries)`}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
};
