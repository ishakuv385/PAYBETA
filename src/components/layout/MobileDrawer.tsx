import React from 'react';
import { X } from 'lucide-react';
import { Sidebar } from './Sidebar';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-y-0 left-0 flex z-50 shadow-2xl">
        <Sidebar collapsed={false} onToggleCollapse={() => {}} onItemClick={onClose} />
        <button
          onClick={onClose}
          className="mt-3 ml-2 w-8 h-8 rounded-full bg-white text-slate-700 shadow-md flex items-center justify-center"
          aria-label="Close navigation drawer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
