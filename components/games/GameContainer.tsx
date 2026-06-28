'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ProgressBar from '@/components/ui/ProgressBar';
import Confetti from '@/components/ui/Confetti';
import { clsx } from 'clsx';

interface GameContainerProps {
  gameTitle: string;
  wordCount: number;
  currentWordIndex: number;
  onCorrect: (timeSpent: number) => void;
  onWrong: (timeSpent: number) => void;
  children: (props: GameChildProps) => React.ReactNode;
  timeLimit?: number;
}

export interface GameChildProps {
  onAnswer: (correct: boolean) => void;
  isAnswered: boolean;
  isCorrect: boolean | null;
}

export default function GameContainer({
  gameTitle,
  wordCount,
  currentWordIndex,
  onCorrect,
  onWrong,
  children,
  timeLimit = 20,
}: GameContainerProps) {
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [startTime] = useState(Date.now());

  const handleAnswer = useCallback((correct: boolean) => {
    if (isAnswered) return;
    const timeSpent = (Date.now() - startTime) / 1000;
    setIsAnswered(true);
    setIsCorrect(correct);
    if (correct) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2500);
      setTimeout(() => onCorrect(timeSpent), 1200);
    } else {
      setTimeout(() => onWrong(timeSpent), 1200);
    }
  }, [isAnswered, startTime, onCorrect, onWrong]);

  useEffect(() => {
    if (isAnswered) return;
    if (timeLeft <= 0) {
      handleAnswer(false);
      return;
    }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isAnswered, handleAnswer]);

  const progress = ((currentWordIndex) / wordCount) * 100;

  return (
    <div className="flex flex-col min-h-dvh bg-[#080808]">
      <Confetti active={showConfetti} intensity="medium" />

      {/* Header */}
      <div className="px-5 pt-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <span className="text-white/40 text-sm font-medium">
            {currentWordIndex + 1} / {wordCount}
          </span>
          <span className="text-xs font-semibold text-white/30 uppercase tracking-widest">
            {gameTitle}
          </span>
          <TimerCircle timeLeft={timeLeft} timeLimit={timeLimit} isAnswered={isAnswered} />
        </div>
        <ProgressBar value={progress} max={100} height="xs" />
      </div>

      {/* Answer Feedback Banner */}
      <AnimatePresence>
        {isAnswered && isCorrect !== null && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className={clsx(
              'mx-5 mb-2 py-3 px-4 rounded-xl text-center font-semibold text-sm',
              isCorrect
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                : 'bg-red-500/15 text-red-400 border border-red-500/25'
            )}
          >
            {isCorrect ? '✓ Correct! Well done!' : '✗ Incorrect. Keep going!'}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Content */}
      <div className="flex-1 px-5">
        {children({ onAnswer: handleAnswer, isAnswered, isCorrect })}
      </div>
    </div>
  );
}

function TimerCircle({ timeLeft, timeLimit, isAnswered }: { timeLeft: number; timeLimit: number; isAnswered: boolean }) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = ((timeLeft / timeLimit) * circumference);
  const isUrgent = timeLeft <= 5 && !isAnswered;

  return (
    <div className="relative w-10 h-10 flex items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
        <motion.circle
          cx="20" cy="20" r={radius}
          fill="none"
          stroke={isUrgent ? '#ef4444' : '#00d68f'}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          animate={{ strokeDashoffset: circumference - strokeDash }}
          transition={{ duration: 0.5 }}
        />
      </svg>
      <span className={clsx('text-xs font-bold z-10', isUrgent ? 'text-red-400' : 'text-white/70')}>
        {timeLeft}
      </span>
    </div>
  );
}
