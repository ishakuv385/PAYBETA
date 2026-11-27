export type PspCode = 'A' | 'B' | 'C' | 'D';

export type PaymentProvider = 'PSP A' | 'PSP B' | 'PSP C' | 'PSP D';

/**
 * Full PayBeta Transaction Lifecycle State Machine (Section 7 of Spec)
 */
export type LifecycleState =
  | 'CREATED'
  | 'PENDING'
  | 'PROCESSING'
  | 'AUTHORIZED'
  | 'SUCCEEDED'
  | 'FAILED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'REVERSED';

/**
 * Legacy compatibility status + operational shorthand
 */
export type TransactionStatus = 'successful' | 'failed' | 'pending';

export type CaptureState = 'NOT_CAPTURED' | 'CAPTURED' | 'MANUAL_HOLD' | 'N/A';

export type SettlementState = 'UNSETTLED' | 'CLEARING' | 'SETTLED' | 'REVERSED';

export type RoutingOutcomeType = 'CONFIRMED_SUCCESS' | 'CONFIRMED_FAILURE' | 'UNKNOWN_TIMEOUT';

export type PaymentMethod = 'card' | 'bank_transfer' | 'ussd' | 'cross_border_fx';

export type SupportedCurrency = 'NGN' | 'GBP' | 'USD';

export interface CrossBorderStage {
  stage: string;
  reference: string;
  provider: string;
  amountFormatted: string;
  status: 'COMPLETED' | 'PENDING' | 'WAITING';
}

export interface Transaction {
  id: string;
  reference: string;
  idempotencyKey: string;
  amount: number; // Major units for display compatibility
  amountMinor: number; // Integer minor units (kobo / pence / cents) per Ledger Rule #4
  feeMinor: number;
  netPayableMinor: number;
  currency: SupportedCurrency;
  settlementCurrency: 'NGN';
  status: TransactionStatus;
  lifecycleState: LifecycleState;
  captureState: CaptureState;
  settlementState: SettlementState;
  routingOutcome: RoutingOutcomeType;
  fallbackTriggered: boolean;
  attemptCount: number;
  customerName: string;
  customerEmail: string;
  provider: PaymentProvider;
  pspCode: PspCode;
  paymentMethod: PaymentMethod;
  timestamp: string;
  processingDurationMs: number;
  failureReason?: string;
  channelDetails: {
    cardBrand?: 'Visa' | 'Mastercard' | 'Verve';
    last4?: string;
    bankName?: string;
    accountNumberMasked?: string;
    ussdCode?: string;
    fxRate?: string;
  };
  crossBorderStages?: CrossBorderStage[];
  events: {
    title: string;
    timestamp: string;
    description: string;
    stage?: 'INITIATION' | 'ROUTING' | 'AUTHORIZATION' | 'CAPTURE' | 'SETTLEMENT' | 'WEBHOOK' | 'SAFETY_HOLD';
  }[];
}

export interface ProviderStat {
  id: string;
  code: PspCode;
  name: PaymentProvider;
  adapterName: string;
  tagline: string;
  status: 'active' | 'standby' | 'maintenance';
  successRate: number;
  transactionCount: number;
  volume: number; // NGN equivalent
  averageLatencyMs: number;
  processingFeePct: number;
  supportedMethods: PaymentMethod[];
  supportedCurrencies: SupportedCurrency[];
  settlementSchedule: string;
  simulatedHealth: 'healthy' | 'degraded';
  badgeColor: string;
}

export interface RoutingRule {
  id: string;
  priority: number;
  name: string;
  conditionLabel: string;
  conditionDetail: string;
  psps: PspCode[];
  action: 'Smart Route' | 'Failover' | 'Safe Hold & Verify';
  status: 'Active' | 'Paused';
}

export interface RetryStep {
  step: number;
  title: string;
  psp: PspCode;
  pspLabel: string;
  secondaryPsp?: PspCode;
  waitLabel: string;
  safetyCondition: string;
}

export interface RoutingInsight {
  id: string;
  title: string;
  description: string;
  tone: 'emerald' | 'blue' | 'amber';
  metricBadge?: string;
  targetRoute: string;
}

export interface LedgerPostingLine {
  account: 'Provider clearing receivable' | 'Merchant payable' | 'PayBeta fee revenue' | 'Merchant payout reserve' | 'Settlement bank';
  debitMinor: number;
  creditMinor: number;
}

export interface LedgerEntryGroup {
  id: string;
  journalRef: string;
  transactionRef: string;
  timestamp: string;
  currency: SupportedCurrency;
  type: 'COLLECTION' | 'PAYOUT_RESERVE' | 'PAYOUT_FINAL' | 'REFUND_REVERSAL';
  description: string;
  reconciled: boolean;
  lines: LedgerPostingLine[];
}

export interface WebhookInboxEvent {
  id: string;
  eventId: string;
  idempotencyKey: string;
  provider: PaymentProvider;
  pspCode: PspCode;
  eventType: string;
  transactionRef: string;
  signatureValid: boolean;
  deliveryCount: number;
  handlingStatus: 'PROCESSED_ONCE' | 'DUPLICATE_IGNORED' | 'PENDING_VERIFICATION' | 'DLQ_RETRYING';
  receivedAt: string;
  summary: string;
}

export type DateRangeKey = 'today' | '7d' | '30d' | 'custom';

export interface VolumeDataPoint {
  date: string;
  label: string;
  volume: number;
  successfulVolume: number;
  count: number;
  successRate: number;
}

export interface ProviderComparisonData {
  provider: string;
  pspCode: PspCode;
  volume: number;
  successRate: number;
  txCount: number;
  avgLatency: number;
  feePct: number;
}
