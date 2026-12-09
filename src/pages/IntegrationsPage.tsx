import React, { useState } from 'react';
import {
  Copy,
  Check,
  KeyRound,
  Terminal,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PspBadge } from '../components/ui/PspBadge';
import { copyToClipboard } from '../lib/clipboard';
import { useToast } from '../components/ui/Toast';
import { useOrchestrator } from '../context/OrchestratorContext';

export const IntegrationsPage: React.FC = () => {
  const { showToast } = useToast();
  const { providers } = useOrchestrator();
  const [selectedLanguage, setSelectedLanguage] = useState<'curl' | 'node' | 'adapter'>('adapter');
  const [copiedCode, setCopiedCode] = useState(false);

  const codeSnippets = {
    adapter: `// Standardized Enipay Provider Adapter Contract (Section 6)
export interface PaymentProvider {
  initializePayment(input: PaymentInput): Promise<PaymentResult>;

  verifyPayment(reference: string): Promise<PaymentResult>;

  refundPayment(input: RefundInput): Promise<RefundResult>;

  initiatePayout(input: PayoutInput): Promise<PayoutResult>;

  verifyPayout(reference: string): Promise<PayoutResult>;
}`,
    curl: `curl -X POST https://api.enipay.com/v1/payment-intents \\
  -H "Authorization: Bearer ep_live_••••••••••••••••" \\
  -H "Idempotency-Key: EP-PAYMENT-00001" \\
  -H "Content-Type: application/json" \\
  -d '{
    "merchant_id": "merchant_001",
    "amount": 5000000,
    "currency": "NGN",
    "reference": "EP-2026-00001",
    "payment_method": "card",
    "capture_method": "automatic"
  }'`,
    node: `import { Enipay } from '@enipay/orchestrator-sdk';

const enipay = new Enipay({ apiKey: process.env.ENIPAY_LIVE_KEY! });

// Integer minor units (5,000,000 kobo = ₦50,000.00) + mandatory idempotency key
const session = await enipay.paymentIntents.create({
  amountMinor: 5000000,
  currency: 'NGN',
  reference: 'EP-2026-00001',
  idempotencyKey: 'EP-PAYMENT-00001',
  routingPolicy: 'auto_highest_success',
});`,
  };

  const responseJson = `{
  "id": "pi_ep_01928374a",
  "reference": "EP-2026-00001",
  "idempotency_key": "EP-PAYMENT-00001",
  "lifecycle_state": "CREATED",
  "capture_state": "NOT_CAPTURED",
  "settlement_state": "UNSETTLED",
  "amount_minor": 5000000,
  "currency": "NGN",
  "routed_psp": "PSP A",
  "checkout_url": "https://checkout.enipay.com/s/EP-2026-00001"
}`;

  const handleCopyCode = async () => {
    const success = await copyToClipboard(codeSnippets[selectedLanguage]);
    if (success) {
      setCopiedCode(true);
      showToast('Snippet copied', 'Copied to clipboard', 'success');
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="API & Provider Adapters"
        subtitle="Unified merchant API backed by interchangeable PSP adapter implementations"
      />

      {/* Provider Independence Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {providers.map((p) => (
          <Card key={p.id} padding="sm" className="space-y-2">
            <div className="flex items-center justify-between">
              <PspBadge code={p.code} size="sm" withName customLabel={p.name} />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#E7F2F4] text-[#0E535B]">
                Adapter v1
              </span>
            </div>
            <p className="font-mono text-[11px] text-[#0E535B] truncate">{p.adapterName}</p>
            <p className="text-[#64748B] text-[11px] leading-relaxed">{p.tagline}</p>
          </Card>
        ))}
      </div>

      {/* Code Studio */}
      <Card padding="md">
        <CardHeader
          title="Standardized Orchestration & Adapter Contracts"
          subtitle="Replacing PSP A with PSP B requires zero changes to merchant API, ledger, or webhook consumers"
          action={
            <div className="flex items-center gap-2">
              <div className="flex items-center p-1 bg-[#F2F6F8] border border-[#E2E8EC] rounded-xl text-xs">
                {(
                  [
                    { id: 'adapter', label: 'PaymentProvider TS' },
                    { id: 'curl', label: 'cURL Intent' },
                    { id: 'node', label: 'Node SDK' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedLanguage(tab.id)}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                      selectedLanguage === tab.id
                        ? 'bg-white text-[#0E535B] shadow-2xs font-semibold'
                        : 'text-[#64748B] hover:text-[#111927]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyCode}
                icon={copiedCode ? <Check className="w-3.5 h-3.5 text-[#109E6C]" /> : <Copy className="w-3.5 h-3.5" />}
              >
                {copiedCode ? 'Copied' : 'Copy'}
              </Button>
            </div>
          }
        />

        <div className="mb-4 p-3 rounded-xl bg-[#F4F9FA] border border-[#D5E6EA] text-xs text-[#0E535B] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            <strong>Server-Side Verification Principle:</strong> Never trust browser redirects as proof of payment — confirm outcomes via signed webhooks or <code>verifyPayment(reference)</code>.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between pb-2 text-[11px] font-mono text-[#64748B]">
              <span>Contract / Request</span>
              <span>Idempotent API</span>
            </div>
            <pre className="p-4 bg-[#0D2226] text-[#E6F3F5] rounded-xl font-mono text-xs overflow-x-auto leading-relaxed">
              <code>{codeSnippets[selectedLanguage]}</code>
            </pre>
          </div>

          <div>
            <div className="flex items-center justify-between pb-2 text-[11px] font-mono text-[#64748B]">
              <span>Payment Session Response (No money moved yet)</span>
              <span className="text-[#109E6C] font-semibold">201 Created</span>
            </div>
            <pre className="p-4 bg-[#0D2226] text-[#E6F3F5] rounded-xl font-mono text-xs overflow-x-auto leading-relaxed">
              <code>{responseJson}</code>
            </pre>
          </div>
        </div>
      </Card>

      <Card padding="md">
        <div className="flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E7F2F4] flex items-center justify-center text-[#0E535B] shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-[#111927]">Live API Keys &amp; Webhook Signing</h4>
              <p className="text-[#64748B] mt-0.5">
                All live requests require TLS 1.3, Bearer API key authentication, and HMAC-SHA512 webhook signature verification.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-[#ECFDF5] text-[#067647] border border-[#ABEFC6] shrink-0">
            ep_live_••••9a4f
          </span>
        </div>
      </Card>
    </div>
  );
};
