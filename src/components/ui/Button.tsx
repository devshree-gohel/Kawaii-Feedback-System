import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'success';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  icon?: ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  icon,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles = 'btn-kawaii inline-flex items-center justify-center gap-2 font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none';

  const variants = {
    primary: 'bg-gradient-to-r from-[#E0BBE4] to-[#FFD4E5] text-white hover:from-[#D4A5D8] hover:to-[#FFC1D9]',
    secondary: 'bg-gradient-to-r from-[#B8E6FF] to-[#C1E1C1] text-gray-700 hover:from-[#A0D8FF] hover:to-[#A8D8A8]',
    ghost: 'bg-white/60 backdrop-blur-sm text-gray-700 hover:bg-white/80 border-2 border-white/80',
    success: 'bg-gradient-to-r from-[#C1E1C1] to-[#B8E6FF] text-white hover:from-[#A8D8A8] hover:to-[#A0D8FF]',
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </button>
  );
}
