import React from 'react';
import {
  ArrowRight,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { PspBadge } from '../components/ui/PspBadge';
import { useOrchestrator } from '../context/OrchestratorContext';
import { useToast } from '../components/ui/Toast';
import { retrySteps } from '../data/orchestrationData';

export const OrchestrationPage: React.FC = () => {
  const {
    activeStrategy,
    setActiveStrategy,
  } = useOrchestrator();
  const { showToast } = useToast();

  const strategies = [
    {
      id: 'auto_highest_success' as const,
      name: 'Highest Conversion Rate',
      desc: 'Weights real-time 15m rolling approval rate + 3DS health above raw fee.',
      badge: 'Recommended',
    },
    {
      id: 'cost_optimized' as const,
      name: 'Cost-Aware Smart Routing',
      desc: 'Prefers lower-fee NIP & domestic rails when health exceeds 93.0% threshold.',
      badge: '1.0%–1.5%',
    },
    {
      id: 'lowest_latency' as const,
      name: 'Lowest Authorization Latency',
      desc: 'Dispatches to fastest responding switch (< 350ms median p50).',
      badge: 'Speed',
    },
  ];

  const crossBorderExample = [
    { step: '1. GBP Collection', ref: 'COL-GBP-901', actor: 'PSP C (UK Card Acquirer)', amount: '£100.00', status: 'SUCCEEDED' },
    { step: '2. GBP Clearing', ref: 'CLR-GBP-901', actor: 'PSP C UK Settlement', amount: '£98.20 net', status: 'SETTLED' },
    { step: '3. FX Quote Lock', ref: 'FX-Q-8821', actor: 'Licensed FX Partner', amount: '£1 = ₦2,045.00', status: 'LOCKED' },
    { step: '4. NGN Funding', ref: 'FND-NGN-901', actor: 'Enipay NGN Treasury', amount: '₦200,819.00', status: 'FUNDED' },
    { step: '5. NGN Merchant Payout', ref: 'PAY-NGN-901', actor: 'PSP B (NIP Payout Rail)', amount: '₦200,819.00', status: 'VERIFYING' },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Orchestration Architecture"
        subtitle="Collection, smart routing, safe failover, payout balance reservation, and cross-border FX pipelines"
      />

      {/* Strategy Selector */}
      <Card padding="md">
        <CardHeader
          title="Global Orchestration Policy"
          subtitle="Determines how eligible PSP adapters are ranked after rule matching"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {strategies.map((st) => {
            const active = activeStrategy === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setActiveStrategy(st.id);
                  showToast('Routing strategy updated', `Active policy set to ${st.name}`, 'success');
                }}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#E7F2F4] border-[#0E535B] ring-1 ring-[#0E535B]/20'
                    : 'bg-[#FAFCFD] border-[#E6ECEF] hover:border-[#C5D8DD]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold text-[#111927]">{st.name}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-[#0E535B] border border-[#CBE2E6]">
                    {st.badge}
                  </span>
                </div>
                <p className="text-xs text-[#52606D] leading-relaxed">{st.desc}</p>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Two-Column: Safe Retry/Failover Engine + Payout Balance Reservation Engine */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Safe Failover State Machine */}
        <Card padding="md">
          <CardHeader
            title="Retry & Safe Failover Sequence"
            subtitle="Distinguishes confirmed failures from unknown network timeouts"
          />
          <div className="space-y-3">
            {retrySteps.map((s) => (
              <div
                key={s.step}
                className="p-3 rounded-xl bg-[#FAFCFD] border border-[#EEF3F5] flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#0E535B] text-white font-bold flex items-center justify-center shrink-0">
                    {s.step}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#111927]">{s.title}</span>
                      <PspBadge code={s.psp} size="xs" />
                      <span className="text-[11px] text-[#64748B] font-mono">{s.waitLabel}</span>
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-0.5">{s.safetyCondition}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Payout Engine & Balance Reservation */}
        <Card padding="md" className="flex flex-col justify-between">
          <div>
            <CardHeader
              title="Payout Engine & Balance Reservation"
              subtitle="Reserves merchant funds asynchronously and verifies final bank state before release"
              badge={
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#067647]">
                  <ShieldCheck className="w-3 h-3" /> Active Guardrail
                </span>
              }
            />

            <div className="p-4 rounded-xl bg-[#F8FAFB] border border-[#E6ECEF] space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-lg bg-white border border-[#E6ECEF]">
                  <span className="text-[10px] text-[#64748B] block">Available NGN</span>
                  <span className="font-mono font-bold text-sm text-[#111927]">
                    ₦48,850,450
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-[#E6ECEF]">
                  <span className="text-[10px] text-[#64748B] block">Reserved Hold</span>
                  <span className="font-mono font-bold text-sm text-amber-600">
                    ₦70,000
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-[#E6ECEF]">
                  <span className="text-[10px] text-[#64748B] block">Disbursed NIP (24h)</span>
                  <span className="font-mono font-bold text-sm text-[#109E6C]">
                    ₦12,450,000
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-[#52606D] leading-relaxed bg-white p-3 rounded-lg border border-[#EEF3F5] space-y-1.5">
                <p>
                  <strong>1. Pre-flight Reserve:</strong> Funds are atomically moved from <code>Merchant payable</code> to <code>Merchant payout reserve</code> after KYC &amp; velocity checks.
                </p>
                <p>
                  <strong>2. Asynchronous Verification:</strong> Submitted to the active NIP payout rail; reserved balances are only released or reversed after provider finality is confirmed via webhook or <code>verifyPayout()</code>.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Multi-Currency & Cross-Border Pipeline (Section 8) */}
      <Card padding="md">
        <CardHeader
          title="Cross-Border Multi-Stage Orchestration (£100 GBP → NGN Payout)"
          subtitle="Each financial stage carries its own reference, currency, provider, and failure boundary"
          badge={
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E7F2F4] text-[#0E535B]">
              <Globe className="w-3 h-3" /> Stage-Isolated Liability
            </span>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          {crossBorderExample.map((item, idx) => (
            <div
              key={item.ref}
              className="relative p-3.5 rounded-xl bg-[#FAFCFD] border border-[#E6ECEF] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="font-bold text-[#0E535B]">{item.step}</span>
                  {idx < 4 && <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] hidden md:block" />}
                </div>
                <p className="text-[11px] text-[#52606D]">{item.actor}</p>
                <p className="text-[10px] font-mono text-[#8292A0] mt-0.5">{item.ref}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#EEF3F5] flex items-center justify-between">
                <span className="font-mono font-bold text-[#111927]">{item.amount}</span>
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                    item.status === 'VERIFYING'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-[#ECFDF5] text-[#067647]'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
