import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  CreditCard,
  Share2,
  GitMerge,
  Server,
  Landmark,
  BarChart2,
  Smartphone,
  Code2,
  Settings,
  AlertTriangle,
  Hexagon,
} from 'lucide-react';
import { useOrchestrator } from '../../context/OrchestratorContext';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onItemClick?: () => void;
}

/**
 * Enipay Brand Mark
 */
export const EnipayMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <img
    src="/enipay-mark.png"
    alt="Enipay"
    className={`${className} object-contain select-none`}
    draggable={false}
  />
);

export const EnipayLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2">
    {compact ? (
      <EnipayMark className="w-7 h-7 shrink-0" />
    ) : (
      <img
        src="/enipay-logo.png"
        alt="Enipay"
        className="h-6 w-auto object-contain select-none"
        draggable={false}
      />
    )}
  </div>
);

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onItemClick,
}) => {
  const { transactions } = useOrchestrator();
  const navigate = useNavigate();

  const pendingHoldCount = transactions.filter(
    (t) => t.routingOutcome === 'UNKNOWN_TIMEOUT' && t.lifecycleState === 'PENDING'
  ).length;

  const primaryNav = [
    { label: 'Dashboard', to: '/home', icon: Home },
    { label: 'Payments', to: '/payments', icon: CreditCard },
    { label: 'Routing', to: '/routing', icon: Share2 },
    { label: 'Analytics', to: '/analytics', icon: BarChart2 },
    { label: 'Settlements', to: '/settlements', icon: Landmark },
    { label: 'PSPs', to: '/psps', icon: Server },
    { label: 'Checkout', to: '/checkout', icon: Smartphone },
  ];

  const secondaryNav = [
    { label: 'Orchestration', to: '/orchestration', icon: GitMerge },
    { label: 'Rules', to: '/rules', icon: Hexagon },
    {
      label: 'Errors',
      to: '/errors',
      icon: AlertTriangle,
      badge: pendingHoldCount > 0 ? pendingHoldCount : undefined,
    },
  ];

  const bottomNav = [
    { label: 'API & Docs', to: '/integrations', icon: Code2 },
    { label: 'Settings', to: '/settings', icon: Settings },
  ];

  // Desktop Slim Floating Obsidian Icon Rail (Reference Match)
  if (collapsed) {
    return (
      <div className="h-screen sticky top-0 py-3.5 pl-3.5 pr-1 flex select-none z-30">
        <aside className="w-[62px] bg-[#0F1215] text-white rounded-[26px] flex flex-col items-center justify-between py-5 shadow-[0_12px_32px_rgba(15,18,21,0.18)]">
          {/* Top Enipay Mark */}
          <div className="flex flex-col items-center gap-6 w-full">
            <button
              type="button"
              onClick={() => {
                navigate('/home');
                onItemClick?.();
              }}
              className="w-10 h-10 rounded-2xl flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
              title="Enipay Dashboard"
            >
              <EnipayMark className="w-7 h-7" />
            </button>

            {/* Primary Navigation Icons */}
            <nav className="flex flex-col items-center gap-2 w-full px-2">
              {primaryNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onItemClick}
                    title={item.label}
                    className={({ isActive }) =>
                      `group relative w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                        isActive
                          ? 'bg-white/12 text-white'
                          : 'text-white/50 hover:text-white hover:bg-white/6'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute left-0.5 w-[3px] h-5 rounded-full bg-[#1EE67B]" />
                        )}
                        <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.1 : 1.75} />
                      </>
                    )}
                  </NavLink>
                );
              })}

              {pendingHoldCount > 0 && (
                <NavLink
                  to="/errors"
                  onClick={onItemClick}
                  title={`Errors & Holds (${pendingHoldCount})`}
                  className={({ isActive }) =>
                    `group relative w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-white/12 text-white'
                        : 'text-amber-400/80 hover:text-amber-300 hover:bg-white/6'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0.5 w-[3px] h-5 rounded-full bg-[#1EE67B]" />
                      )}
                      <AlertTriangle className="w-[18px] h-[18px]" />
                      <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#1EE67B] ring-2 ring-[#0F1215]" />
                    </>
                  )}
                </NavLink>
              )}
            </nav>
          </div>

          {/* Bottom Docs & Settings */}
          <div className="flex flex-col items-center gap-2 w-full px-2">
            {bottomNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onItemClick}
                  title={item.label}
                  className={({ isActive }) =>
                    `group relative w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-white/12 text-white'
                        : 'text-white/45 hover:text-white hover:bg-white/6'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0.5 w-[3px] h-5 rounded-full bg-[#1EE67B]" />
                      )}
                      <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </aside>
      </div>
    );
  }

  // Mobile Expanded Drawer Navigation
  return (
    <aside className="w-64 h-screen bg-[#0F1215] text-white flex flex-col justify-between py-5 px-4 overflow-y-auto select-none">
      <div>
        <div className="flex items-center justify-between px-2 pb-5 mb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <EnipayMark className="w-7 h-7" />
            <div>
              <p className="text-sm font-bold tracking-tight text-white leading-none">enipay</p>
              <p className="text-[11px] text-white/50 mt-1">Acme Store · Live</p>
            </div>
          </div>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#1EE67B]/15 text-[#1EE67B]">
            Live
          </span>
        </div>

        <nav className="space-y-1">
          {[...primaryNav, ...secondaryNav].map((item) => {
            const Icon = item.icon;
            const badge: number | undefined =
              'badge' in item && typeof item.badge === 'number' ? item.badge : undefined;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onItemClick}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] transition-all ${
                    isActive
                      ? 'bg-white/12 text-white font-semibold'
                      : 'text-white/60 hover:text-white hover:bg-white/6'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 ${isActive ? 'text-[#1EE67B]' : 'text-white/50'}`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {badge !== undefined && (
                      <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-amber-400/20 text-amber-300">
                        {badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-white/10 space-y-1">
        {bottomNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onItemClick}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-colors ${
                  isActive
                    ? 'bg-white/12 text-white font-semibold'
                    : 'text-white/60 hover:text-white hover:bg-white/6'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
};
