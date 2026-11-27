import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  Transaction,
  PaymentProvider,
  ProviderStat,
  RoutingRule,
  LedgerEntryGroup,
  WebhookInboxEvent,
  PspCode,
} from '../types';
import { mockTransactions as initialTransactions } from '../data/mockTransactions';
import { mockProviders as initialProviders } from '../data/mockProviders';
import {
  initialRoutingRules,
  initialLedgerEntries,
  initialWebhookEvents,
} from '../data/orchestrationData';

export type RoutingStrategy =
  | 'auto_highest_success'
  | 'lowest_latency'
  | 'cost_optimized'
  | 'custom_weighted';

interface OrchestratorContextType {
  transactions: Transaction[];
  providers: ProviderStat[];
  rules: RoutingRule[];
  ledgerEntries: LedgerEntryGroup[];
  webhookEvents: WebhookInboxEvent[];
  activeStrategy: RoutingStrategy;
  setActiveStrategy: (strategy: RoutingStrategy) => void;
  isFailoverActive: boolean;
  triggerFailoverSimulation: () => void;
  resetFailover: () => void;
  toggleRuleStatus: (ruleId: string) => void;
  addRoutingRule: (rule: Omit<RoutingRule, 'id' | 'priority'>) => void;
  verifyPendingTransaction: (txnId: string) => void;
  captureAuthorizedTransaction: (txnId: string) => void;
  addSimulatedTransaction: (custom?: Partial<Transaction>) => Transaction;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
}

const OrchestratorContext = createContext<OrchestratorContextType | undefined>(undefined);

export const OrchestratorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [providers, setProviders] = useState<ProviderStat[]>(initialProviders);
  const [rules, setRules] = useState<RoutingRule[]>(initialRoutingRules);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntryGroup[]>(initialLedgerEntries);
  const [webhookEvents, setWebhookEvents] = useState<WebhookInboxEvent[]>(initialWebhookEvents);
  const [activeStrategy, setActiveStrategy] = useState<RoutingStrategy>('auto_highest_success');
  const [isFailoverActive, setIsFailoverActive] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  const triggerFailoverSimulation = useCallback(() => {
    setIsFailoverActive(true);
    setProviders((prev) =>
      prev.map((p) => {
        if (p.code === 'A') {
          return {
            ...p,
            status: 'standby',
            simulatedHealth: 'degraded',
            averageLatencyMs: 1480,
            successRate: 74.2,
            tagline: 'Degraded — High upstream 3DS rail latency; confirmed failures rerouting to PSP B',
          };
        }
        if (p.code === 'B') {
          return {
            ...p,
            status: 'active',
            simulatedHealth: 'healthy',
            averageLatencyMs: 345,
            successRate: 95.8,
            tagline: 'Active Primary Failover — Absorbing re-routed NGN traffic cleanly',
          };
        }
        return p;
      })
    );
  }, []);

  const resetFailover = useCallback(() => {
    setIsFailoverActive(false);
    setProviders(initialProviders);
  }, []);

  const toggleRuleStatus = useCallback((ruleId: string) => {
    setRules((prev) =>
      prev.map((r) =>
        r.id === ruleId ? { ...r, status: r.status === 'Active' ? 'Paused' : 'Active' } : r
      )
    );
  }, []);

  const addRoutingRule = useCallback((newRule: Omit<RoutingRule, 'id' | 'priority'>) => {
    setRules((prev) => [
      ...prev,
      {
        ...newRule,
        id: `rule_${Date.now()}`,
        priority: prev.length + 1,
      },
    ]);
  }, []);

  const verifyPendingTransaction = useCallback((txnId: string) => {
    const nowIso = new Date().toISOString();
    let verifiedTxn: Transaction | undefined;

    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id !== txnId) return t;
        verifiedTxn = {
          ...t,
          status: 'successful',
          lifecycleState: 'SUCCEEDED',
          captureState: 'CAPTURED',
          settlementState: 'SETTLED',
          routingOutcome: 'CONFIRMED_SUCCESS',
          failureReason: undefined,
          events: [
            ...t.events,
            {
              title: 'Server-Side Verification Confirmed (SUCCEEDED)',
              timestamp: nowIso,
              description: `verifyPayment("${t.reference}") confirmed customer debit on ${t.provider}. Posted atomic double-entry ledger journal without double-charging.`,
              stage: 'SETTLEMENT',
            },
          ],
        };
        return verifiedTxn;
      })
    );

    if (verifiedTxn) {
      const ref = verifiedTxn.reference;
      const amtMinor = verifiedTxn.amountMinor;
      const feeMinor = verifiedTxn.feeMinor || Math.round(amtMinor * 0.015);
      const netMinor = amtMinor - feeMinor;

      setLedgerEntries((prev) => [
        {
          id: `jnl_${Date.now()}`,
          journalRef: `JNL-2026-${Math.floor(Math.random() * 900 + 1000)}`,
          transactionRef: ref,
          timestamp: nowIso,
          currency: verifiedTxn!.currency,
          type: 'COLLECTION',
          description: `Verified timeout recovery for ${ref} via ${verifiedTxn!.provider}`,
          reconciled: true,
          lines: [
            { account: 'Provider clearing receivable', debitMinor: amtMinor, creditMinor: 0 },
            { account: 'Merchant payable', debitMinor: 0, creditMinor: netMinor },
            { account: 'PayBeta fee revenue', debitMinor: 0, creditMinor: feeMinor },
          ],
        },
        ...prev,
      ]);

      setWebhookEvents((prev) =>
        prev.map((w) =>
          w.transactionRef === ref
            ? {
                ...w,
                handlingStatus: 'PROCESSED_ONCE',
                summary: `Resolved via active verifyPayment("${ref}") query · Ledger posted once via idempotency key ${w.idempotencyKey}.`,
              }
            : w
        )
      );
    }
  }, []);

  const captureAuthorizedTransaction = useCallback((txnId: string) => {
    const nowIso = new Date().toISOString();
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id !== txnId) return t;
        return {
          ...t,
          lifecycleState: 'SUCCEEDED',
          captureState: 'CAPTURED',
          settlementState: 'CLEARING',
          events: [
            ...t.events,
            {
              title: 'Manual Capture Executed (CAPTURED)',
              timestamp: nowIso,
              description: `Authorized funds captured for settlement (${t.reference}). Queued for provider clearing.`,
              stage: 'CAPTURE',
            },
          ],
        };
      })
    );
  }, []);

  const addSimulatedTransaction = useCallback(
    (custom?: Partial<Transaction>): Transaction => {
      const randomAmount = custom?.amount ?? (Math.floor(Math.random() * 140) + 15) * 1000;
      const seq = Math.floor(Math.random() * 8999) + 1000;
      const now = new Date();
      const isTimeoutScenario = custom?.routingOutcome === 'UNKNOWN_TIMEOUT';
      const isSuccess = isTimeoutScenario ? false : custom?.status ? custom.status === 'successful' : Math.random() > 0.08;

      const pspChoice: { code: PspCode; name: PaymentProvider } = isFailoverActive
        ? { code: 'B', name: 'PSP B' }
        : [
            { code: 'A' as PspCode, name: 'PSP A' as PaymentProvider },
            { code: 'B' as PspCode, name: 'PSP B' as PaymentProvider },
            { code: 'C' as PspCode, name: 'PSP C' as PaymentProvider },
          ][Math.floor(Math.random() * 3)];

      const methods = ['card', 'bank_transfer', 'ussd'] as const;
      const method = custom?.paymentMethod || methods[Math.floor(Math.random() * methods.length)];

      const names = [
        'Amara Okafor',
        'Babatunde Adeleke',
        'Chioma Nnamdi',
        'Damilola Alabi',
        'Emeka Nwosu',
        'Farida Usman',
      ];
      const customer = custom?.customerName || names[Math.floor(Math.random() * names.length)];
      const email = custom?.customerEmail || `${customer.toLowerCase().replace(' ', '.')}@example.ng`;

      const amountMinor = randomAmount * 100;
      const feeMinor = Math.round(amountMinor * 0.015);
      const netPayableMinor = amountMinor - feeMinor;
      const reference = `PB-2026-0${seq}`;
      const idempotencyKey = `PB-PAYMENT-0${seq}`;

      const newTxn: Transaction = {
        id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        reference,
        idempotencyKey,
        amount: randomAmount,
        amountMinor,
        feeMinor: isSuccess ? feeMinor : 0,
        netPayableMinor: isSuccess ? netPayableMinor : 0,
        currency: custom?.currency || 'NGN',
        settlementCurrency: 'NGN',
        status: isTimeoutScenario ? 'pending' : isSuccess ? 'successful' : 'failed',
        lifecycleState: isTimeoutScenario ? 'PENDING' : isSuccess ? 'SUCCEEDED' : 'FAILED',
        captureState: isTimeoutScenario ? 'NOT_CAPTURED' : isSuccess ? 'CAPTURED' : 'NOT_CAPTURED',
        settlementState: isTimeoutScenario ? 'UNSETTLED' : isSuccess ? 'SETTLED' : 'UNSETTLED',
        routingOutcome: isTimeoutScenario
          ? 'UNKNOWN_TIMEOUT'
          : isSuccess
          ? 'CONFIRMED_SUCCESS'
          : 'CONFIRMED_FAILURE',
        fallbackTriggered: isFailoverActive,
        attemptCount: isFailoverActive ? 2 : 1,
        customerName: customer,
        customerEmail: email,
        provider: custom?.provider || pspChoice.name,
        pspCode: custom?.pspCode || pspChoice.code,
        paymentMethod: method,
        timestamp: now.toISOString(),
        processingDurationMs: isTimeoutScenario ? 2950 : Math.floor(Math.random() * 140) + 290,
        failureReason: isTimeoutScenario
          ? 'Provider response timed out — held in PENDING for server-side verification (no blind retry)'
          : isSuccess
          ? undefined
          : 'Confirmed issuer decline: Insufficient funds (Code 51)',
        channelDetails: {
          cardBrand: method === 'card' ? 'Mastercard' : undefined,
          last4: method === 'card' ? Math.floor(Math.random() * 8999 + 1000).toString() : undefined,
          bankName: method === 'bank_transfer' ? 'Wema NIP Virtual Account' : undefined,
          ussdCode: method === 'ussd' ? '*737#' : undefined,
        },
        events: [
          {
            title: 'Payment Intent Created (CREATED)',
            timestamp: new Date(now.getTime() - 900).toISOString(),
            description: `Generated ${reference} with idempotency key ${idempotencyKey}`,
            stage: 'INITIATION',
          },
          {
            title: isFailoverActive
              ? 'Safe Failover Dispatched → PSP B'
              : `Smart Route Selected → ${pspChoice.name}`,
            timestamp: new Date(now.getTime() - 500).toISOString(),
            description: isFailoverActive
              ? 'PSP A reported deterministic 502 health degradation; routed cleanly to PSP B'
              : `Evaluated 4 PSP adapters via ${activeStrategy}`,
            stage: 'ROUTING',
          },
          {
            title: isTimeoutScenario
              ? 'Safety Hold: Awaiting Verification (PENDING)'
              : isSuccess
              ? 'Captured & Double-Entry Ledger Posted'
              : 'Confirmed Decline Recorded',
            timestamp: now.toISOString(),
            description: isTimeoutScenario
              ? 'Blocked retry to secondary PSP to prevent double debit; queued verifyPayment() check.'
              : isSuccess
              ? `Balanced journal posted in kobo (${amountMinor.toLocaleString()} minor units).`
              : 'Issuer declined authorization; no ledger movement.',
            stage: isTimeoutScenario ? 'SAFETY_HOLD' : isSuccess ? 'SETTLEMENT' : 'AUTHORIZATION',
          },
        ],
        ...custom,
      };

      setTransactions((prev) => [newTxn, ...prev]);

      if (newTxn.lifecycleState === 'SUCCEEDED') {
        setLedgerEntries((prev) => [
          {
            id: `jnl_${Date.now()}`,
            journalRef: `JNL-2026-${Math.floor(Math.random() * 899 + 1000)}`,
            transactionRef: newTxn.reference,
            timestamp: now.toISOString(),
            currency: newTxn.currency,
            type: 'COLLECTION',
            description: `Collection via ${newTxn.provider} (${newTxn.paymentMethod.replace('_', ' ')})`,
            reconciled: true,
            lines: [
              { account: 'Provider clearing receivable', debitMinor: amountMinor, creditMinor: 0 },
              { account: 'Merchant payable', debitMinor: 0, creditMinor: netPayableMinor },
              { account: 'PayBeta fee revenue', debitMinor: 0, creditMinor: feeMinor },
            ],
          },
          ...prev,
        ]);
      }

      return newTxn;
    },
    [isFailoverActive, activeStrategy]
  );

  return (
    <OrchestratorContext.Provider
      value={{
        transactions,
        providers,
        rules,
        ledgerEntries,
        webhookEvents,
        activeStrategy,
        setActiveStrategy,
        isFailoverActive,
        triggerFailoverSimulation,
        resetFailover,
        toggleRuleStatus,
        addRoutingRule,
        verifyPendingTransaction,
        captureAuthorizedTransaction,
        addSimulatedTransaction,
        commandPaletteOpen,
        setCommandPaletteOpen,
      }}
    >
      {children}
    </OrchestratorContext.Provider>
  );
};

export const useOrchestrator = () => {
  const context = useContext(OrchestratorContext);
  if (!context) {
    throw new Error('useOrchestrator must be used within an OrchestratorProvider');
  }
  return context;
};
