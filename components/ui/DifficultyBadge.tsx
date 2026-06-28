import { Difficulty } from '@/lib/types';
import { clsx } from 'clsx';

interface DifficultyBadgeProps {
  difficulty: Difficulty;
  className?: string;
}

export default function DifficultyBadge({ difficulty, className }: DifficultyBadgeProps) {
  const config = {
    beginner: { label: 'Beginner', className: 'badge-beginner' },
    intermediate: { label: 'Intermediate', className: 'badge-intermediate' },
    advanced: { label: 'Advanced', className: 'badge-advanced' },
    elite: { label: 'Elite', className: 'badge-elite' },
  };
  const { label, className: badgeClass } = config[difficulty];

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide',
        badgeClass,
        className
      )}
    >
      {label}
    </span>
  );
}
