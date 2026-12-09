import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'md',
  hoverable = false,
  ...props
}) => {
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };

  return (
    <div
      className={`relative bg-white rounded-[24px] border border-black/[0.045] shadow-[0_2px_10px_rgba(15,20,25,0.03)] transition-all duration-150 ${
        hoverable
          ? 'hover:border-black/[0.09] hover:shadow-[0_8px_24px_rgba(15,20,25,0.06)] cursor-pointer'
          : ''
      } ${paddingClasses[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  badge?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, badge, className = '' }) => (
  <div className={`flex items-center justify-between gap-3 mb-4 ${className}`}>
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <h3 className="text-[15px] font-semibold text-[#111927] tracking-tight">
          {title}
        </h3>
        {badge && <div>{badge}</div>}
      </div>
      {subtitle && (
        <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);
