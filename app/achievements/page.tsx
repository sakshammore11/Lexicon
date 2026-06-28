'use client';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import BottomNav from '@/components/ui/BottomNav';
import GlassCard from '@/components/ui/GlassCard';
import { ACHIEVEMENTS } from '@/lib/achievements';
import { getOrCreateProfile, computeStats } from '@/lib/storage';
import { Achievement } from '@/lib/types';
import { clsx } from 'clsx';

export default function AchievementsPage() {
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const profile = getOrCreateProfile();
    const stats = computeStats();
    const unlocked = ACHIEVEMENTS.filter(a => a.condition(stats)).map(a => a.id);
    setUnlockedIds(new Set([...profile.achievements, ...unlocked]));
  }, []);

  if (!mounted) return null;

  const unlocked = ACHIEVEMENTS.filter(a => unlockedIds.has(a.id));
  const locked = ACHIEVEMENTS.filter(a => !unlockedIds.has(a.id));

  return (
    <main className="min-h-dvh bg-[#080808] pb-24">
      <div className="fixed inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(245, 158, 11, 0.05) 0%, transparent 60%)' }} />
      <div className="relative z-10 max-w-md mx-auto px-5">
        <div className="pt-14 pb-6">
          <h1 className="text-2xl font-bold text-white mb-1">Achievements</h1>
          <p className="text-white/40 text-sm">{unlocked.length} / {ACHIEVEMENTS.length} unlocked</p>
        </div>
        <div className="mb-6">
          <div className="w-full h-2 bg-white/[0.06] rounded-full overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full" initial={{ width: 0 }} animate={{ width: `${(unlocked.length / ACHIEVEMENTS.length) * 100}%` }} transition={{ duration: 1 }} />
          </div>
          <p className="text-white/30 text-xs mt-1">{Math.round((unlocked.length / ACHIEVEMENTS.length) * 100)}% complete</p>
        </div>
        {unlocked.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xs text-white/40 uppercase tracking-widest font-semibold mb-3">Unlocked</h2>
            <div className="space-y-3">
              {unlocked.map((a, i) => <AchievementCard key={a.id} achievement={a} unlocked={true} index={i} />)}
            </div>
          </div>
        )}
        {locked.length > 0 && (
          <div>
            <h2 className="text-xs text-white/40 uppercase tracking-widest font-semibold mb-3">Locked</h2>
            <div className="space-y-3">
              {locked.map((a, i) => <AchievementCard key={a.id} achievement={a} unlocked={false} index={i} />)}
            </div>
          </div>
        )}
      </div>
      <BottomNav />
    </main>
  );
}

function AchievementCard({ achievement, unlocked, index }: { achievement: Achievement; unlocked: boolean; index: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
      <GlassCard padding="md">
        <div className="flex items-center gap-4">
          <div className={clsx('w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0', unlocked ? 'bg-amber-500/15 border border-amber-500/25' : 'bg-white/[0.04] border border-white/[0.06] grayscale opacity-40')}>
            {achievement.icon}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className={clsx('font-semibold', unlocked ? 'text-white' : 'text-white/40')}>{achievement.title}</h3>
              {unlocked && <span className="text-xs text-amber-400">✓</span>}
            </div>
            <p className={clsx('text-sm mt-0.5', unlocked ? 'text-white/50' : 'text-white/25')}>{achievement.description}</p>
          </div>
          <div className={clsx('text-right flex-shrink-0', unlocked ? 'text-amber-400' : 'text-white/20')}>
            <div className="text-sm font-bold">+{achievement.xpReward}</div>
            <div className="text-xs">XP</div>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}
