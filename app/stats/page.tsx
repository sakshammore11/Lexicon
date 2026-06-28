'use client';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import BottomNav from '@/components/ui/BottomNav';
import GlassCard from '@/components/ui/GlassCard';
import ProgressBar from '@/components/ui/ProgressBar';
import { computeStats, getActivityMap, getOrCreateProfile } from '@/lib/storage';
import { UserStats, UserProfile, LEVEL_CONFIG, getXPProgress } from '@/lib/types';

export default function StatsPage() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activityMap, setActivityMap] = useState<Record<string, number>>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setStats(computeStats());
    setProfile(getOrCreateProfile());
    setActivityMap(getActivityMap());
  }, []);

  if (!mounted || !stats || !profile) return null;

  const xpProgress = getXPProgress(profile.xp);
  const levelConfig = LEVEL_CONFIG[profile.level];

  const today = new Date();
  const heatmapData: { date: string; count: number }[] = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    heatmapData.push({ date: dateStr, count: activityMap[dateStr] || 0 });
  }

  const getHeatmapLevel = (count: number) => {
    if (count === 0) return 0;
    if (count <= 5) return 1;
    if (count <= 15) return 2;
    if (count <= 30) return 3;
    return 4;
  };

  return (
    <main className="min-h-dvh bg-[#080808] pb-24">
      <div className="fixed inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(0, 214, 143, 0.04) 0%, transparent 60%)' }} />
      <div className="relative z-10 max-w-md mx-auto px-5">
        <div className="pt-14 pb-6">
          <h1 className="text-2xl font-bold text-white mb-1">Statistics</h1>
          <p className="text-white/40 text-sm">Your learning journey at a glance</p>
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-4">
          <GlassCard padding="lg" glow="emerald">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-4xl">{levelConfig.icon}</div>
              <div className="flex-1">
                <div className="text-white font-bold text-xl">{profile.level}</div>
                <div className="text-white/40 text-sm">{profile.xp} XP total</div>
              </div>
            </div>
            <ProgressBar value={xpProgress.current} max={xpProgress.needed} height="md" />
            <div className="flex justify-between text-xs text-white/30 mt-1">
              <span>{profile.xp} XP</span>
              <span>Next level</span>
            </div>
          </GlassCard>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 gap-3 mb-4">
          {[
            { value: stats.wordsLearned, label: 'Words Learned', icon: '📚', color: '#00d68f', id: 'stat-words' },
            { value: stats.wordsReviewed, label: 'Words Mastered', icon: '🏅', color: '#4f8ef7', id: 'stat-mastered' },
            { value: stats.currentStreak, label: 'Current Streak', icon: '🔥', color: '#f59e0b', suffix: ' days', id: 'stat-streak' },
            { value: stats.longestStreak, label: 'Best Streak', icon: '⚡', color: '#c084fc', suffix: ' days', id: 'stat-best' },
            { value: stats.averageAccuracy, label: 'Avg Accuracy', icon: '🎯', color: '#00d68f', suffix: '%', id: 'stat-acc' },
            { value: stats.totalSessions, label: 'Total Sessions', icon: '📖', color: '#4f8ef7', id: 'stat-sessions' },
          ].map(({ value, label, icon, color, suffix = '', id }) => (
            <GlassCard key={id} padding="md" id={id}>
              <div className="text-xl mb-2">{icon}</div>
              <div className="text-2xl font-bold leading-none" style={{ color }}>{value}{suffix}</div>
              <div className="text-white/40 text-xs mt-1">{label}</div>
            </GlassCard>
          ))}
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-4">
          <GlassCard padding="md">
            <h3 className="text-white/60 text-sm font-semibold uppercase tracking-widest mb-4">Activity Heatmap</h3>
            <div className="overflow-x-auto scrollbar-hide">
              <div className="flex gap-1" style={{ width: 'max-content' }}>
                {Array.from({ length: 52 }, (_, weekIdx) => (
                  <div key={weekIdx} className="flex flex-col gap-1">
                    {Array.from({ length: 7 }, (_, dayIdx) => {
                      const dataIdx = weekIdx * 7 + dayIdx;
                      const cell = heatmapData[dataIdx];
                      if (!cell) return <div key={dayIdx} className="w-3 h-3" />;
                      const level = getHeatmapLevel(cell.count);
                      return <div key={dayIdx} className={`w-3 h-3 heatmap-cell heatmap-${level} rounded-sm`} title={`${cell.date}: ${cell.count} words`} />;
                    })}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-end gap-1 mt-3">
              <span className="text-white/30 text-xs">Less</span>
              {[0,1,2,3,4].map(l => <div key={l} className={`w-3 h-3 heatmap-cell heatmap-${l} rounded-sm`} />)}
              <span className="text-white/30 text-xs">More</span>
            </div>
          </GlassCard>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <GlassCard padding="lg">
            <h3 className="text-white/60 text-sm font-semibold uppercase tracking-widest mb-4">Vocabulary Size</h3>
            <div className="flex items-end gap-4">
              <div>
                <div className="text-5xl font-bold gradient-text-emerald">{stats.wordsLearned}</div>
                <div className="text-white/40 text-sm mt-1">words in your vocabulary</div>
              </div>
              <div className="flex-1">
                <ProgressBar value={stats.wordsLearned} max={500} height="md" />
                <p className="text-white/30 text-xs mt-1">{stats.wordsLearned}/500 milestone</p>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
      <BottomNav />
    </main>
  );
}
