import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Home,
  CreditCard,
  Share2,
  GitMerge,
  Hexagon,
  Server,
  Landmark,
  AlertTriangle,
  Code2,
  Smartphone,
  ShieldAlert,
  ArrowRight,
  Plus,
  RefreshCw,
  Clock,
  X,
} from 'lucide-react';
import { useOrchestrator } from '../../context/OrchestratorContext';
import { useToast } from '../ui/Toast';

export const CommandPalette: React.FC = () => {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    isFailoverActive,
    triggerFailoverSimulation,
    resetFailover,
    addSimulatedTransaction,
  } = useOrchestrator();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
      if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  useEffect(() => {
    if (commandPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
      setSelectedIndex(0);
    }
  }, [commandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  const closeAndGo = (path: string) => {
    navigate(path);
    setCommandPaletteOpen(false);
  };

  const actions = [
    {
      id: 'nav-routing',
      category: 'Navigation',
      label: 'Go to Payment Routing (Flagship View)',
      icon: Share2,
      run: () => closeAndGo('/routing'),
    },
    {
      id: 'nav-home',
      category: 'Navigation',
      label: 'Go to Home Overview',
      icon: Home,
      run: () => closeAndGo('/home'),
    },
    {
      id: 'nav-payments',
      category: 'Navigation',
      label: 'Go to Payments & Lifecycle Explorer',
      icon: CreditCard,
      run: () => closeAndGo('/payments'),
    },
    {
      id: 'nav-orchestration',
      category: 'Navigation',
      label: 'Go to Orchestration & Cross-Border FX Engines',
      icon: GitMerge,
      run: () => closeAndGo('/orchestration'),
    },
    {
      id: 'nav-rules',
      category: 'Navigation',
      label: 'Go to Routing Rules & Safety Policies',
      icon: Hexagon,
      run: () => closeAndGo('/rules'),
    },
    {
      id: 'nav-psps',
      category: 'Navigation',
      label: 'Go to PSP Adapters (PSP A–D)',
      icon: Server,
      run: () => closeAndGo('/psps'),
    },
    {
      id: 'nav-settlements',
      category: 'Navigation',
      label: 'Go to Settlements & Double-Entry Ledger',
      icon: Landmark,
      run: () => closeAndGo('/settlements'),
    },
    {
      id: 'nav-errors',
      category: 'Navigation',
      label: 'Go to Errors, Timeout Holds & Webhook Inbox',
      icon: AlertTriangle,
      run: () => closeAndGo('/errors'),
    },
    {
      id: 'nav-checkout',
      category: 'Navigation',
      label: 'Open Interactive Checkout Simulator',
      icon: Smartphone,
      run: () => closeAndGo('/checkout'),
    },
    {
      id: 'nav-api',
      category: 'Navigation',
      label: 'Open API & PaymentProvider Interface Docs',
      icon: Code2,
      run: () => closeAndGo('/integrations'),
    },
    {
      id: 'sim-new-tx',
      category: 'Live Simulation',
      label: 'Simulate Successful NGN Payment + Ledger Entry',
      icon: Plus,
      badge: 'Live Event',
      run: () => {
        const tx = addSimulatedTransaction();
        showToast(
          'Payment Orchestrated',
          `${tx.reference} routed via ${tx.provider} · Ledger balanced in kobo`,
          'success'
        );
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'sim-timeout-hold',
      category: 'Live Simulation',
      label: 'Simulate Provider Timeout (Safe PENDING Hold — No Blind Retry)',
      icon: Clock,
      badge: 'Safety Rule',
      run: () => {
        const tx = addSimulatedTransaction({
          amount: 100000,
          routingOutcome: 'UNKNOWN_TIMEOUT',
          provider: 'PSP A',
          pspCode: 'A',
        });
        showToast(
          'Safety Hold Triggered',
          `${tx.reference} held in PENDING for verification — blocked duplicate retry to PSP B`,
          'warning'
        );
        setCommandPaletteOpen(false);
        navigate('/errors');
      },
    },
    {
      id: 'sim-failover',
      category: 'Live Simulation',
      label: isFailoverActive
        ? 'Restore PSP A Health to Normal'
        : 'Simulate PSP A Outage & Safe Failover to PSP B',
      icon: isFailoverActive ? RefreshCw : ShieldAlert,
      badge: isFailoverActive ? 'Restore' : 'Failover',
      run: () => {
        if (isFailoverActive) {
          resetFailover();
          showToast('PSP A Restored', 'Primary card rail returned to 96.31% health.', 'info');
        } else {
          triggerFailoverSimulation();
          showToast(
            'Safe Failover Active',
            'Confirmed failures on PSP A automatically rerouting to PSP B.',
            'warning'
          );
        }
        setCommandPaletteOpen(false);
      },
    },
  ];

  const filtered = actions.filter(
    (act) =>
      act.label.toLowerCase().includes(query.toLowerCase()) ||
      act.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (filtered.length || 1)) % (filtered.length || 1));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].run();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-24 px-4 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs transition-opacity"
        onClick={() => setCommandPaletteOpen(false)}
      />

      <div className="relative w-full max-w-xl bg-white rounded-2xl border border-[#E2E8EC] shadow-2xl overflow-hidden z-10 text-[#111927]">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#EEF3F5] bg-[#FAFCFD]">
          <Search className="w-4 h-4 text-[#0E535B] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Jump to view or trigger simulation (e.g. routing, ledger, timeout, failover)..."
            className="w-full bg-transparent text-xs sm:text-sm font-medium focus:outline-hidden placeholder:text-[#8292A0] text-[#111927]"
          />
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-mono text-[#64748B] bg-[#EEF3F5] rounded">
            ESC
          </kbd>
          <button
            onClick={() => setCommandPaletteOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#64748B]">
              No matching commands or views for "{query}".
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={item.run}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#E7F2F4] text-[#0E535B]'
                      : 'text-[#334155] hover:bg-[#F6F8F9]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#0E535B] text-white'
                          : 'bg-[#F1F5F7] text-[#52606D]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <span className="font-semibold block truncate">{item.label}</span>
                      <span className="text-[10px] text-[#64748B] uppercase tracking-wider font-mono">
                        {item.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.badge && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-white text-[#0E535B] border border-[#CBE2E6]">
                        {item.badge}
                      </span>
                    )}
                    <ArrowRight
                      className={`w-3.5 h-3.5 ${
                        isSelected ? 'text-[#0E535B]' : 'text-slate-300'
                      }`}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
