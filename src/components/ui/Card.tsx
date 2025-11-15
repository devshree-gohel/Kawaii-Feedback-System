import { ReactNode, MouseEventHandler } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  floating?: boolean;
  glow?: boolean;
  onClick?: MouseEventHandler<HTMLDivElement>;
}

export default function Card({ children, className = '', floating = false, glow = false, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        glass-card rounded-[24px] p-6 transition-all duration-300
        ${floating ? 'floating-animation' : ''}
        ${glow ? 'pulse-glow' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
