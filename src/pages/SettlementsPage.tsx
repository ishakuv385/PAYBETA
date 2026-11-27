import React, { useState } from 'react';
import {
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Scale,
  Coins,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { useOrchestrator } from '../context/OrchestratorContext';
import { formatMinorUnits } from '../lib/currency';
import { formatDateTime } from '../lib/date';

export const SettlementsPage: React.FC = () => {
  const { ledgerEntries, providers } = useOrchestrator();
  const [unitView, setUnitView] = useState<'formatted' | 'minor'>('formatted');

  const renderVal = (minor: number, currency: 'NGN' | 'GBP' | 'USD') => {
    if (minor === 0) return '—';
    if (unitView === 'minor') {
      const unitLabel = currency === 'NGN' ? 'kobo' : currency === 'GBP' ? 'pence' : 'cents';
      return `${minor.toLocaleString()} ${unitLabel}`;
    }
    return formatMinorUnits(minor, currency);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settlements & Double-Entry Ledger"
        subtitle="Immutable accounting source of truth — every financial movement recorded in integer minor units"
        actions={
          <div className="inline-flex items-center p-1 bg-white border border-[#E2E8EC] rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setUnitView('formatted')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                unitView === 'formatted'
                  ? 'bg-[#E7F2F4] text-[#0E535B] font-semibold'
                  : 'text-[#64748B] hover:text-[#111927]'
              }`}
            >
              Major Currency (₦)
            </button>
            <button
              type="button"
              onClick={() => setUnitView('minor')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                unitView === 'minor'
                  ? 'bg-[#E7F2F4] text-[#0E535B] font-semibold'
                  : 'text-[#64748B] hover:text-[#111927]'
              }`}
            >
              Minor Units (Kobo)
            </button>
          </div>
        }
      />

      {/* Ledger Invariants Strip (Section 5 of Spec) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <Card padding="sm" className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#E7F2F4] text-[#0E535B] flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-[#111927]">Balanced Postings</p>
            <p className="text-[#64748B] mt-0.5">Total Debits strictly equal Total Credits on every atomic journal.</p>
          </div>
        </Card>

        <Card padding="sm" className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#109E6C] flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-[#111927]">Append-Only History</p>
            <p className="text-[#64748B] mt-0.5">Never delete or edit balances; refunds post reversing entries.</p>
          </div>
        </Card>

        <Card padding="sm" className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <Coins className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-[#111927]">Integer Minor Units</p>
            <p className="text-[#64748B] mt-0.5">Stored in kobo/pence/cents — zero floating-point rounding drift.</p>
          </div>
        </Card>

        <Card padding="sm" className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-[#111927]">Daily Reconciliation</p>
            <p className="text-[#64748B] mt-0.5">100% matched against PSP A–D external clearing statements.</p>
          </div>
        </Card>
      </div>

      {/* Double-Entry Journals List */}
      <div className="space-y-4">
        {ledgerEntries.map((jnl) => {
          const totalDebit = jnl.lines.reduce((s, l) => s + l.debitMinor, 0);
          const totalCredit = jnl.lines.reduce((s, l) => s + l.creditMinor, 0);

          return (
            <Card key={jnl.id} padding="none" className="overflow-hidden">
              <div className="px-5 py-3.5 bg-[#FAFCFD] border-b border-[#EEF3F5] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-mono font-bold text-[#0E535B]">{jnl.journalRef}</span>
                  <span className="text-[#CBD5E1]">•</span>
                  <span className="font-mono text-[#334155]">Ref: {jnl.transactionRef}</span>
                  <span className="px-2 py-0.5 rounded bg-[#E7F2F4] text-[#0E535B] font-mono text-[10px] font-semibold">
                    {jnl.type}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[#64748B]">
                  <span className="font-mono">{formatDateTime(jnl.timestamp)}</span>
                  {jnl.reconciled && (
                    <span className="inline-flex items-center gap-1 text-[#109E6C] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Reconciled
                    </span>
                  )}
                </div>
              </div>

              <div className="px-5 py-2.5 text-xs text-[#52606D] border-b border-[#F1F5F7]">
                {jnl.description}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-[#64748B] border-b border-[#EEF3F5]">
                      <th className="py-2.5 px-5 font-medium">Ledger Account</th>
                      <th className="py-2.5 px-4 font-medium text-right">Debit</th>
                      <th className="py-2.5 px-5 font-medium text-right">Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F8FA] text-[#111927]">
                    {jnl.lines.map((line, i) => (
                      <tr key={i}>
                        <td className="py-2.5 px-5 font-medium">{line.account}</td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#111927]">
                          {renderVal(line.debitMinor, jnl.currency)}
                        </td>
                        <td className="py-2.5 px-5 text-right font-mono tabular-nums text-[#109E6C] font-medium">
                          {renderVal(line.creditMinor, jnl.currency)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-[#F8FAFB] font-bold">
                      <td className="py-2.5 px-5 text-[#0E535B]">Balanced Total</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#111927]">
                        {renderVal(totalDebit, jnl.currency)}
                      </td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums text-[#0E535B]">
                        {renderVal(totalCredit, jnl.currency)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Provider Settlement Reconciliation Status */}
      <Card padding="md">
        <CardHeader
          title="Provider Clearing & Reconciliation Matrix"
          subtitle="Automated daily matching between PayBeta internal journals and PSP settlement batches"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {providers.map((p) => (
            <div
              key={p.id}
              className="p-3.5 rounded-xl bg-[#FAFCFD] border border-[#EEF3F5] space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#111927]">{p.name}</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#109E6C]">
                  <ShieldCheck className="w-3 h-3" /> Matched
                </span>
              </div>
              <p className="text-[11px] text-[#64748B]">{p.settlementSchedule}</p>
              <p className="text-[11px] font-mono text-[#0E535B] font-semibold">
                0 unmatched exceptions
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
