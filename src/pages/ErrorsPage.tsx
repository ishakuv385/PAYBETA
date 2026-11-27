import React from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  CopyCheck,
  Webhook,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PspBadge } from '../components/ui/PspBadge';
import { useOrchestrator } from '../context/OrchestratorContext';
import { useToast } from '../components/ui/Toast';
import { formatCurrency } from '../lib/currency';
import { formatDateTime } from '../lib/date';

export const ErrorsPage: React.FC = () => {
  const {
    transactions,
    webhookEvents,
    verifyPendingTransaction,
    addSimulatedTransaction,
  } = useOrchestrator();
  const { showToast } = useToast();

  const stuckPending = transactions.filter(
    (t) => t.routingOutcome === 'UNKNOWN_TIMEOUT' && t.lifecycleState === 'PENDING'
  );
  const confirmedDeclines = transactions.filter((t) => t.lifecycleState === 'FAILED');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Errors, Timeout Holds & Webhooks"
        subtitle="Safe recovery for unknown outcomes, duplicate webhook deduplication, and idempotent verification"
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={<Clock className="w-3.5 h-3.5" />}
            onClick={() => {
              const tx = addSimulatedTransaction({
                amount: 100000,
                routingOutcome: 'UNKNOWN_TIMEOUT',
                provider: 'PSP A',
                pspCode: 'A',
              });
              showToast(
                'Simulated Network Timeout',
                `${tx.reference} placed in PENDING safety hold — blind retry prevented.`,
                'warning'
              );
            }}
          >
            Trigger Timeout Scenario
          </Button>
        }
      />

      {/* 1. Unknown Outcome / Stuck Pending Verification Queue (Scenario 1 of Spec) */}
      <Card padding="md" className="border-amber-200/90">
        <CardHeader
          title="Unknown Outcome Queue (Timeout Safety Holds)"
          subtitle="Payments where upstream timed out after charge dispatch — blind failover is blocked until verifyPayment() completes"
          badge={
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFFAEB] text-[#B54708] border border-[#FEDF89]">
              {stuckPending.length} Held
            </span>
          }
        />

        {stuckPending.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#ECFDF5] border border-[#ABEFC6] flex items-center gap-3 text-xs text-[#067647]">
            <CheckCircle2 className="w-5 h-5 text-[#109E6C] shrink-0" />
            <div>
              <p className="font-semibold">All unknown-outcome timeouts verified cleanly</p>
              <p className="text-[#067647]/80 mt-0.5">
                Zero transactions stuck in ambiguous state; zero duplicate charges issued.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {stuckPending.map((txn) => (
              <div
                key={txn.id}
                className="p-4 rounded-xl bg-[#FFFAEB]/70 border border-[#FEDF89] flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <PspBadge code={txn.pspCode} size="xs" withName customLabel={txn.provider} />
                    <span className="font-mono font-bold text-[#111927]">{txn.reference}</span>
                    <span className="font-mono text-[11px] text-[#B54708]">
                      Idempotency: {txn.idempotencyKey}
                    </span>
                    <span className="font-mono font-bold text-[#111927]">
                      {formatCurrency(txn.amount, txn.currency)}
                    </span>
                  </div>
                  <p className="text-[#93370D] leading-relaxed">
                    {txn.failureReason}
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  icon={<ShieldCheck className="w-3.5 h-3.5" />}
                  onClick={() => {
                    verifyPendingTransaction(txn.id);
                    showToast(
                      'Verified & Settled Safely',
                      `${txn.reference} confirmed succeeded on ${txn.provider}; ledger credited once.`,
                      'success'
                    );
                  }}
                >
                  Run verifyPayment()
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 2. Durable Webhook Inbox & Idempotency Protection (Scenario 2 of Spec) */}
      <Card padding="none" className="overflow-hidden">
        <div className="p-5 border-b border-[#EEF3F5]">
          <CardHeader
            title="Durable Webhook Inbox & Idempotency Guard"
            subtitle="Signature-verified provider callbacks with database-enforced duplicate delivery protection"
            className="mb-0"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#FAFCFD] text-[#64748B] border-b border-[#EEF3F5] font-medium">
                <th className="py-3 px-5">Event / PSP</th>
                <th className="py-3 px-4">Idempotency Key</th>
                <th className="py-3 px-4">Deliveries</th>
                <th className="py-3 px-4">Handling Outcome</th>
                <th className="py-3 px-5">Audit Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F7] text-[#111927]">
              {webhookEvents.map((wh) => (
                <tr key={wh.id} className="hover:bg-[#F9FBFC]">
                  <td className="py-3.5 px-5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <PspBadge code={wh.pspCode} size="xs" />
                      <div>
                        <span className="font-mono font-semibold text-[#111927] block">
                          {wh.eventType}
                        </span>
                        <span className="text-[10px] text-[#64748B] font-mono">
                          {formatDateTime(wh.receivedAt)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#0E535B] font-medium whitespace-nowrap">
                    {wh.idempotencyKey}
                  </td>
                  <td className="py-3.5 px-4 font-mono whitespace-nowrap">
                    {wh.deliveryCount}x {wh.signatureValid && '· HMAC Valid'}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {wh.handlingStatus === 'PROCESSED_ONCE' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#067647] border border-[#ABEFC6]">
                        <Webhook className="w-3 h-3" /> Processed Once
                      </span>
                    )}
                    {wh.handlingStatus === 'DUPLICATE_IGNORED' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E7F2F4] text-[#0E535B] border border-[#CBE2E6]">
                        <CopyCheck className="w-3 h-3" /> Duplicate Ignored
                      </span>
                    )}
                    {wh.handlingStatus === 'PENDING_VERIFICATION' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFFAEB] text-[#B54708] border border-[#FEDF89]">
                        <AlertTriangle className="w-3 h-3" /> Polling Verify
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-5 text-[#52606D] max-w-md">{wh.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 3. Confirmed Non-Retriable Issuer Declines */}
      <Card padding="md">
        <CardHeader
          title="Confirmed Issuer Declines (Non-Retriable)"
          subtitle="Customer-side declines (e.g. Insufficient Funds / Expired Card) where automatic retry is skipped"
        />
        <div className="space-y-2 text-xs">
          {confirmedDeclines.map((d) => (
            <div
              key={d.id}
              className="p-3 rounded-xl bg-[#FAFCFD] border border-[#EEF3F5] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5">
                <PspBadge code={d.pspCode} size="xs" />
                <span className="font-mono font-semibold text-[#111927]">{d.reference}</span>
                <span className="text-[#64748B]">· {d.customerName}</span>
              </div>
              <span className="text-[#B42318] font-medium">{d.failureReason}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
