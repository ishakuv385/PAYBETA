import React, { useState } from 'react';
import {
  CreditCard,
  Building2,
  PhoneCall,
  ShieldCheck,
  Smartphone,
  Monitor,
  Copy,
  Check,
  Clock,
  ArrowRight,
  Store,
  Link2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { PspBadge } from '../ui/PspBadge';
import { formatNaira } from '../../lib/currency';
import { copyToClipboard } from '../../lib/clipboard';
import { useToast } from '../ui/Toast';
import { useOrchestrator } from '../../context/OrchestratorContext';

export const CheckoutPreview: React.FC = () => {
  const { showToast } = useToast();
  const { isFailoverActive } = useOrchestrator();

  const [deviceMode, setDeviceMode] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedMethod, setSelectedMethod] = useState<'card' | 'bank_transfer' | 'ussd'>('card');
  const [orderAmount, setOrderAmount] = useState<number>(50000);
  const [copiedLink, setCopiedLink] = useState(false);

  const [cardNumber, setCardNumber] = useState('5399 8300 8821 4192');
  const [cardExpiry, setCardExpiry] = useState('09/28');
  const [cardCvv, setCardCvv] = useState('321');
  const [selectedBank, setSelectedBank] = useState('GTBank (*737#)');

  const paymentLink = `https://checkout.enipay.com/pay/acme-store?amount=${orderAmount * 100}&currency=NGN`;

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(paymentLink);
    if (ok) {
      setCopiedLink(true);
      showToast('Payment link copied', 'Share this hosted checkout URL with your customer.', 'success');
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#E6ECEF]">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2">
            <PspBadge code={isFailoverActive ? 'B' : 'A'} size="xs" />
            <span className="font-semibold text-[#111927]">
              Active Primary Route: {isFailoverActive ? 'PSP B (Failover Active)' : 'PSP A (Card) / PSP B (NIP)'}
            </span>
          </div>
          <span className="hidden sm:inline text-[#CBD5E1]">|</span>
          <label className="inline-flex items-center gap-2 text-[#52606D]">
            <span className="font-medium">Amount (₦):</span>
            <input
              type="number"
              min={100}
              step={500}
              value={orderAmount}
              onChange={(e) => setOrderAmount(Math.max(100, Number(e.target.value) || 0))}
              className="w-28 px-2.5 py-1 font-mono font-semibold text-[#111927] bg-[#F8FAFB] border border-[#E2E8EC] rounded-lg focus:border-[#0E535B] focus:outline-hidden"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyLink}
            icon={copiedLink ? <Check className="w-3.5 h-3.5 text-[#109E6C]" /> : <Link2 className="w-3.5 h-3.5" />}
          >
            {copiedLink ? 'Link Copied' : 'Copy Payment Link'}
          </Button>

          <div className="inline-flex items-center p-1 bg-[#F2F6F8] border border-[#E2E8EC] rounded-xl text-xs">
            <button
              onClick={() => setDeviceMode('desktop')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                deviceMode === 'desktop'
                  ? 'bg-white text-[#0E535B] shadow-2xs font-semibold'
                  : 'text-[#64748B] hover:text-[#111927]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              onClick={() => setDeviceMode('mobile')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                deviceMode === 'mobile'
                  ? 'bg-white text-[#0E535B] shadow-2xs font-semibold'
                  : 'text-[#64748B] hover:text-[#111927]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-center items-start py-2">
        <div
          className={`transition-all duration-300 w-full ${
            deviceMode === 'mobile'
              ? 'max-w-[390px] border-[10px] border-slate-800 rounded-[38px] p-2 bg-slate-900 shadow-2xl'
              : 'max-w-xl'
          }`}
        >
          <div className="bg-white rounded-2xl border border-[#E6ECEF] shadow-md overflow-hidden text-xs">
            <div className="bg-[#F8FAFB] p-5 border-b border-[#EEF3F5] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E7F2F4] text-[#0E535B] flex items-center justify-center">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#111927]">Acme Store Nigeria</h3>
                  <p className="text-[11px] text-[#64748B]">Session · Idempotent Checkout</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-[#64748B] block">Payable</span>
                <span className="text-lg font-bold font-mono text-[#0E535B] tabular-nums">
                  {formatNaira(orderAmount)}
                </span>
              </div>
            </div>

            <div className="p-5 space-y-5">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'card', label: 'Card', icon: CreditCard },
                    { id: 'bank_transfer', label: 'NIP Transfer', icon: Building2 },
                    { id: 'ussd', label: 'USSD', icon: PhoneCall },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  const active = selectedMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMethod(m.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#E7F2F4] border-[#0E535B] text-[#0E535B] font-semibold'
                          : 'border-[#E6ECEF] bg-white text-[#64748B] hover:border-[#C5D8DD]'
                      }`}
                    >
                      <Icon className="w-4 h-4 mb-1" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {selectedMethod === 'card' && (
                <div className="space-y-3 p-4 rounded-xl bg-[#FAFCFD] border border-[#EEF3F5]">
                  <div>
                    <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-2 font-mono border border-[#E2E8EC] rounded-lg bg-white text-[#111927]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                        Expiry
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-3 py-2 font-mono border border-[#E2E8EC] rounded-lg bg-white text-[#111927]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                        CVV
                      </label>
                      <input
                        type="password"
                        maxLength={3}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full px-3 py-2 font-mono border border-[#E2E8EC] rounded-lg bg-white text-[#111927]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {selectedMethod === 'bank_transfer' && (
                <div className="p-4 rounded-xl bg-[#FAFCFD] border border-[#EEF3F5] space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#111927]">Dynamic NIP Virtual Account</span>
                    <span className="text-amber-700 font-mono inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> 29:50
                    </span>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-[#E6ECEF] flex items-center justify-between">
                    <div>
                      <span className="text-[#64748B] block text-[11px]">Wema Bank (PSP B Rail)</span>
                      <span className="font-mono font-bold text-sm text-[#111927]">0123456789</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        copyToClipboard('0123456789');
                        showToast('Copied', 'Virtual account copied', 'success');
                      }}
                      className="p-1.5 text-[#0E535B] hover:bg-[#E7F2F4] rounded-lg cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {selectedMethod === 'ussd' && (
                <div className="p-4 rounded-xl bg-[#FAFCFD] border border-[#EEF3F5] space-y-2.5">
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E2E8EC] rounded-lg bg-white text-[#111927]"
                  >
                    <option value="GTBank (*737#)">GTBank (*737#)</option>
                    <option value="Zenith Bank (*966#)">Zenith Bank (*966#)</option>
                    <option value="Access Bank (*901#)">Access Bank (*901#)</option>
                  </select>
                  <div className="p-3 bg-white rounded-lg border border-[#E6ECEF] font-mono font-bold text-center text-sm text-[#0E535B]">
                    *737*000*50000#
                  </div>
                </div>
              )}

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={() =>
                  showToast(
                    'Hosted Checkout Preview',
                    'Copy and share the payment link above to collect live customer payments.',
                    'info'
                  )
                }
              >
                <span>Pay {formatNaira(orderAmount)}</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#64748B]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0E535B]" />
                <span>Orchestrated by Enipay · PCI-DSS Tokenized Adapter</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
