'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import BottomNav from '@/components/ui/BottomNav';
import DifficultyBadge from '@/components/ui/DifficultyBadge';
import { Word } from '@/lib/types';
import { wordsDatabase } from '@/lib/words/database';
import { getAllWordProgress, toggleFavorite, toggleSaved } from '@/lib/storage';
import WordCard from '@/components/word/WordCard';
import { clsx } from 'clsx';

type TabType = 'favorites' | 'saved';

export default function FavoritesPage() {
  const [tab, setTab] = useState<TabType>('favorites');
  const [favoritedWords, setFavoritedWords] = useState<Word[]>([]);
  const [savedWords, setSavedWords] = useState<Word[]>([]);
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const loadWords = () => {
    const progress = getAllWordProgress();
    const fIds = new Set(Object.keys(progress).filter(id => progress[id].isFavorited));
    const sIds = new Set(Object.keys(progress).filter(id => progress[id].isSaved));
    setFavIds(fIds);
    setSavedIds(sIds);
    setFavoritedWords(wordsDatabase.filter(w => fIds.has(w.id)));
    setSavedWords(wordsDatabase.filter(w => sIds.has(w.id)));
  };

  useEffect(() => { loadWords(); }, []);

  const displayWords = tab === 'favorites' ? favoritedWords : savedWords;

  return (
    <main className="min-h-dvh bg-[#080808] pb-24">
      <div className="fixed inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(239, 68, 68, 0.05) 0%, transparent 60%)' }} />
      <div className="relative z-10 max-w-md mx-auto">
        <div className="px-5 pt-14 pb-4">
          <h1 className="text-2xl font-bold text-white mb-1">My Words</h1>
          <p className="text-white/40 text-sm">Your personal vocabulary collection</p>
        </div>
        <div className="flex px-5 gap-3 mb-6">
          {(['favorites', 'saved'] as TabType[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={clsx(
                'flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200',
                tab === t ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'text-white/40 bg-white/[0.04] border border-white/[0.06]'
              )}
            >
              {t === 'favorites' ? `❤️ Favorites (${favoritedWords.length})` : `🔖 Saved (${savedWords.length})`}
            </button>
          ))}
        </div>
        <div className="px-5">
          <AnimatePresence>
            {displayWords.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
                <div className="text-5xl mb-4">{tab === 'favorites' ? '❤️' : '🔖'}</div>
                <p className="text-white/40 font-medium mb-1">No {tab === 'favorites' ? 'favorites' : 'saved words'} yet</p>
                <p className="text-white/25 text-sm">{tab === 'favorites' ? 'Heart words you love during sessions' : 'Bookmark words to review later'}</p>
              </motion.div>
            ) : (
              displayWords.map((word, i) => (
                <motion.div key={word.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} onClick={() => setSelectedWord(word)} className="glass-card rounded-2xl p-4 mb-3 cursor-pointer active:scale-[0.98] transition-transform">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="word-display text-xl font-bold text-white mb-1">{word.word}</h3>
                      <p className="text-white/30 text-xs font-mono mb-2">{word.phonetic}</p>
                      <p className="text-white/60 text-sm leading-relaxed">{word.meaning}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <DifficultyBadge difficulty={word.difficulty} />
                      <span className="text-lg">{tab === 'favorites' ? '❤️' : '🔖'}</span>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence>
        {selectedWord && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedWord(null)} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40" />
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="fixed inset-x-0 bottom-0 z-50 bg-[#111] rounded-t-3xl border-t border-white/[0.08] max-h-[90vh] overflow-hidden flex flex-col">
              <div className="px-5 pt-4 pb-2 border-b border-white/[0.06] flex justify-end">
                <button onClick={() => setSelectedWord(null)} className="text-white/40">✕</button>
              </div>
              <div className="flex-1 overflow-y-auto scrollbar-hide">
                <WordCard word={selectedWord} isFavorited={favIds.has(selectedWord.id)} isSaved={savedIds.has(selectedWord.id)} onFavorite={() => { toggleFavorite(selectedWord.id); loadWords(); }} onSave={() => { toggleSaved(selectedWord.id); loadWords(); }} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <BottomNav />
    </main>
  );
}
