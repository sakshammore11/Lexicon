import { ReactNode } from 'react';
import { clsx } from 'clsx';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  glow?: 'none' | 'emerald' | 'blue';
  id?: string;
}

export default function GlassCard({
  children,
  className,
  onClick,
  padding = 'md',
  glow = 'none',
  id,
}: GlassCardProps) {
  const paddings = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  const glows = {
    none: '',
    emerald: 'shadow-lg shadow-emerald-500/10',
    blue: 'shadow-lg shadow-blue-500/10',
  };

  return (
    <div
      id={id}
      onClick={onClick}
      className={clsx(
        'glass-card rounded-2xl',
        paddings[padding],
        glows[glow],
        onClick && 'cursor-pointer active:scale-[0.98] transition-transform duration-100',
        className
      )}
    >
      {children}
    </div>
  );
}
