import React from 'react';
import { Menu, Search } from 'lucide-react';
import { PayBetaLogo } from './Sidebar';
import { useOrchestrator } from '../../context/OrchestratorContext';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

/**
 * Compact mobile-only top bar (Desktop follows the reference screenshot with direct in-canvas PageHeaders)
 */
export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { setCommandPaletteOpen } = useOrchestrator();

  return (
    <header className="lg:hidden h-14 sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-[#E6ECEF] px-4 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <button
          onClick={onOpenMobileMenu}
          className="p-2 -ml-2 rounded-lg text-[#475569] hover:text-[#111927] hover:bg-slate-100 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <PayBetaLogo />
      </div>

      <div className="flex items-center gap-2">
        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#E7F2F4] text-[#0E535B] border border-[#CBE2E6]">
          Sandbox
        </span>
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="p-2 rounded-lg text-[#475569] hover:bg-slate-100"
          aria-label="Search commands"
        >
          <Search className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
