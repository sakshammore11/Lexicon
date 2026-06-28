'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Word } from '@/lib/types';
import DifficultyBadge from '@/components/ui/DifficultyBadge';
import { clsx } from 'clsx';

interface WordCardProps {
  word: Word;
  onSave?: () => void;
  onFavorite?: () => void;
  isSaved?: boolean;
  isFavorited?: boolean;
  onContinue?: () => void;
  showContinue?: boolean;
}

type Tab = 'definition' | 'examples' | 'memory' | 'origin';

export default function WordCard({
  word,
  onSave,
  onFavorite,
  isSaved = false,
  isFavorited = false,
  onContinue,
  showContinue = false,
}: WordCardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('definition');

  const tabs: { id: Tab; label: string }[] = [
    { id: 'definition', label: 'Meaning' },
    { id: 'examples', label: 'Examples' },
    { id: 'memory', label: 'Memory' },
    { id: 'origin', label: 'Origin' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col h-full"
    >
      {/* Word Header */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="word-display text-4xl font-bold text-white mb-1"
            >
              {word.word}
            </motion.h1>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="ipa-text">{word.pronunciation}</span>
              <span className="text-white/30">·</span>
              <span className="text-white/40 text-xs font-medium">{word.phonetic}</span>
            </div>
          </div>
          <DifficultyBadge difficulty={word.difficulty} className="ml-2 mt-1 flex-shrink-0" />
        </div>

        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs font-medium text-white/30 uppercase tracking-widest">
            {word.partOfSpeech}
          </span>
          <span className="text-white/20">·</span>
          <span className="text-xs font-medium text-white/30">{word.category}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-4 border-b border-white/[0.06] gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'flex-1 py-3 text-sm font-medium transition-all duration-200',
              activeTab === tab.id ? 'tab-active' : 'tab-inactive'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-5 py-4">
        <AnimatePresence mode="wait">
          {activeTab === 'definition' && (
            <motion.div
              key="definition"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* Meaning */}
              <div>
                <p className="text-white/90 text-lg leading-relaxed font-medium">{word.meaning}</p>
              </div>

              {/* Short explanation */}
              <div className="glass rounded-xl p-4">
                <p className="text-white/65 text-sm leading-relaxed">{word.explanation}</p>
              </div>

              {/* Usage contexts */}
              <div className="space-y-3">
                <UsageRow label="Real Life" text={word.realLife} />
                <UsageRow label="Formal" text={word.formal} />
                <UsageRow label="Business" text={word.business} />
              </div>

              {/* Synonyms & Antonyms */}
              {word.synonyms.length > 0 && (
                <div>
                  <h4 className="text-xs text-white/40 uppercase tracking-widest mb-2">Synonyms</h4>
                  <div className="flex flex-wrap gap-2">
                    {word.synonyms.map((s) => (
                      <span key={s} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-medium border border-emerald-500/20">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {word.antonyms.length > 0 && (
                <div>
                  <h4 className="text-xs text-white/40 uppercase tracking-widest mb-2">Antonyms</h4>
                  <div className="flex flex-wrap gap-2">
                    {word.antonyms.map((a) => (
                      <span key={a} className="px-2.5 py-1 rounded-lg bg-red-500/10 text-red-400 text-xs font-medium border border-red-500/20">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Common mistakes */}
              {word.commonMistakes && (
                <div className="glass rounded-xl p-4 border border-amber-500/20">
                  <h4 className="text-xs text-amber-400/80 uppercase tracking-widest mb-2">⚠️ Common Mistake</h4>
                  <p className="text-white/60 text-sm">{word.commonMistakes}</p>
                </div>
              )}

              {/* Celebrity quote */}
              {word.celebrityQuote && (
                <div className="glass rounded-xl p-4 border border-blue-500/15">
                  <h4 className="text-xs text-blue-400/80 uppercase tracking-widest mb-2">💬 Quote</h4>
                  <p className="text-white/60 text-sm italic">{word.celebrityQuote}</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'examples' && (
            <motion.div
              key="examples"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {word.examples.map((example, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass rounded-xl p-4"
                >
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <p className="text-white/75 text-sm leading-relaxed">{example}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {activeTab === 'memory' && (
            <motion.div
              key="memory"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="glass rounded-2xl p-6 border border-emerald-500/15">
                <div className="text-3xl mb-3">🧠</div>
                <h3 className="text-sm text-emerald-400 font-semibold uppercase tracking-widest mb-2">Memory Trick</h3>
                <p className="text-white/75 leading-relaxed">{word.memoryTrick}</p>
              </div>
            </motion.div>
          )}

          {activeTab === 'origin' && (
            <motion.div
              key="origin"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="glass rounded-2xl p-6 border border-blue-500/15">
                <div className="text-3xl mb-3">📜</div>
                <h3 className="text-sm text-blue-400 font-semibold uppercase tracking-widest mb-2">Etymology</h3>
                <p className="text-white/75 leading-relaxed">{word.etymology}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Actions */}
      <div className="px-5 py-4 flex gap-3 border-t border-white/[0.06]">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onSave}
          className={clsx(
            'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
            isSaved
              ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
              : 'bg-white/6 text-white/50 border border-white/10'
          )}
        >
          {isSaved ? '🔖' : '📌'} Save
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onFavorite}
          className={clsx(
            'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
            isFavorited
              ? 'bg-red-500/15 text-red-400 border border-red-500/30'
              : 'bg-white/6 text-white/50 border border-white/10'
          )}
        >
          {isFavorited ? '❤️' : '🤍'} {isFavorited ? 'Liked' : 'Like'}
        </motion.button>

        {showContinue && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onContinue}
            className="ml-auto flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500/90 text-black"
          >
            Practice →
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

function UsageRow({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex gap-3">
      <span className="flex-shrink-0 text-xs font-semibold text-white/30 uppercase tracking-widest pt-0.5 w-16">{label}</span>
      <p className="text-white/60 text-sm leading-relaxed flex-1">{text}</p>
    </div>
  );
}
