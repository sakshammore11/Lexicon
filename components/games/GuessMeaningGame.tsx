'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Word } from '@/lib/types';
import { clsx } from 'clsx';
import { generateWrongOptions } from '@/lib/session';

interface GuessMeaningGameProps {
  word: Word;
  onAnswer: (correct: boolean) => void;
  isAnswered: boolean;
  isCorrect: boolean | null;
}

export default function GuessMeaningGame({ word, onAnswer, isAnswered, isCorrect }: GuessMeaningGameProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [correctIndex, setCorrectIndex] = useState(0);

  useEffect(() => {
    const wrongOptions = generateWrongOptions(word, 'meaning', 3);
    const allOptions = [word.meaning, ...wrongOptions];
    // Shuffle
    const shuffled = allOptions.sort(() => Math.random() - 0.5);
    const cIdx = shuffled.indexOf(word.meaning);
    setOptions(shuffled);
    setCorrectIndex(cIdx);
    setSelectedIndex(null);
  }, [word.id]);

  const handleSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedIndex(index);
    onAnswer(index === correctIndex);
  };

  return (
    <div className="flex flex-col gap-4 py-4">
      {/* Question */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-2"
      >
        <p className="text-white/40 text-sm font-medium uppercase tracking-widest mb-3">
          What does this word mean?
        </p>
        <h2 className="word-display text-5xl font-bold text-white mb-1">{word.word}</h2>
        <p className="text-white/30 text-sm font-mono">{word.pronunciation}</p>
        <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-white/6 text-white/30 text-xs">
          {word.partOfSpeech}
        </span>
      </motion.div>

      {/* Options */}
      <div className="flex flex-col gap-3">
        {options.map((option, index) => {
          let state: 'default' | 'correct' | 'wrong' | 'unselected' = 'default';
          if (isAnswered) {
            if (index === correctIndex) state = 'correct';
            else if (index === selectedIndex) state = 'wrong';
            else state = 'unselected';
          }

          return (
            <motion.button
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              whileTap={!isAnswered ? { scale: 0.97 } : {}}
              onClick={() => handleSelect(index)}
              className={clsx(
                'w-full text-left p-4 rounded-2xl border transition-all duration-300 text-sm leading-relaxed font-medium',
                state === 'default' && 'glass-card text-white/80 active:bg-white/8',
                state === 'correct' && 'answer-correct animate-bounce-in',
                state === 'wrong' && 'answer-wrong animate-shake',
                state === 'unselected' && 'opacity-40 glass-card text-white/40',
              )}
            >
              <div className="flex items-center gap-3">
                <span className={clsx(
                  'flex-shrink-0 w-6 h-6 rounded-full border text-xs font-bold flex items-center justify-center',
                  state === 'correct' ? 'border-emerald-400 text-emerald-400' :
                  state === 'wrong' ? 'border-red-400 text-red-400' :
                  'border-white/20 text-white/30'
                )}>
                  {state === 'correct' ? '✓' : state === 'wrong' ? '✗' : String.fromCharCode(65 + index)}
                </span>
                {option}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
