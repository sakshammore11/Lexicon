'use client';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Word } from '@/lib/types';
import { clsx } from 'clsx';
import { getFillBlankSentence } from '@/lib/session';

interface FillBlankGameProps {
  word: Word;
  onAnswer: (correct: boolean) => void;
  isAnswered: boolean;
  isCorrect: boolean | null;
}

export default function FillBlankGame({ word, onAnswer, isAnswered }: FillBlankGameProps) {
  const [userInput, setUserInput] = useState('');
  const [sentence, setSentence] = useState('');
  const [answer, setAnswer] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const { sentence: s, answer: a } = getFillBlankSentence(word);
    setSentence(s);
    setAnswer(a);
    setUserInput('');
    setTimeout(() => inputRef.current?.focus(), 300);
  }, [word.id]);

  const handleSubmit = () => {
    if (!userInput.trim() || isAnswered) return;
    const correct = userInput.trim().toLowerCase() === answer.toLowerCase();
    onAnswer(correct);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
  };

  const isCorrectAnswer = isAnswered && userInput.trim().toLowerCase() === answer.toLowerCase();
  const isWrongAnswer = isAnswered && userInput.trim().toLowerCase() !== answer.toLowerCase();

  return (
    <div className="flex flex-col gap-5 py-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <p className="text-white/40 text-sm font-medium uppercase tracking-widest mb-4">
          Fill in the blank
        </p>
      </motion.div>

      {/* Sentence display */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-card rounded-2xl p-6"
      >
        <p className="text-white/80 text-lg leading-relaxed text-center font-medium">
          {sentence.split('_______').map((part, i, arr) => (
            <span key={i}>
              {part}
              {i < arr.length - 1 && (
                <span className={clsx(
                  'inline-block min-w-[80px] border-b-2 mx-1 text-center transition-colors duration-300',
                  isCorrectAnswer ? 'border-emerald-400 text-emerald-400' :
                  isWrongAnswer ? 'border-red-400 text-red-400' :
                  'border-white/30'
                )}>
                  {isAnswered ? (isCorrectAnswer ? userInput : answer) : userInput || '\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0'}
                </span>
              )}
            </span>
          ))}
        </p>
      </motion.div>

      {/* Hint */}
      <div className="text-center">
        <p className="text-white/30 text-xs">
          Hint: <span className="text-white/50 font-mono">{word.word[0].toUpperCase()}{'_'.repeat(word.word.length - 1)}</span>
          <span className="text-white/30 ml-2">({word.word.length} letters)</span>
        </p>
      </div>

      {/* Input */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex gap-3"
      >
        <input
          ref={inputRef}
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isAnswered}
          placeholder="Type your answer..."
          className={clsx(
            'lexicon-input flex-1 transition-all duration-300',
            isCorrectAnswer && 'border-emerald-400/50 bg-emerald-400/5',
            isWrongAnswer && 'border-red-400/50 bg-red-400/5'
          )}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
        />
        {!isAnswered && (
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={handleSubmit}
            disabled={!userInput.trim()}
            className="px-5 py-3 rounded-xl font-semibold bg-emerald-500/80 text-black text-sm disabled:opacity-30 flex-shrink-0"
          >
            Submit
          </motion.button>
        )}
      </motion.div>

      {/* Wrong answer reveal */}
      {isWrongAnswer && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-xl p-4 border border-red-500/20"
        >
          <p className="text-white/40 text-sm">The correct word was:</p>
          <p className="text-emerald-400 font-bold text-xl mt-1">{answer}</p>
        </motion.div>
      )}
    </div>
  );
}
