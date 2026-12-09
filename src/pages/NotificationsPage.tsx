import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  ShieldAlert,
  TrendingUp,
  Webhook,
  Landmark,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';

export const NotificationsPage: React.FC = () => {
  const { showToast } = useToast();
  const [alerts, setAlerts] = useState([
    {
      id: 'n1',
      title: 'Timeout Safety Hold: EP-2026-00102 held in PENDING',
      body: 'PSP A timed out after charge dispatch for ₦100,000. Orchestrator blocked blind retry to PSP B and queued verifyPayment() polling.',
      time: '12 mins ago',
      category: 'Safety Watchdog',
      unread: true,
      tone: 'amber',
    },
    {
      id: 'n2',
      title: 'Duplicate Webhook Safely Deduplicated (EP-PAYMENT-00106)',
      body: 'PSP B delivered transfer.completed twice for ₦1,850,000. Second delivery acknowledged with cached 200 OK; zero duplicate ledger postings.',
      time: '2 hours ago',
      category: 'Idempotency',
      unread: true,
      tone: 'teal',
    },
    {
      id: 'n3',
      title: 'Weekly Routing Lift: +3.7% Approval Rate Improvement',
      body: 'Smart routing between PSP A (card) and PSP B (NIP) increased overall conversion to 94.62% across 128,916 payments.',
      time: '5 hours ago',
      category: 'Orchestration',
      unread: false,
      tone: 'emerald',
    },
    {
      id: 'n4',
      title: 'Daily Double-Entry Reconciliation Completed (100% Matched)',
      body: 'All NGN, GBP, and USD clearing receivables matched external PSP statements with 0 kobo variance.',
      time: 'Yesterday',
      category: 'Ledger',
      unread: false,
      tone: 'emerald',
    },
  ]);

  const unreadCount = alerts.filter((a) => a.unread).length;

  const markAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, unread: false })));
    showToast('Notifications updated', 'All operational alerts marked as read.', 'info');
  };

  const getIcon = (tone: string) => {
    if (tone === 'amber') return <ShieldAlert className="w-4 h-4 text-amber-600" />;
    if (tone === 'teal') return <Webhook className="w-4 h-4 text-[#0E535B]" />;
    if (tone === 'emerald') return <TrendingUp className="w-4 h-4 text-[#109E6C]" />;
    return <Landmark className="w-4 h-4 text-[#0E535B]" />;
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <PageHeader
        title="Notifications & Watchdog Alerts"
        subtitle="Real-time alerts for stuck pending transactions, failover shifts, and daily ledger reconciliation"
        actions={
          unreadCount > 0 ? (
            <Button
              variant="outline"
              size="sm"
              onClick={markAllRead}
              icon={<CheckCheck className="w-3.5 h-3.5" />}
            >
              Mark all read ({unreadCount})
            </Button>
          ) : undefined
        }
      />

      <div className="space-y-3">
        {alerts.map((item) => (
          <Card
            key={item.id}
            padding="md"
            className={item.unread ? 'border-[#0E535B]/30 bg-white' : 'bg-[#FAFCFD]'}
          >
            <div className="flex items-start justify-between gap-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#F1F6F8] flex items-center justify-center shrink-0 mt-0.5">
                  {getIcon(item.tone)}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-bold text-[#111927] text-[13px]">{item.title}</h4>
                    <span className="px-2 py-0.5 rounded bg-[#E7F2F4] text-[#0E535B] text-[10px] font-semibold">
                      {item.category}
                    </span>
                    {item.unread && (
                      <span className="w-2 h-2 rounded-full bg-[#109E6C]" />
                    )}
                  </div>
                  <p className="text-[#52606D] mt-1 leading-relaxed">{item.body}</p>
                </div>
              </div>
              <span className="text-[11px] font-mono text-[#8292A0] shrink-0">{item.time}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
