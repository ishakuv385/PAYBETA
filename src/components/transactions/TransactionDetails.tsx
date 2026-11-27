import React from 'react';
import {
  Copy,
  Check,
  Clock,
  Zap,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Globe,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/Badge';
import { PspBadge } from '../ui/PspBadge';
import { Button } from '../ui/Button';
import { Transaction } from '../../types';
import { formatCurrency, formatMinorUnits } from '../../lib/currency';
import { formatDateTime } from '../../lib/date';
import { copyToClipboard } from '../../lib/clipboard';
import { useToast } from '../ui/Toast';
import { useOrchestrator } from '../../context/OrchestratorContext';

interface TransactionDetailsProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
}

export const TransactionDetails: React.FC<TransactionDetailsProps> = ({
  transaction,
  isOpen,
  onClose,
}) => {
  const { showToast } = useToast();
  const { verifyPendingTransaction, captureAuthorizedTransaction } = useOrchestrator();
  const [copied, setCopied] = React.useState(false);

  if (!transaction) return null;

  const handleCopy = async () => {
    const success = await copyToClipboard(transaction.reference);
    if (success) {
      setCopied(true);
      showToast('Reference copied', transaction.reference, 'success');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSafeVerify = () => {
    verifyPendingTransaction(transaction.id);
    showToast(
      'Server-Side Verification Complete',
      `${transaction.reference} verified on ${transaction.provider} and posted to double-entry ledger.`,
      'success'
    );
  };

  const handleManualCapture = () => {
    captureAuthorizedTransaction(transaction.id);
    showToast(
      'Authorized Funds Captured',
      `${transaction.reference} transitioned from AUTHORIZED → CAPTURED & queued for settlement.`,
      'success'
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Payment Trace · ${transaction.reference}`}
      description="Separated authorization, capture, settlement, and idempotent routing record"
      maxWidth="xl"
    >
      <div className="space-y-5 text-xs">
        {/* Top Amount + 3 Distinct Financial Event States */}
        <div className="p-4 rounded-2xl bg-[#F8FAFB] border border-[#E6ECEF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] text-[#64748B] font-medium">Gross Amount</span>
            <p className="text-2xl font-bold text-[#111927] font-mono tabular-nums mt-0.5">
              {formatCurrency(transaction.amount, transaction.currency)}
            </p>
            <span className="text-[11px] font-mono text-[#64748B]">
              Minor units: {transaction.amountMinor.toLocaleString()} ({transaction.currency})
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 rounded-xl bg-white border border-[#E6ECEF]">
              <span className="block text-[10px] text-[#64748B] mb-1">1. Lifecycle</span>
              <StatusBadge status={transaction.lifecycleState} />
            </div>
            <div className="p-2 rounded-xl bg-white border border-[#E6ECEF]">
              <span className="block text-[10px] text-[#64748B] mb-1">2. Capture</span>
              <StatusBadge status={transaction.captureState} />
            </div>
            <div className="p-2 rounded-xl bg-white border border-[#E6ECEF]">
              <span className="block text-[10px] text-[#64748B] mb-1">3. Settlement</span>
              <StatusBadge status={transaction.settlementState} />
            </div>
          </div>
        </div>

        {/* Interactive Safety Action Banner for UNKNOWN_TIMEOUT or AUTHORIZED Hold */}
        {transaction.routingOutcome === 'UNKNOWN_TIMEOUT' &&
          transaction.lifecycleState === 'PENDING' && (
            <div className="p-4 rounded-xl bg-[#FFFAEB] border border-[#FEDF89] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-[#B54708] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#93370D]">
                    Safety Hold: Unknown Timeout Outcome (Retry Blocked)
                  </p>
                  <p className="text-[#B54708] mt-0.5 leading-relaxed">
                    {transaction.provider} timed out after charge dispatch. PayBeta blocked automatic retry to PSP B to prevent double-charging the customer.
                  </p>
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSafeVerify}
                icon={<ShieldCheck className="w-3.5 h-3.5" />}
              >
                Query verifyPayment()
              </Button>
            </div>
          )}

        {transaction.lifecycleState === 'AUTHORIZED' &&
          transaction.captureState === 'MANUAL_HOLD' && (
            <div className="p-4 rounded-xl bg-[#EFF8FF] border border-[#B2DDFF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-[#175CD3] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1849A9]">
                    Pre-Authorized Only — Funds Not Yet Captured or Settled
                  </p>
                  <p className="text-[#175CD3] mt-0.5 leading-relaxed">
                    Issuing bank approved hold, but merchant settlement awaits explicit capture instruction.
                  </p>
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={handleManualCapture}
                icon={<CheckCircle2 className="w-3.5 h-3.5" />}
              >
                Capture Funds Now
              </Button>
            </div>
          )}

        {/* Reference + Idempotency Key Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center justify-between p-3 rounded-xl border border-[#E6ECEF] bg-white">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-[#64748B]">Reference</p>
              <p className="font-mono font-semibold text-[#111927] truncate">
                {transaction.reference}
              </p>
            </div>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#0E535B] hover:bg-[#E7F2F4] rounded-lg cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="p-3 rounded-xl border border-[#E6ECEF] bg-white">
            <p className="text-[10px] uppercase tracking-wider text-[#64748B]">Idempotency Key</p>
            <p className="font-mono font-semibold text-[#0E535B] truncate">
              {transaction.idempotencyKey}
            </p>
          </div>
        </div>

        {/* Metadata + Minor-Unit Accounting Split */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-[#FAFCFD] border border-[#EEF3F5]">
            <span className="text-[#64748B] block mb-1">Routed PSP Adapter</span>
            <PspBadge
              code={transaction.pspCode}
              size="xs"
              withName
              customLabel={transaction.provider}
            />
            <p className="text-[#64748B] text-[11px] flex items-center gap-1 mt-1.5 font-mono">
              <Zap className="w-3 h-3 text-amber-500" />
              {transaction.processingDurationMs}ms · Attempt #{transaction.attemptCount}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#FAFCFD] border border-[#EEF3F5]">
            <span className="text-[#64748B] block mb-1">Customer & Channel</span>
            <p className="font-semibold text-[#111927] truncate">{transaction.customerName}</p>
            <p className="text-[#64748B] text-[11px] truncate">
              {transaction.channelDetails.fxRate ||
                transaction.channelDetails.bankName ||
                `${transaction.channelDetails.cardBrand || 'Card'} •••• ${transaction.channelDetails.last4 || '4192'}`}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#FAFCFD] border border-[#EEF3F5]">
            <span className="text-[#64748B] block mb-1">Ledger Accounting Split</span>
            <div className="flex justify-between font-mono text-[11px]">
              <span className="text-[#64748B]">Merchant Net:</span>
              <span className="font-semibold text-[#109E6C]">
                {formatMinorUnits(transaction.netPayableMinor, transaction.currency)}
              </span>
            </div>
            <div className="flex justify-between font-mono text-[11px] mt-0.5">
              <span className="text-[#64748B]">PayBeta Fee:</span>
              <span className="font-medium text-[#111927]">
                {formatMinorUnits(transaction.feeMinor, transaction.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Cross-Border Multi-Stage Tracker (Section 8 of Spec) */}
        {transaction.crossBorderStages && (
          <div className="p-4 rounded-xl bg-[#F4F9FA] border border-[#D5E6EA] space-y-2.5">
            <div className="flex items-center gap-2 font-semibold text-[#0E535B]">
              <Globe className="w-4 h-4" />
              <span>Multi-Currency & Cross-Border Financial Stages (Separate References)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {transaction.crossBorderStages.map((st) => (
                <div
                  key={st.reference}
                  className="p-2.5 rounded-lg bg-white border border-[#E2ECEF] flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-semibold text-[#111927]">{st.stage}</p>
                    <p className="text-[10px] font-mono text-[#64748B]">
                      {st.reference} · {st.provider}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-semibold text-[#0E535B] block">
                      {st.amountFormatted}
                    </span>
                    <span
                      className={`text-[10px] font-semibold ${
                        st.status === 'COMPLETED' ? 'text-[#109E6C]' : 'text-amber-600'
                      }`}
                    >
                      {st.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Failure Explanation */}
        {transaction.lifecycleState === 'FAILED' && (
          <div className="p-3.5 rounded-xl bg-[#FEF3F2] border border-[#FECDCA] flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#D92D20] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#912018]">Confirmed Failure Reason</p>
              <p className="text-[#B42318] mt-0.5">
                {transaction.failureReason}
              </p>
            </div>
          </div>
        )}

        {/* Event Sequence Timeline */}
        <div>
          <h4 className="text-xs font-semibold text-[#111927] mb-3 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#0E535B]" />
            <span>Immutable Lifecycle Event Sequence</span>
          </h4>
          <div className="border-l-2 border-[#DCE6EA] ml-2 space-y-3.5">
            {transaction.events.map((evt, idx) => (
              <div key={idx} className="relative pl-4">
                <span className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-[#0E535B]" />
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[#111927]">{evt.title}</p>
                  <span className="text-[10px] text-[#64748B] font-mono">
                    {formatDateTime(evt.timestamp)}
                  </span>
                </div>
                <p className="text-[#52606D] mt-0.5 text-[11px] leading-relaxed">
                  {evt.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
};
