import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  ShieldCheck,
  RotateCcw,
  Lock,
} from 'lucide-react';
import { TransactionStatus, LifecycleState, CaptureState, SettlementState } from '../../types';

interface BadgeProps {
  status:
    | TransactionStatus
    | LifecycleState
    | CaptureState
    | SettlementState
    | 'active'
    | 'standby'
    | 'simulated'
    | 'maintenance'
    | 'degraded';
  label?: string;
  size?: 'sm' | 'md';
  dotOnly?: boolean;
}

export const StatusBadge: React.FC<BadgeProps> = ({
  status,
  label,
  size = 'sm',
  dotOnly = false,
}) => {
  const configs: Record<
    string,
    {
      icon: React.ReactNode;
      text: string;
      bg: string;
      color: string;
      border: string;
      dot: string;
    }
  > = {
    successful: {
      icon: <CheckCircle2 className="w-3 h-3" />,
      text: label || 'Succeeded',
      bg: 'bg-[#ECFDF5]',
      color: 'text-[#067647] font-medium',
      border: 'border-[#ABEFC6]',
      dot: 'bg-[#109E6C]',
    },
    SUCCEEDED: {
      icon: <CheckCircle2 className="w-3 h-3" />,
      text: label || 'SUCCEEDED',
      bg: 'bg-[#ECFDF5]',
      color: 'text-[#067647] font-semibold',
      border: 'border-[#ABEFC6]',
      dot: 'bg-[#109E6C]',
    },
    AUTHORIZED: {
      icon: <Lock className="w-3 h-3" />,
      text: label || 'AUTHORIZED',
      bg: 'bg-[#EFF8FF]',
      color: 'text-[#175CD3] font-semibold',
      border: 'border-[#B2DDFF]',
      dot: 'bg-[#2E90FA]',
    },
    PROCESSING: {
      icon: <Clock className="w-3 h-3" />,
      text: label || 'PROCESSING',
      bg: 'bg-[#F0F9FF]',
      color: 'text-[#026AA2] font-semibold',
      border: 'border-[#B9E6FE]',
      dot: 'bg-[#0BA5EC]',
    },
    CREATED: {
      icon: <Clock className="w-3 h-3" />,
      text: label || 'CREATED',
      bg: 'bg-slate-100',
      color: 'text-slate-700 font-medium',
      border: 'border-slate-200',
      dot: 'bg-slate-400',
    },
    pending: {
      icon: <Clock className="w-3 h-3" />,
      text: label || 'Pending Verify',
      bg: 'bg-[#FFFAEB]',
      color: 'text-[#B54708] font-medium',
      border: 'border-[#FEDF89]',
      dot: 'bg-[#F79009]',
    },
    PENDING: {
      icon: <AlertCircle className="w-3 h-3" />,
      text: label || 'PENDING (HOLD)',
      bg: 'bg-[#FFFAEB]',
      color: 'text-[#B54708] font-semibold',
      border: 'border-[#FEDF89]',
      dot: 'bg-[#F79009]',
    },
    failed: {
      icon: <XCircle className="w-3 h-3" />,
      text: label || 'Failed',
      bg: 'bg-[#FEF3F2]',
      color: 'text-[#B42318] font-medium',
      border: 'border-[#FECDCA]',
      dot: 'bg-[#F04438]',
    },
    FAILED: {
      icon: <XCircle className="w-3 h-3" />,
      text: label || 'FAILED',
      bg: 'bg-[#FEF3F2]',
      color: 'text-[#B42318] font-semibold',
      border: 'border-[#FECDCA]',
      dot: 'bg-[#F04438]',
    },
    REVERSED: {
      icon: <RotateCcw className="w-3 h-3" />,
      text: label || 'REVERSED',
      bg: 'bg-[#F4F3FF]',
      color: 'text-[#5925DC] font-semibold',
      border: 'border-[#D9D6FE]',
      dot: 'bg-[#7A5AF8]',
    },
    SETTLED: {
      icon: <CheckCircle2 className="w-3 h-3" />,
      text: label || 'Settled',
      bg: 'bg-[#ECFDF5]',
      color: 'text-[#067647] font-medium',
      border: 'border-[#ABEFC6]',
      dot: 'bg-[#109E6C]',
    },
    CLEARING: {
      icon: <Clock className="w-3 h-3" />,
      text: label || 'Clearing',
      bg: 'bg-[#E6F4F7]',
      color: 'text-[#0E535B] font-medium',
      border: 'border-[#CBE5EA]',
      dot: 'bg-[#0E535B]',
    },
    UNSETTLED: {
      icon: <Clock className="w-3 h-3" />,
      text: label || 'Unsettled',
      bg: 'bg-slate-100',
      color: 'text-slate-600 font-medium',
      border: 'border-slate-200',
      dot: 'bg-slate-400',
    },
    CAPTURED: {
      icon: <CheckCircle2 className="w-3 h-3" />,
      text: label || 'Captured',
      bg: 'bg-[#ECFDF5]',
      color: 'text-[#067647] font-medium',
      border: 'border-[#ABEFC6]',
      dot: 'bg-[#109E6C]',
    },
    MANUAL_HOLD: {
      icon: <Lock className="w-3 h-3" />,
      text: label || 'Auth Hold',
      bg: 'bg-[#EFF8FF]',
      color: 'text-[#175CD3] font-medium',
      border: 'border-[#B2DDFF]',
      dot: 'bg-[#2E90FA]',
    },
    NOT_CAPTURED: {
      icon: <Clock className="w-3 h-3" />,
      text: label || 'Uncaptured',
      bg: 'bg-slate-100',
      color: 'text-slate-600 font-medium',
      border: 'border-slate-200',
      dot: 'bg-slate-400',
    },
    active: {
      icon: null,
      text: label || 'Active',
      bg: 'bg-[#ECFDF5]',
      color: 'text-[#067647] font-semibold',
      border: 'border-[#ABEFC6]',
      dot: 'bg-[#109E6C]',
    },
    standby: {
      icon: null,
      text: label || 'Standby',
      bg: 'bg-slate-100',
      color: 'text-slate-600 font-medium',
      border: 'border-slate-200',
      dot: 'bg-slate-400',
    },
    degraded: {
      icon: <AlertCircle className="w-3 h-3" />,
      text: label || 'Degraded',
      bg: 'bg-[#FFFAEB]',
      color: 'text-[#B54708] font-semibold',
      border: 'border-[#FEDF89]',
      dot: 'bg-[#F79009]',
    },
    simulated: {
      icon: <ShieldCheck className="w-3 h-3" />,
      text: label || 'Sandbox',
      bg: 'bg-[#E7F2F4]',
      color: 'text-[#0E535B] font-medium',
      border: 'border-[#CBE2E6]',
      dot: 'bg-[#0E535B]',
    },
  };

  const current = configs[status] || configs.pending;

  if (dotOnly) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111927]">
        <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
        <span className={status === 'active' ? 'text-[#109E6C] font-semibold' : 'text-slate-600'}>
          {current.text}
        </span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${current.bg} ${current.color} ${current.border} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } whitespace-nowrap shrink-0`}
    >
      {current.icon ? (
        current.icon
      ) : (
        <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
      )}
      <span>{current.text}</span>
    </span>
  );
};
