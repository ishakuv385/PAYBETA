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
    'relative inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E535B] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.99] select-none';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 min-h-[32px]',
    md: 'text-xs sm:text-[13px] px-3.5 py-2 gap-2 min-h-[36px]',
    lg: 'text-sm font-semibold px-5 py-2.5 gap-2 min-h-[42px]',
  };

  const variantClasses = {
    primary:
      'bg-[#0E535B] text-white hover:bg-[#0B4249] shadow-2xs',
    secondary:
      'bg-[#E7F2F4] text-[#0E535B] hover:bg-[#D8EAEF] border border-[#CBE2E6]',
    outline:
      'bg-white text-[#1E293B] border border-[#DCE4E8] hover:bg-[#F8FAFB] hover:border-[#C5D2D8] shadow-2xs',
    ghost:
      'bg-transparent text-[#52606D] hover:text-[#111927] hover:bg-[#F1F5F7]',
    danger:
      'bg-[#D92D20] text-white hover:bg-[#B42318] shadow-2xs',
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
