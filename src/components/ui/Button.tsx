import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  className = '',
  disabled,
  loading = false,
  ...props
}) => {
  const baseClasses =
    'relative inline-flex items-center justify-center font-medium rounded-full transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.985] select-none';

  const sizeClasses = {
    sm: 'text-xs px-3.5 py-1.5 gap-1.5 min-h-[32px]',
    md: 'text-xs sm:text-[13px] px-4 py-2 gap-2 min-h-[38px]',
    lg: 'text-sm font-semibold px-5 py-2.5 gap-2 min-h-[44px]',
  };

  const variantClasses = {
    primary:
      'bg-[#111315] text-white hover:bg-[#23272B] shadow-xs',
    secondary:
      'bg-[#E8FBF0] text-[#0B1528] hover:bg-[#D4F7E2] border border-[#BDEFD1]',
    outline:
      'bg-white text-[#111315] border border-[#E2E6E1] hover:bg-[#F7F8F6] hover:border-[#CFD5CE]',
    ghost:
      'bg-transparent text-[#5B6470] hover:text-[#111315] hover:bg-[#F1F3EF]',
    danger:
      'bg-[#D92D20] text-white hover:bg-[#B42318] shadow-xs',
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
      ) : (
        icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>
      )}
      <span>{children}</span>
      {!loading && icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
    </button>
  );
};
