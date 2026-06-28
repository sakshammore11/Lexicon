'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import BottomNav from '@/components/ui/BottomNav';
import ProgressBar from '@/components/ui/ProgressBar';
import StreakBadge from '@/components/ui/StreakBadge';
import GlassCard from '@/components/ui/GlassCard';
import { getOrCreateProfile, computeStats } from '@/lib/storage';
import { UserProfile, UserStats, LEVEL_CONFIG, getXPProgress } from '@/lib/types';
import { clsx } from 'clsx';

const MOTIVATIONAL_QUOTES = [
  "Ten minutes today will make tomorrow's conversations unforgettable.",
  "Every word you learn is another brushstroke on the canvas of your intellect.",
  "Sophisticated language isn't a mask — it's a mirror of your thinking.",
  "The most powerful tool in the world is a well-chosen word.",
  "Expand your vocabulary, expand your world.",
  "Words are the currency of thought. Invest wisely.",
  "An elite vocabulary opens doors that charisma alone cannot.",
];

function getTimeUntilMidnight(): string {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  const diff = midnight.getTime() - now.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
}

export default function HomePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [quote, setQuote] = useState('');
  const [timeLeft, setTimeLeft] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const p = getOrCreateProfile();
    const s = computeStats();
    setProfile(p);
    setStats(s);
    const randomQuote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
    setQuote(randomQuote);
    setTimeLeft(getTimeUntilMidnight());
    
    const interval = setInterval(() => setTimeLeft(getTimeUntilMidnight()), 60000);
    return () => clearInterval(interval);
  }, []);

  if (!mounted || !profile || !stats) {
    return (
      <div className="min-h-dvh bg-[#080808] flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-2xl font-serif text-emerald-400"
        >
          Lexicon
        </motion.div>
      </div>
    );
  }

  const levelConfig = LEVEL_CONFIG[profile.level];
  const xpProgress = getXPProgress(profile.xp);
  const todayWordsTarget = 10;
  const todayProgress = 0; // TODO: track from current session
  const accuracy = stats.averageAccuracy;

  return (
    <main className="min-h-dvh bg-[#080808] pb-24">
      {/* Background gradient */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 20% 0%, rgba(0, 214, 143, 0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(79, 142, 247, 0.05) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10 max-w-md mx-auto px-5">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between pt-14 pb-6"
        >
          <div>
            <h1 className="text-2xl font-bold text-white">
              Good {getGreeting()}, {profile.username} 👋
            </h1>
            <p className="text-white/40 text-sm mt-0.5">Ready to expand your vocabulary?</p>
          </div>
          <Link href="/profile" id="profile-link">
            <motion.div
              whileTap={{ scale: 0.9 }}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-black font-bold text-sm"
            >
              {profile.username[0].toUpperCase()}
            </motion.div>
          </Link>
        </motion.div>

        {/* Streak */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard padding="lg" glow="emerald" className="mb-4">
            <div className="flex items-center justify-between">
              <StreakBadge streak={profile.streak} size="lg" />
              <div className="text-right">
                <div className="text-white/40 text-xs uppercase tracking-widest mb-1">Level</div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">{levelConfig.icon}</span>
                  <span className="text-sm font-semibold text-white">{profile.level}</span>
                </div>
                <div className="mt-2">
                  <ProgressBar value={xpProgress.current} max={xpProgress.needed} height="xs" className="w-24" />
                  <p className="text-white/30 text-xs mt-1">{profile.xp} XP</p>
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="grid grid-cols-2 gap-3 mb-4"
        >
          <StatCard
            icon="📚"
            value={stats.wordsLearned}
            label="Words Learned"
            color="emerald"
            id="stat-words-learned"
          />
          <StatCard
            icon="🎯"
            value={`${accuracy}%`}
            label="Accuracy"
            color="blue"
            id="stat-accuracy"
          />
          <StatCard
            icon="⏱️"
            value={timeLeft}
            label="Time Left Today"
            color="gold"
            id="stat-time-left"
          />
          <StatCard
            icon="📊"
            value={todayProgress}
            label={`Today's Progress`}
            color="emerald"
            suffix={`/${todayWordsTarget}`}
            id="stat-today-progress"
          />
        </motion.div>

        {/* Today's Progress Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GlassCard padding="md" className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white/60 text-sm font-medium">Today's Session</span>
              <span className="text-white/40 text-xs">{todayProgress}/{todayWordsTarget} words</span>
            </div>
            <ProgressBar value={todayProgress} max={todayWordsTarget} height="md" />
            <p className="text-white/30 text-xs mt-2">~10 minutes · {todayWordsTarget - todayProgress} words remaining</p>
          </GlassCard>
        </motion.div>

        {/* Motivational Quote */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="mb-6"
        >
          <p className="text-white/30 text-sm italic text-center leading-relaxed px-2">
            "{quote}"
          </p>
        </motion.div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-6"
        >
          <Link href="/session" id="start-session-btn">
            <motion.div
              whileTap={{ scale: 0.97 }}
              whileHover={{ scale: 1.02 }}
              className="relative w-full h-16 rounded-2xl overflow-hidden animate-pulse-glow cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #00d68f 0%, #059669 100%)',
              }}
            >
              {/* Shimmer effect */}
              <div className="absolute inset-0 animate-shimmer" />
              <div className="relative z-10 flex items-center justify-center h-full gap-3">
                <span className="text-xl">⚡</span>
                <span className="text-black font-bold text-lg">
                  {todayProgress > 0 ? 'Continue Session' : "Start Today's Session"}
                </span>
              </div>
            </motion.div>
          </Link>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="grid grid-cols-3 gap-3 mb-6"
        >
          <QuickAction href="/favorites" icon="❤️" label="Favorites" id="quick-favorites" />
          <QuickAction href="/review" icon="🔄" label="Review" id="quick-review" />
          <QuickAction href="/achievements" icon="🏆" label="Achievements" id="quick-achievements" />
        </motion.div>

        {/* Word of the Day teaser */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <GlassCard padding="lg" className="border border-white/[0.05]">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs text-white/40 uppercase tracking-widest font-semibold">Word of the Day</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="word-display text-2xl font-bold text-white">Perspicacious</h3>
                <p className="text-white/40 text-xs mt-0.5 font-mono">/ˌpɜːspɪˈkeɪʃəs/</p>
                <p className="text-white/50 text-sm mt-2">Having a ready insight into things; shrewd.</p>
              </div>
              <Link href="/session" className="flex-shrink-0 ml-4">
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg"
                >
                  →
                </motion.div>
              </Link>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      <BottomNav />
    </main>
  );
}

function StatCard({
  icon,
  value,
  label,
  color,
  suffix,
  id,
}: {
  icon: string;
  value: string | number;
  label: string;
  color: 'emerald' | 'blue' | 'gold';
  suffix?: string;
  id?: string;
}) {
  const colors = {
    emerald: 'text-emerald-400',
    blue: 'text-blue-400',
    gold: 'text-amber-400',
  };

  return (
    <GlassCard padding="md" id={id}>
      <div className="text-xl mb-2">{icon}</div>
      <div className={clsx('text-2xl font-bold leading-none', colors[color])}>
        {value}
        {suffix && <span className="text-white/30 text-base font-normal">{suffix}</span>}
      </div>
      <div className="text-white/40 text-xs mt-1">{label}</div>
    </GlassCard>
  );
}

function QuickAction({ href, icon, label, id }: { href: string; icon: string; label: string; id?: string }) {
  return (
    <Link href={href} id={id}>
      <motion.div
        whileTap={{ scale: 0.92 }}
        className="glass-card rounded-2xl p-3 text-center active:bg-white/8 transition-colors"
      >
        <div className="text-xl mb-1">{icon}</div>
        <div className="text-white/50 text-xs font-medium">{label}</div>
      </motion.div>
    </Link>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}
