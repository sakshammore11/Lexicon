'use client';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import GlassCard from '@/components/ui/GlassCard';
import ProgressBar from '@/components/ui/ProgressBar';
import StreakBadge from '@/components/ui/StreakBadge';
import { getOrCreateProfile, clearAllData, saveProfile } from '@/lib/storage';
import { UserProfile, LEVEL_CONFIG, getXPProgress } from '@/lib/types';

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [mounted, setMounted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    setMounted(true);
    const p = getOrCreateProfile();
    setProfile(p);
    setUsername(p.username);
  }, []);

  const handleSaveName = () => {
    if (!profile || !username.trim()) return;
    const updated = { ...profile, username: username.trim() };
    saveProfile(updated);
    setProfile(updated);
    setEditing(false);
  };

  const handleReset = () => { clearAllData(); router.push('/'); };

  if (!mounted || !profile) return null;

  const xpProgress = getXPProgress(profile.xp);
  const levelConfig = LEVEL_CONFIG[profile.level];
  const joinDate = new Date(profile.joinDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <main className="min-h-dvh bg-[#080808] pb-12">
      <div className="fixed inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(79, 142, 247, 0.06) 0%, transparent 60%)' }} />
      <div className="relative z-10 max-w-md mx-auto px-5">
        <div className="flex items-center gap-3 pt-14 pb-6">
          <Link href="/" className="text-white/40 mr-1">←</Link>
          <h1 className="text-2xl font-bold text-white">Profile</h1>
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
          <GlassCard padding="lg" glow="blue">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center text-2xl font-bold text-black flex-shrink-0">
                {profile.username[0].toUpperCase()}
              </div>
              <div className="flex-1">
                {editing ? (
                  <div className="flex gap-2">
                    <input value={username} onChange={e => setUsername(e.target.value)} className="lexicon-input text-lg font-bold py-1" autoFocus onKeyDown={e => e.key === 'Enter' && handleSaveName()} />
                    <button onClick={handleSaveName} className="text-emerald-400 font-semibold text-sm px-2">Save</button>
                    <button onClick={() => setEditing(false)} className="text-white/30 text-sm">✕</button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white">{profile.username}</h2>
                    <button onClick={() => setEditing(true)} className="text-white/30 text-sm">✎</button>
                  </div>
                )}
                <p className="text-white/40 text-sm">Member since {joinDate}</p>
              </div>
            </div>
          </GlassCard>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-4">
          <GlassCard padding="lg">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{levelConfig.icon}</span>
                <div>
                  <div className="text-white font-bold">{profile.level}</div>
                  <div className="text-white/40 text-xs">{profile.xp} XP</div>
                </div>
              </div>
              <StreakBadge streak={profile.streak} size="sm" />
            </div>
            <ProgressBar value={xpProgress.current} max={xpProgress.needed} height="sm" />
            <p className="text-white/30 text-xs mt-1">{xpProgress.current} / {xpProgress.needed} XP to next level</p>
          </GlassCard>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 gap-3 mb-4">
          <GlassCard padding="md"><div className="text-2xl font-bold text-emerald-400">{profile.wordsLearned}</div><div className="text-white/40 text-xs mt-1">Words Learned</div></GlassCard>
          <GlassCard padding="md"><div className="text-2xl font-bold text-blue-400">{profile.totalSessions}</div><div className="text-white/40 text-xs mt-1">Total Sessions</div></GlassCard>
          <GlassCard padding="md"><div className="text-2xl font-bold text-amber-400">{profile.streak}</div><div className="text-white/40 text-xs mt-1">Current Streak</div></GlassCard>
          <GlassCard padding="md"><div className="text-2xl font-bold text-purple-400">{profile.longestStreak}</div><div className="text-white/40 text-xs mt-1">Best Streak</div></GlassCard>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="space-y-3 mb-6">
          <Link href="/achievements"><GlassCard padding="md"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="text-xl">🏆</span><span className="text-white/70 font-medium">Achievements</span></div><span className="text-white/30">→</span></div></GlassCard></Link>
          <Link href="/stats"><GlassCard padding="md"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="text-xl">📊</span><span className="text-white/70 font-medium">Statistics</span></div><span className="text-white/30">→</span></div></GlassCard></Link>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          {!showResetConfirm ? (
            <button onClick={() => setShowResetConfirm(true)} className="w-full py-3 rounded-xl text-red-400/60 text-sm border border-red-500/10">Reset All Progress</button>
          ) : (
            <GlassCard padding="md" className="border border-red-500/20">
              <p className="text-white/60 text-sm mb-3 text-center">Are you sure? This cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setShowResetConfirm(false)} className="flex-1 py-2.5 rounded-xl text-white/50 bg-white/[0.06] text-sm">Cancel</button>
                <button onClick={handleReset} className="flex-1 py-2.5 rounded-xl text-red-400 bg-red-500/10 border border-red-500/20 text-sm font-semibold">Reset</button>
              </div>
            </GlassCard>
          )}
        </motion.div>
      </div>
    </main>
  );
}
