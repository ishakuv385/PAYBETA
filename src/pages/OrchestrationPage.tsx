import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Globe,
  Send,
  Layers,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PspBadge } from '../components/ui/PspBadge';
import { useOrchestrator } from '../context/OrchestratorContext';
import { useToast } from '../components/ui/Toast';
import { retrySteps } from '../data/orchestrationData';

export const OrchestrationPage: React.FC = () => {
  const {
    activeStrategy,
    setActiveStrategy,
    isFailoverActive,
    triggerFailoverSimulation,
    resetFailover,
  } = useOrchestrator();
  const { showToast } = useToast();

  // Simulated Payout Reservation State (Section 3C of PayBeta Spec)
  const [payoutStep, setPayoutStep] = useState<'idle' | 'reserved' | 'settled'>('idle');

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
    { step: '4. NGN Funding', ref: 'FND-NGN-901', actor: 'PayBeta NGN Treasury', amount: '₦200,819.00', status: 'FUNDED' },
    { step: '5. NGN Merchant Payout', ref: 'PAY-NGN-901', actor: 'PSP B (NIP Payout Rail)', amount: '₦200,819.00', status: 'VERIFYING' },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Orchestration Architecture"
        subtitle="Collection, smart routing, safe failover, payout balance reservation, and cross-border FX pipelines"
        actions={
          <Button
            variant={isFailoverActive ? 'secondary' : 'outline'}
            size="sm"
            icon={isFailoverActive ? <RefreshCw className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
            onClick={() => {
              if (isFailoverActive) {
                resetFailover();
                showToast('Primary Rail Restored', 'PSP A returned to active primary rotation.', 'info');
              } else {
                triggerFailoverSimulation();
                showToast('Simulated PSP A Outage', 'Confirmed 502 errors now failing over safely to PSP B.', 'warning');
              }
            }}
          >
            {isFailoverActive ? 'Restore PSP A Health' : 'Simulate PSP A Outage'}
          </Button>
        }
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

        {/* Payout Engine Simulator (Section 3C: Reserve ₦70,000 from ₦100,000 before transfer) */}
        <Card padding="md" className="flex flex-col justify-between">
          <div>
            <CardHeader
              title="Payout Engine & Balance Reservation"
              subtitle="Reserves merchant funds asynchronously and verifies final bank state before release"
            />

            <div className="p-4 rounded-xl bg-[#F8FAFB] border border-[#E6ECEF] space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-lg bg-white border border-[#E6ECEF]">
                  <span className="text-[10px] text-[#64748B] block">Available NGN</span>
                  <span className="font-mono font-bold text-sm text-[#111927]">
                    {payoutStep === 'idle' ? '₦100,000' : '₦30,000'}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-[#E6ECEF]">
                  <span className="text-[10px] text-[#64748B] block">Reserved Hold</span>
                  <span className="font-mono font-bold text-sm text-amber-600">
                    {payoutStep === 'reserved' ? '₦70,000' : '₦0'}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-[#E6ECEF]">
                  <span className="text-[10px] text-[#64748B] block">Disbursed NIP</span>
                  <span className="font-mono font-bold text-sm text-[#109E6C]">
                    {payoutStep === 'settled' ? '₦70,000' : '₦0'}
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-[#52606D] leading-relaxed bg-white p-3 rounded-lg border border-[#EEF3F5]">
                {payoutStep === 'idle' && (
                  <span>
                    <strong>Ready:</strong> Merchant requests ₦70,000 withdrawal to Nigerian bank account. Engine checks KYC limits first.
                  </span>
                )}
                {payoutStep === 'reserved' && (
                  <span>
                    <strong>Step 3–6 (Reserved & Tracking):</strong> ₦70,000 locked in <code>Merchant payout reserve</code>. Submitted to PSP B NIP transfer switch; awaiting asynchronous final confirmation (never assumes failed transfer returned automatically).
                  </span>
                )}
                {payoutStep === 'settled' && (
                  <span>
                    <strong>Step 7–8 (Confirmed):</strong> Provider verified NIP delivery! Reserved ₦70,000 finalized in double-entry ledger.
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 mt-4">
            {payoutStep === 'idle' && (
              <Button
                variant="primary"
                size="sm"
                icon={<Send className="w-3.5 h-3.5" />}
                onClick={() => {
                  setPayoutStep('reserved');
                  showToast('₦70,000 Balance Reserved', 'Transfer submitted to PSP B NIP Payout Rail.', 'info');
                }}
              >
                Simulate ₦70,000 Withdrawal
              </Button>
            )}
            {payoutStep === 'reserved' && (
              <Button
                variant="primary"
                size="sm"
                icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                onClick={() => {
                  setPayoutStep('settled');
                  showToast('Payout Verified & Finalized', 'NIP confirmation matched; reserved funds settled.', 'success');
                }}
              >
                Verify Provider Final State
              </Button>
            )}
            {payoutStep === 'settled' && (
              <Button variant="outline" size="sm" onClick={() => setPayoutStep('idle')}>
                Reset Payout Simulation
              </Button>
            )}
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
