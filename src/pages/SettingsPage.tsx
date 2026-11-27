import React, { useState } from 'react';
import { Save, RotateCcw, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';

export const SettingsPage: React.FC = () => {
  const { showToast } = useToast();

  const [workspaceName, setWorkspaceName] = useState('Acme Store Nigeria');
  const [businessEmail, setBusinessEmail] = useState('treasury@acmestore.ng');
  const [settlementCurrency, setSettlementCurrency] = useState('NGN');
  const [enforceIdempotency, setEnforceIdempotency] = useState(true);
  const [blockTimeoutRetry, setBlockTimeoutRetry] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Workspace settings saved', 'Orchestration & ledger guardrails updated.', 'success');
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <PageHeader
        title="Workspace Settings"
        subtitle="Merchant profile, settlement currency isolation, and payment safety guardrails"
      />

      <Card padding="md">
        <CardHeader
          title="Merchant & Settlement Profile"
          subtitle="Primary merchant entity and isolated currency settlement preferences"
        />
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#111927] font-semibold mb-1">Merchant Name</label>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="w-full px-3 py-2 border border-[#E2E8EC] rounded-xl bg-white text-[#111927] focus:border-[#0E535B] focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-[#111927] font-semibold mb-1">Treasury / Reconciliation Email</label>
              <input
                type="email"
                value={businessEmail}
                onChange={(e) => setBusinessEmail(e.target.value)}
                className="w-full px-3 py-2 border border-[#E2E8EC] rounded-xl bg-white text-[#111927] focus:border-[#0E535B] focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-[#111927] font-semibold mb-1">Primary Settlement Currency</label>
              <select
                value={settlementCurrency}
                onChange={(e) => setSettlementCurrency(e.target.value)}
                className="w-full px-3 py-2 border border-[#E2E8EC] rounded-xl bg-white text-[#111927]"
              >
                <option value="NGN">NGN — Nigerian Naira (₦ · Kobo minor units)</option>
                <option value="GBP">GBP — British Pound (£ · Separate ledger)</option>
                <option value="USD">USD — US Dollar ($ · Separate ledger)</option>
              </select>
            </div>
            <div>
              <label className="block text-[#111927] font-semibold mb-1">Operating Timezone</label>
              <input
                type="text"
                disabled
                value="Africa/Lagos (WAT · UTC+1)"
                className="w-full px-3 py-2 border border-[#E2E8EC] rounded-xl bg-[#F8FAFB] text-[#64748B]"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" size="sm" icon={<Save className="w-3.5 h-3.5" />}>
              Save Changes
            </Button>
          </div>
        </form>
      </Card>

      <Card padding="md">
        <CardHeader
          title="Financial Reliability Guardrails"
          subtitle="Core PayBeta operating rules protecting customers and merchant balances"
        />
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between py-2.5 border-b border-[#EEF3F5]">
            <div>
              <p className="font-semibold text-[#111927]">Require Idempotency-Key on All Payment & Payout APIs</p>
              <p className="text-[#64748B]">Prevents duplicate charges and duplicate webhook ledger credits</p>
            </div>
            <input
              type="checkbox"
              checked={enforceIdempotency}
              onChange={(e) => setEnforceIdempotency(e.target.checked)}
              className="w-4 h-4 accent-[#0E535B] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between py-2.5">
            <div>
              <p className="font-semibold text-[#111927]">Block Automatic Failover on Ambiguous Network Timeouts</p>
              <p className="text-[#64748B]">Holds timed-out requests in PENDING until verifyPayment() confirms non-debit</p>
            </div>
            <input
              type="checkbox"
              checked={blockTimeoutRetry}
              onChange={(e) => setBlockTimeoutRetry(e.target.checked)}
              className="w-4 h-4 accent-[#0E535B] cursor-pointer"
            />
          </div>
        </div>
      </Card>

      <Card padding="md" className="bg-[#F4F9FA] border-[#D5E6EA]">
        <div className="flex items-start justify-between gap-4 text-xs">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#0E535B] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-[#111927]">Simulated Orchestration Sandbox</h4>
              <p className="text-[#52606D] mt-1 leading-relaxed">
                All PSP adapters, balances, FX conversions, and double-entry ledger journals in this workspace are simulated for architectural demonstration.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            icon={<RotateCcw className="w-3.5 h-3.5" />}
            onClick={() => {
              setWorkspaceName('Acme Store Nigeria');
              setBusinessEmail('treasury@acmestore.ng');
              showToast('Reset complete', 'Restored default sandbox settings.', 'info');
            }}
          >
            Reset
          </Button>
        </div>
      </Card>
    </div>
  );
};
