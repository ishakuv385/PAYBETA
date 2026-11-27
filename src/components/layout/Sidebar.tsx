import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  CreditCard,
  Share2,
  GitMerge,
  Hexagon,
  Server,
  BarChart2,
  Landmark,
  AlertTriangle,
  Bell,
  Settings,
  ChevronRight,
  ChevronLeft,
  Code2,
  Smartphone,
  Search,
  Layers,
} from 'lucide-react';
import { useOrchestrator } from '../../context/OrchestratorContext';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onItemClick?: () => void;
}

/**
 * Geometric Hexagonal Cube Mark (inspired by the reference screenshot's crisp white hex-cube icon)
 */
export const PayBetaHexMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M18 3.5L30.5 10.7V25.3L18 32.5L5.5 25.3V10.7L18 3.5Z"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M18 10.5L24.8 14.4V22.2L18 26.1L11.2 22.2V14.4L18 10.5Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M18 3.5V10.5M30.5 10.7L24.8 14.4M30.5 25.3L24.8 22.2M18 32.5V26.1M5.5 25.3L11.2 22.2M5.5 10.7L11.2 14.4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeOpacity="0.55"
    />
  </svg>
);

export const PayBetaLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5">
    <div className="w-8 h-8 rounded-lg bg-[#0E535B] flex items-center justify-center text-white shrink-0">
      <PayBetaHexMark className="w-5 h-5" />
    </div>
    {!compact && (
      <div className="flex items-center gap-1.5">
        <span className="text-[15px] font-bold tracking-tight text-[#111927]">PayBeta</span>
        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#E7F2F4] text-[#0E535B]">
          OS
        </span>
      </div>
    )}
  </div>
);

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  onItemClick,
}) => {
  const { transactions, setCommandPaletteOpen } = useOrchestrator();
  const location = useLocation();
  const navigate = useNavigate();

  const pendingHoldCount = transactions.filter(
    (t) => t.routingOutcome === 'UNKNOWN_TIMEOUT' && t.lifecycleState === 'PENDING'
  ).length;

  const navItems = [
    { label: 'Home', to: '/home', icon: Home },
    { label: 'Payments', to: '/payments', icon: CreditCard },
    { label: 'Routing', to: '/routing', icon: Share2 },
    { label: 'Orchestration', to: '/orchestration', icon: GitMerge },
    { label: 'Rules', to: '/rules', icon: Hexagon },
    { label: 'PSPs', to: '/psps', icon: Server },
    { label: 'Analytics', to: '/analytics', icon: BarChart2 },
    { label: 'Settlements', to: '/settlements', icon: Landmark },
    {
      label: 'Errors',
      to: '/errors',
      icon: AlertTriangle,
      badge: pendingHoldCount > 0 ? pendingHoldCount : undefined,
    },
    { label: 'Notifications', to: '/notifications', icon: Bell },
    { label: 'Settings', to: '/settings', icon: Settings },
  ];

  const isDevToolsRoute =
    location.pathname === '/checkout' || location.pathname === '/integrations';

  return (
    <div className="h-screen sticky top-0 flex select-none z-30">
      {/* TIER 1: Far-left Deep Petrol-Teal Icon Rail (Reference Image Match) */}
      <div className="w-14 bg-gradient-to-b from-[#0E565F] to-[#0A3E45] text-white flex flex-col items-center justify-between py-4 shrink-0 shadow-[inset_-1px_0_0_rgba(255,255,255,0.08)]">
        {/* Top Hexagonal Emblem + Mode Switchers */}
        <div className="flex flex-col items-center gap-5 w-full">
          <button
            type="button"
            onClick={() => {
              navigate('/routing');
              onItemClick?.();
            }}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="PayBeta Payment Orchestration"
          >
            <PayBetaHexMark className="w-7 h-7" />
          </button>

          <div className="w-6 h-px bg-white/15" />

          {/* Workspace Surface Shortcuts */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigate('/routing');
                onItemClick?.();
              }}
              title="Orchestration Console"
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                !isDevToolsRoute
                  ? 'bg-white/18 text-white shadow-xs'
                  : 'text-white/65 hover:text-white hover:bg-white/10'
              }`}
            >
              <Layers className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                navigate('/checkout');
                onItemClick?.();
              }}
              title="Customer Checkout Simulator"
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                location.pathname === '/checkout'
                  ? 'bg-white/18 text-white shadow-xs'
                  : 'text-white/65 hover:text-white hover:bg-white/10'
              }`}
            >
              <Smartphone className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                navigate('/integrations');
                onItemClick?.();
              }}
              title="API & Provider Adapters"
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                location.pathname === '/integrations'
                  ? 'bg-white/18 text-white shadow-xs'
                  : 'text-white/65 hover:text-white hover:bg-white/10'
              }`}
            >
              <Code2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              title="Command Palette (Ctrl+K / ⌘K)"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom User Avatar + Collapse Chevron (Reference Image Match) */}
        <div className="flex flex-col items-center gap-3.5">
          <button
            type="button"
            onClick={() => {
              navigate('/settings');
              onItemClick?.();
            }}
            title="Acme Store Nigeria · Sandbox Merchant"
            className="relative w-8 h-8 rounded-full ring-2 ring-white/30 overflow-hidden bg-[#E7F2F4] flex items-center justify-center cursor-pointer hover:ring-white/60 transition-all"
          >
            {/* Clean vector portrait avatar */}
            <svg viewBox="0 0 36 36" className="w-full h-full">
              <rect width="36" height="36" fill="#D5E8EB" />
              <circle cx="18" cy="13.5" r="6" fill="#1F3A3D" />
              <path
                d="M7 33C7 26.8 11.9 22.5 18 22.5C24.1 22.5 29 26.8 29 33"
                fill="#0E535B"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title={collapsed ? 'Expand navigation menu' : 'Collapse navigation menu'}
            aria-label={collapsed ? 'Expand navigation menu' : 'Collapse navigation menu'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* TIER 2: Clean White Navigation Sidebar (Reference Image Match) */}
      {!collapsed && (
        <aside className="w-52 bg-white border-r border-[#E6ECEF] flex flex-col justify-between py-5 px-3 overflow-y-auto">
          <div>
            {/* Subtle Brand / Workspace Identifier */}
            <div className="px-3 pb-4 mb-2 border-b border-[#F0F4F6] flex items-center justify-between">
              <div>
                <p className="text-[13px] font-bold text-[#111927] tracking-tight leading-none">
                  PayBeta
                </p>
                <p className="text-[11px] text-[#64748B] mt-1">Acme Store · NGN / FX</p>
              </div>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#E7F2F4] text-[#0E535B]">
                Sim
              </span>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onItemClick}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] transition-all ${
                        isActive
                          ? 'bg-[#E7F2F4] text-[#0E535B] font-semibold'
                          : 'text-[#475569] font-medium hover:text-[#111927] hover:bg-[#F6F8F9]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-[#0E535B]' : 'text-[#64748B]'
                            }`}
                          />
                          <span>{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-amber-100 text-amber-800">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Developer & Checkout Quick Links at bottom */}
          <div className="pt-3 border-t border-[#F0F4F6] space-y-1">
            <NavLink
              to="/checkout"
              onClick={onItemClick}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-colors ${
                  isActive
                    ? 'bg-[#E7F2F4] text-[#0E535B] font-semibold'
                    : 'text-[#64748B] hover:text-[#111927] hover:bg-[#F6F8F9]'
                }`
              }
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>Checkout Preview</span>
            </NavLink>
            <NavLink
              to="/integrations"
              onClick={onItemClick}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-colors ${
                  isActive
                    ? 'bg-[#E7F2F4] text-[#0E535B] font-semibold'
                    : 'text-[#64748B] hover:text-[#111927] hover:bg-[#F6F8F9]'
                }`
              }
            >
              <Code2 className="w-3.5 h-3.5 shrink-0" />
              <span>API & PSP Adapters</span>
            </NavLink>
          </div>
        </aside>
      )}
    </div>
  );
};
