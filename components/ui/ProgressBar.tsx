'use client';
import { motion } from 'motion/react';
import { clsx } from 'clsx';

interface ProgressBarProps {
  value: number; // 0-100
  max?: number;
  height?: 'xs' | 'sm' | 'md' | 'lg';
  color?: 'emerald' | 'blue' | 'gold';
  showLabel?: boolean;
  className?: string;
  animated?: boolean;
}

export default function ProgressBar({
  value,
  max = 100,
  height = 'sm',
  color = 'emerald',
  showLabel = false,
  className,
  animated = true,
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const heights = {
    xs: 'h-1',
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  const colors = {
    emerald: 'from-emerald-400 to-emerald-500',
    blue: 'from-blue-400 to-blue-500',
    gold: 'from-amber-400 to-amber-500',
  };

  return (
    <div className={clsx('w-full', className)}>
      {showLabel && (
        <div className="flex justify-between text-xs text-white/50 mb-1">
          <span>{value}</span>
          <span>{max}</span>
        </div>
      )}
      <div className={clsx('progress-bar w-full', heights[height])}>
        <motion.div
          className={clsx('progress-fill bg-gradient-to-r', colors[color])}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ height: '100%', borderRadius: '999px' }}
        />
      </div>
    </div>
  );
}
