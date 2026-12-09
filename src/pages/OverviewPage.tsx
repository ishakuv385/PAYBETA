import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Search,
  Layers,
  CreditCard,
  Building2,
  Globe,
  PhoneCall,
  Plus,
  ChevronDown,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { DateRangeKey, SupportedCurrency } from '../types';
import { useOrchestrator } from '../context/OrchestratorContext';
import { useToast } from '../components/ui/Toast';
import {
  getVolumeDataForRange,
  getKpisForRange,
  mockChannelDistribution,
} from '../data/mockAnalytics';
import { formatCompactNaira, formatCurrency } from '../lib/currency';
import { formatDateShort } from '../lib/date';

const RADAR_DATA = [
  { subject: 'Cards', current: 94, average: 82 },
  { subject: 'NIP Bank', current: 88, average: 76 },
  { subject: 'FX Global', current: 74, average: 64 },
  { subject: 'USSD', current: 66, average: 58 },
  { subject: 'PSP A', current: 96, average: 85 },
  { subject: 'PSP B', current: 91, average: 79 },
];

const PAYOUT_RECIPIENTS = [
  { id: 'r1', name: 'Amara', bank: 'GTBank', initials: 'AO', bg: '#DCFCE7', text: '#166534' },
  { id: 'r2', name: 'Tunde', bank: 'Wema', initials: 'TB', bg: '#E0F2FE', text: '#075985' },
  { id: 'r3', name: 'Chidi', bank: 'Zenith', initials: 'CN', bg: '#FEF3C7', text: '#92400E' },
  { id: 'r4', name: 'Zainab', bank: 'Access', initials: 'ZU', bg: '#F3E8FF', text: '#6B21A8' },
  { id: 'r5', name: 'Kola', bank: 'UBA', initials: 'KA', bg: '#FFE4E6', text: '#9F1239' },
];

const PRESET_AMOUNTS = [25000, 50000, 100000, 250000, 500000];

const WALLET_BY_CURRENCY: Record<
  SupportedCurrency,
  { balance: string; clearing: string; rail: string; subtitle: string }
> = {
  NGN: {
    balance: '₦48,920,450.00',
    clearing: '₦6,410,000',
    rail: 'T+0 NIP',
    subtitle: 'Available NGN',
  },
  GBP: {
    balance: '£14,280.00',
    clearing: '£1,840',
    rail: 'FX Locked',
    subtitle: 'GBP Clearing',
  },
  USD: {
    balance: '$29,650.00',
    clearing: '$3,120',
    rail: 'T+1 Card',
    subtitle: 'USD Acquiring',
  },
};

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { transactions, providers, setCommandPaletteOpen } = useOrchestrator();
  const { showToast } = useToast();

  const [currency, setCurrency] = useState<SupportedCurrency>('NGN');
  const [mixTab, setMixTab] = useState<'radar' | 'breakdown'>('radar');
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [selectedRecipient, setSelectedRecipient] = useState(PAYOUT_RECIPIENTS[0].id);
  const [payoutAmount, setPayoutAmount] = useState<number>(100000);

  const kpis = getKpisForRange(dateRange);
  const volumeData = getVolumeDataForRange(dateRange);
  const recentFive = transactions.slice(0, 5);
  const wallet = WALLET_BY_CURRENCY[currency];

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'card':
        return { icon: CreditCard, bg: 'bg-[#EFF6FF]', color: 'text-[#2563EB]' };
      case 'bank_transfer':
        return { icon: Building2, bg: 'bg-[#ECFDF5]', color: 'text-[#059669]' };
      case 'cross_border_fx':
        return { icon: Globe, bg: 'bg-[#F5F3FF]', color: 'text-[#7C3AED]' };
      default:
        return { icon: PhoneCall, bg: 'bg-[#FFF7ED]', color: 'text-[#EA580C]' };
    }
  };

  const handleSendPayout = () => {
    const recipient = PAYOUT_RECIPIENTS.find((r) => r.id === selectedRecipient);
    showToast(
      'Payout queued',
      `${formatCurrency(payoutAmount, 'NGN', false)} reserved for ${recipient?.name} (${recipient?.bank}) via NIP.`,
      'success'
    );
  };

  return (
    <div className="space-y-5">
      {/* Clean Minimalist Top Bar (Reference Match) */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-[24px] sm:text-[26px] font-bold tracking-tight text-[#0F1419]">
            Dashboard
          </h1>

          {/* Currency Switcher Pill */}
          <div className="relative">
            <select
              aria-label="Select settlement currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
              className="appearance-none pl-3.5 pr-8 py-1.5 rounded-full bg-white border border-black/[0.06] text-xs font-medium text-[#0F1419] shadow-2xs cursor-pointer hover:bg-[#FAFBF9] focus:outline-hidden"
            >
              <option value="NGN">NGN · Live</option>
              <option value="GBP">GBP · FX</option>
              <option value="USD">USD · Global</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#5B6470] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Right Circular Utility Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/notifications')}
            title="Notifications"
            className="w-9 h-9 rounded-full bg-white border border-black/[0.05] shadow-2xs flex items-center justify-center text-[#0F1419] hover:bg-[#F7F8F6] transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/routing')}
            title="Payment Routing Flow"
            className="w-9 h-9 rounded-full bg-white border border-black/[0.05] shadow-2xs flex items-center justify-center text-[#0F1419] hover:bg-[#F7F8F6] transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            title="Search (Ctrl+K)"
            className="w-9 h-9 rounded-full bg-white border border-black/[0.05] shadow-2xs flex items-center justify-center text-[#0F1419] hover:bg-[#F7F8F6] transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/settings')}
            title="Acme Store Nigeria"
            className="w-9 h-9 rounded-full bg-[#0F1215] text-[#1EE67B] text-xs font-bold flex items-center justify-center shadow-xs hover:opacity-90 transition-opacity cursor-pointer"
          >
            AS
          </button>
        </div>
      </div>

      {/* 6-Card Bento Grid (3 x 2 on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* CARD 1: Recent Transactions */}
        <div className="bg-white rounded-[24px] p-5 border border-black/[0.045] shadow-[0_2px_10px_rgba(15,20,25,0.03)] flex flex-col justify-between min-h-[340px]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-semibold text-[#0F1419] tracking-tight">
              Recent transactions
            </h2>
            <Link
              to="/payments"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#111315] text-white text-[11px] font-medium hover:bg-[#252A2F] transition-colors"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3.5 flex-1">
            {recentFive.map((tx) => {
              const { icon: Icon, bg, color } = getMethodIcon(tx.paymentMethod);
              const isFailed = tx.lifecycleState === 'FAILED';
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => navigate('/payments')}
                  className="w-full flex items-center justify-between gap-3 py-1 rounded-xl hover:bg-[#F7F8F6] px-1.5 -mx-1.5 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl ${bg} ${color} flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#0F1419] truncate">
                        {tx.customerName}
                      </p>
                      <p className="text-[11px] text-[#8C95A2]">
                        {formatDateShort(tx.timestamp)} · {tx.provider}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`text-[13px] font-semibold font-mono tabular-nums ${
                        isFailed ? 'text-[#DC2626]' : 'text-[#0F1419]'
                      }`}
                    >
                      {isFailed ? '– ' : '+ '}
                      {formatCurrency(tx.amount, tx.currency, false)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* CARD 2: Volume & Routing Mix (Radar / Breakdown) */}
        <div className="bg-white rounded-[24px] p-5 border border-black/[0.045] shadow-[0_2px_10px_rgba(15,20,25,0.03)] flex flex-col justify-between min-h-[340px]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-[15px] font-semibold text-[#0F1419] tracking-tight">
              Volume mix
            </h2>
            <div className="inline-flex items-center p-0.5 rounded-full bg-[#F3F4F2] text-[11px]">
              <button
                type="button"
                onClick={() => setMixTab('radar')}
                className={`px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                  mixTab === 'radar'
                    ? 'bg-white text-[#0F1419] shadow-2xs'
                    : 'text-[#6B7280] hover:text-[#0F1419]'
                }`}
              >
                Radar
              </button>
              <button
                type="button"
                onClick={() => setMixTab('breakdown')}
                className={`px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                  mixTab === 'breakdown'
                    ? 'bg-white text-[#0F1419] shadow-2xs'
                    : 'text-[#6B7280] hover:text-[#0F1419]'
                }`}
              >
                Breakdown
              </button>
            </div>
          </div>

          {mixTab === 'radar' ? (
            <>
              <div className="flex items-center justify-end gap-3 text-[11px] text-[#6B7280] mb-1">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#1EE67B]" />
                  This month
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full border border-[#0F1419]" />
                  Average
                </span>
              </div>

              <div className="h-[230px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="72%" data={RADAR_DATA}>
                    <PolarGrid stroke="#EAEDE8" />
                    <PolarAngleAxis
                      dataKey="subject"
                      tick={{ fill: '#5B6470', fontSize: 11, fontWeight: 500 }}
                    />
                    <Radar
                      name="This month"
                      dataKey="current"
                      stroke="#10C765"
                      strokeWidth={1.5}
                      fill="#1EE67B"
                      fillOpacity={0.72}
                    />
                    <Radar
                      name="Average"
                      dataKey="average"
                      stroke="#0F1419"
                      strokeWidth={1.5}
                      fill="transparent"
                      dot={{ r: 2.5, fill: '#0F1419' }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className="space-y-4 my-auto py-3">
              {mockChannelDistribution.map((item) => (
                <div key={item.channel} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0F1419]">{item.channel}</span>
                    <span className="font-mono font-semibold text-[#0F1419]">
                      {item.share.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F1F3EF] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#1EE67B]"
                      style={{ width: `${item.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CARD 3: Quick Payout */}
        <div className="bg-white rounded-[24px] p-5 border border-black/[0.045] shadow-[0_2px_10px_rgba(15,20,25,0.03)] flex flex-col justify-between min-h-[340px]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-semibold text-[#0F1419] tracking-tight">
              Quick payout
            </h2>
            <span className="px-2.5 py-1 rounded-full bg-[#F3F4F2] text-[11px] font-medium text-[#5B6470]">
              {PAYOUT_RECIPIENTS.length} recipients
            </span>
          </div>

          <div className="space-y-5 my-auto">
            {/* Beneficiary Avatars */}
            <div className="flex items-center justify-between gap-2">
              {PAYOUT_RECIPIENTS.map((rec) => {
                const active = selectedRecipient === rec.id;
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setSelectedRecipient(rec.id)}
                    className="flex flex-col items-center gap-1.5 cursor-pointer group"
                  >
                    <div
                      style={{ backgroundColor: rec.bg, color: rec.text }}
                      className={`w-11 h-11 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        active
                          ? 'ring-2 ring-[#1EE67B] ring-offset-2 scale-105'
                          : 'opacity-80 group-hover:opacity-100'
                      }`}
                    >
                      {rec.initials}
                    </div>
                    <span
                      className={`text-[11px] ${
                        active ? 'font-semibold text-[#0F1419]' : 'text-[#8C95A2]'
                      }`}
                    >
                      {rec.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Preset Amount Pills */}
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              {PRESET_AMOUNTS.map((amt) => {
                const active = payoutAmount === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setPayoutAmount(amt)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold font-mono transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#111315] text-white'
                        : 'bg-[#F3F4F2] text-[#5B6470] hover:bg-[#E7EAE5]'
                    }`}
                  >
                    ₦{amt / 1000}k
                  </button>
                );
              })}
            </div>

            {/* Amount Input */}
            <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#F4F5F3] border border-transparent focus-within:border-[#111315]/20 transition-colors">
              <span className="text-sm font-semibold text-[#5B6470]">₦</span>
              <input
                type="number"
                min={1000}
                step={5000}
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full bg-transparent text-sm font-bold font-mono text-[#0F1419] focus:outline-hidden"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSendPayout}
            className="w-full mt-5 py-3 rounded-full bg-[#111315] text-white text-xs font-semibold hover:bg-[#23272B] active:scale-[0.99] transition-all cursor-pointer"
          >
            Send payout
          </button>
        </div>

        {/* CARD 4: Hero Settlement Account Card */}
        <div className="bg-white rounded-[24px] p-5 border border-black/[0.045] shadow-[0_2px_10px_rgba(15,20,25,0.03)] flex flex-col justify-between min-h-[340px]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[13px] font-medium text-[#8C95A2]">Settlement</span>
            <span className="text-[13px] font-semibold font-mono text-[#0F1419]">
              {wallet.clearing} clearing
            </span>
          </div>

          {/* Vibrant Enipay Green Card */}
          <div className="rounded-[20px] p-5 bg-gradient-to-br from-[#2CF28A] via-[#1EE67B] to-[#0ECF68] text-[#0B1528] shadow-[0_10px_24px_rgba(30,230,123,0.25)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0B1528]/80">{wallet.subtitle}</span>
              <span className="w-8 h-5 rounded-md bg-[#0B1528]/15 border border-[#0B1528]/10" />
            </div>

            <p className="text-[24px] sm:text-[26px] font-bold font-mono tracking-tight tabular-nums mt-2">
              {wallet.balance}
            </p>

            <div className="flex items-center justify-between mt-5 text-[11px] font-semibold">
              <span className="text-[#0B1528]/75">{wallet.rail} · Verified</span>
              <span className="tracking-tight font-bold text-sm">enipay</span>
            </div>
          </div>

          {/* Minimal Key-Value Summary */}
          <div className="space-y-2 my-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#8C95A2]">Approval rate</span>
              <span className="font-mono font-semibold text-[#0F1419]">
                {kpis.successRate.toFixed(2)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#8C95A2]">Connected PSPs</span>
              <span className="font-mono font-semibold text-[#0F1419]">
                {providers.length} active
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#8C95A2]">Currency</span>
              <span className="font-mono font-semibold text-[#0F1419]">{currency}</span>
            </div>
          </div>

          <Link
            to="/checkout"
            className="w-full py-3 rounded-full bg-[#111315] text-white text-xs font-semibold hover:bg-[#23272B] transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create payment link</span>
          </Link>
        </div>

        {/* CARD 5: Payment Volume Curve */}
        <div className="bg-white rounded-[24px] p-5 border border-black/[0.045] shadow-[0_2px_10px_rgba(15,20,25,0.03)] flex flex-col justify-between min-h-[340px]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15px] font-semibold text-[#0F1419] tracking-tight">
              Volume
            </h2>
            <div className="relative">
              <select
                aria-label="Volume period"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
                className="appearance-none pl-3 pr-7 py-1 rounded-full bg-[#F3F4F2] text-[11px] font-medium text-[#0F1419] cursor-pointer focus:outline-hidden"
              >
                <option value="today">Today</option>
                <option value="7d">7 days</option>
                <option value="30d">30 days</option>
              </select>
              <ChevronDown className="w-3 h-3 text-[#5B6470] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="h-[245px] w-full mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={volumeData} margin={{ top: 18, right: 10, left: -18, bottom: 0 }}>
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8C95A2', fontSize: 10 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8C95A2', fontSize: 10 }}
                  tickFormatter={(v) => formatCompactNaira(v)}
                />
                <Tooltip
                  cursor={{ stroke: '#E5E7EB', strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const val = Number(payload[0].value || 0);
                    return (
                      <div className="px-3 py-1.5 rounded-full bg-[#111315] text-white text-[11px] font-mono font-semibold shadow-lg">
                        {formatCompactNaira(val)}
                      </div>
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="volume"
                  stroke="#111315"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{
                    r: 5,
                    fill: '#1EE67B',
                    stroke: '#111315',
                    strokeWidth: 2,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CARD 6: Highlight Routing Insight Card (Vibrant Enipay Green) */}
        <div className="rounded-[24px] p-6 bg-gradient-to-br from-[#2DF28A] via-[#1EE67B] to-[#12D46B] text-[#0B1528] shadow-[0_10px_28px_rgba(30,230,123,0.22)] flex flex-col justify-between min-h-[340px]">
          <div>
            <h2 className="text-[26px] leading-[1.15] font-bold tracking-tight">
              Success rate
              <br />
              up by{' '}
              <span className="inline-block px-2.5 py-0.5 rounded-full border-2 border-[#0B1528] text-[22px] align-middle">
                +3.7%
              </span>
              <br />
              this week
            </h2>
          </div>

          {/* Clean Minimalist Line-Art Routing Illustration */}
          <div className="flex items-center justify-center my-4">
            <svg
              viewBox="0 0 180 86"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-44 h-20"
              aria-hidden="true"
            >
              <circle cx="28" cy="43" r="14" stroke="#0B1528" strokeWidth="2.2" />
              <path d="M23 43L27 47L34 39" stroke="#0B1528" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M42 43C68 43 72 20 98 20" stroke="#0B1528" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M42 43H98" stroke="#0B1528" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="4 4" />
              <path d="M42 43C68 43 72 66 98 66" stroke="#0B1528" strokeWidth="2.2" strokeLinecap="round" />
              <rect x="98" y="10" width="56" height="20" rx="10" stroke="#0B1528" strokeWidth="2.2" />
              <circle cx="110" cy="20" r="3.5" fill="#0B1528" />
              <line x1="120" y1="20" x2="144" y2="20" stroke="#0B1528" strokeWidth="2" strokeLinecap="round" />
              <rect x="98" y="56" width="56" height="20" rx="10" stroke="#0B1528" strokeWidth="2.2" />
              <circle cx="110" cy="66" r="3.5" fill="#0B1528" />
              <line x1="120" y1="66" x2="144" y2="66" stroke="#0B1528" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>

          <Link
            to="/routing"
            className="w-full py-3 rounded-full bg-white text-[#0B1528] text-xs font-semibold hover:bg-white/90 transition-colors text-center shadow-xs"
          >
            View routing
          </Link>
        </div>
      </div>
    </div>
  );
};
