'use client';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Word } from '@/lib/types';
import { clsx } from 'clsx';
import { generateWrongOptions } from '@/lib/session';

interface SynonymChoiceGameProps {
  word: Word;
  onAnswer: (correct: boolean) => void;
  isAnswered: boolean;
  isCorrect: boolean | null;
}

export default function SynonymChoiceGame({ word, onAnswer, isAnswered }: SynonymChoiceGameProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [correctIndex, setCorrectIndex] = useState(0);

  useEffect(() => {
    if (word.synonyms.length === 0) {
      // Fallback if no synonyms
      onAnswer(true);
      return;
    }
    const correctSynonym = word.synonyms[0];
    const wrongOptions = generateWrongOptions(word, 'synonyms', 3);
    const allOptions = [correctSynonym, ...wrongOptions.slice(0, 3)];
    const shuffled = allOptions.sort(() => Math.random() - 0.5);
    const cIdx = shuffled.indexOf(correctSynonym);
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
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-2"
      >
        <p className="text-white/40 text-sm font-medium uppercase tracking-widest mb-3">
          Choose the synonym for
        </p>
        <h2 className="word-display text-5xl font-bold text-white mb-1">{word.word}</h2>
        <p className="text-white/30 text-sm mt-1">{word.meaning}</p>
      </motion.div>

      <div className="grid grid-cols-2 gap-3">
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
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.08 }}
              whileTap={!isAnswered ? { scale: 0.94 } : {}}
              onClick={() => handleSelect(index)}
              className={clsx(
                'p-4 rounded-2xl border text-center font-semibold transition-all duration-300',
                state === 'default' && 'glass-card text-white/80 text-base',
                state === 'correct' && 'answer-correct animate-bounce-in text-base',
                state === 'wrong' && 'answer-wrong animate-shake text-base',
                state === 'unselected' && 'opacity-35 glass-card text-white/40 text-base',
              )}
            >
              {option}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
