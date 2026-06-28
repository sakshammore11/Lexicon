'use client';
import { motion } from 'motion/react';

interface StreakBadgeProps {
  streak: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function StreakBadge({ streak, size = 'md' }: StreakBadgeProps) {
  const sizes = {
    sm: { container: 'gap-1', emoji: 'text-lg', number: 'text-lg font-bold', label: 'text-xs' },
    md: { container: 'gap-1.5', emoji: 'text-2xl', number: 'text-2xl font-bold', label: 'text-xs' },
    lg: { container: 'gap-2', emoji: 'text-4xl', number: 'text-4xl font-bold', label: 'text-sm' },
  };
  const s = sizes[size];

  return (
    <div className={`flex items-center ${s.container}`}>
      <motion.span
        className={`${s.emoji} animate-streak-fire inline-block`}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
      >
        🔥
      </motion.span>
      <div>
        <div className={`${s.number} gradient-text-emerald leading-none`}>
          {streak}
        </div>
        <div className={`${s.label} text-white/40 leading-none mt-0.5`}>day streak</div>
      </div>
    </div>
  );
}
