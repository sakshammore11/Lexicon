'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import BottomNav from '@/components/ui/BottomNav';
import DifficultyBadge from '@/components/ui/DifficultyBadge';
import { Word } from '@/lib/types';
import { wordsDatabase } from '@/lib/words/database';
import { getAllWordProgress } from '@/lib/storage';
import WordCard from '@/components/word/WordCard';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Word[]>([]);
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [learnedIds, setLearnedIds] = useState<Set<string>>(new Set());
  const [favoritedIds, setFavoritedIds] = useState<Set<string>>(new Set());
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const progress = getAllWordProgress();
    setLearnedIds(new Set(Object.keys(progress).filter(id => progress[id].repetitions > 0)));
    setFavoritedIds(new Set(Object.keys(progress).filter(id => progress[id].isFavorited)));
    setSavedIds(new Set(Object.keys(progress).filter(id => progress[id].isSaved)));
    setTimeout(() => inputRef.current?.focus(), 300);
  }, []);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const q = query.toLowerCase();
    const filtered = wordsDatabase.filter(
      w => w.word.toLowerCase().includes(q) ||
           w.meaning.toLowerCase().includes(q) ||
           w.synonyms.some(s => s.toLowerCase().includes(q))
    ).slice(0, 30);
    setResults(filtered);
  }, [query]);

  return (
    <main className="min-h-dvh bg-[#080808] pb-24">
      <div className="fixed inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(79, 142, 247, 0.06) 0%, transparent 60%)' }} />
      <div className="relative z-10 max-w-md mx-auto">
        <div className="px-5 pt-14 pb-4">
          <h1 className="text-2xl font-bold text-white mb-1">Search</h1>
          <p className="text-white/40 text-sm">Explore {wordsDatabase.length}+ premium words</p>
        </div>
        <div className="px-5 mb-4">
          <div className="relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search any word..."
              className="lexicon-input pl-12 pr-10"
              id="search-input"
            />
            {query && (
              <button onClick={() => setQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30">
                ✕
              </button>
            )}
          </div>
        </div>
        <div className="px-5">
          <AnimatePresence>
            {results.length === 0 && query.trim() && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
                <div className="text-4xl mb-3">🔍</div>
                <p className="text-white/40">No results for "{query}"</p>
              </motion.div>
            )}
            {results.length === 0 && !query.trim() && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
                <div className="text-4xl mb-3">📖</div>
                <p className="text-white/40 font-medium mb-1">Search your vocabulary</p>
                <p className="text-white/25 text-sm">Find any word by name, meaning, or synonym</p>
              </motion.div>
            )}
            {results.map((word, i) => (
              <motion.div
                key={word.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => setSelectedWord(word)}
                className="glass-card rounded-2xl p-4 mb-3 cursor-pointer active:scale-[0.98] transition-transform"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="word-display text-lg font-bold text-white truncate">{word.word}</span>
                      {learnedIds.has(word.id) && <span className="text-xs text-emerald-400 font-medium">✓</span>}
                    </div>
                    <p className="text-white/50 text-xs font-mono mb-2">{word.phonetic}</p>
                    <p className="text-white/60 text-sm leading-relaxed line-clamp-2">{word.meaning}</p>
                  </div>
                  <DifficultyBadge difficulty={word.difficulty} className="flex-shrink-0" />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence>
        {selectedWord && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedWord(null)} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40" />
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="fixed inset-x-0 bottom-0 z-50 bg-[#111] rounded-t-3xl border-t border-white/[0.08] max-h-[90vh] overflow-hidden flex flex-col">
              <div className="px-5 pt-4 pb-2 border-b border-white/[0.06] flex justify-end">
                <button onClick={() => setSelectedWord(null)} className="text-white/40 text-lg">✕</button>
              </div>
              <div className="flex-1 overflow-y-auto scrollbar-hide">
                <WordCard word={selectedWord} isSaved={savedIds.has(selectedWord.id)} isFavorited={favoritedIds.has(selectedWord.id)} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <BottomNav />
    </main>
  );
}
