'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useRouter } from 'next/navigation';
import { Word, UserWordProgress } from '@/lib/types';
import { wordsDatabase } from '@/lib/words/database';
import { getAllWordProgress, saveWordProgress, createDefaultWordProgress, addXP } from '@/lib/storage';
import { calculateNextReview, isDueForReview, resultToQuality } from '@/lib/spaced-repetition';
import GameContainer from '@/components/games/GameContainer';
import GuessMeaningGame from '@/components/games/GuessMeaningGame';
import { selectGamesForWord } from '@/lib/session';
import BottomNav from '@/components/ui/BottomNav';
import GlassCard from '@/components/ui/GlassCard';

interface ReviewItem {
  word: Word;
  progress: UserWordProgress;
}

export default function ReviewPage() {
  const router = useRouter();
  const [reviewItems, setReviewItems] = useState<ReviewItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const today = new Date().toISOString().split('T')[0];
    const allProgress = getAllWordProgress();
    
    const dueItems: ReviewItem[] = Object.entries(allProgress)
      .filter(([, p]) => p.repetitions > 0 && p.nextReview <= today)
      .map(([wordId, progress]) => {
        const word = wordsDatabase.find(w => w.id === wordId);
        if (!word) return null;
        return { word, progress };
      })
      .filter((item): item is ReviewItem => item !== null)
      .slice(0, 20); // Max 20 review words
    
    setReviewItems(dueItems);
  }, []);

  const handleResult = useCallback((correct: boolean, timeSpent: number) => {
    if (currentIndex >= reviewItems.length) return;
    
    const item = reviewItems[currentIndex];
    const quality = resultToQuality(correct, timeSpent, 20);
    const newSRState = calculateNextReview(
      {
        easeFactor: item.progress.easeFactor,
        interval: item.progress.interval,
        repetitions: item.progress.repetitions,
        nextReview: item.progress.nextReview,
      },
      quality
    );

    const updatedProgress = {
      ...item.progress,
      ...newSRState,
      lastReviewed: new Date().toISOString(),
      correctCount: item.progress.correctCount + (correct ? 1 : 0),
      wrongCount: item.progress.wrongCount + (correct ? 0 : 1),
      isMastered: newSRState.repetitions >= 5,
    };
    saveWordProgress(updatedProgress);
    
    setScore(prev => ({ correct: prev.correct + (correct ? 1 : 0), total: prev.total + 1 }));

    if (currentIndex + 1 >= reviewItems.length) {
      addXP(Math.round((score.correct / Math.max(score.total, 1)) * 50));
      setCompleted(true);
    } else {
      setCurrentIndex(i => i + 1);
    }
  }, [currentIndex, reviewItems, score]);

  if (!mounted) return null;

  if (reviewItems.length === 0) {
    return (
      <main className="min-h-dvh bg-[#080808] flex flex-col items-center justify-center px-6 text-center pb-24">
        <div className="text-5xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-white mb-2">All Caught Up!</h1>
        <p className="text-white/50 mb-8">No words due for review today. Keep up the great work!</p>
        <button
          onClick={() => router.push('/')}
          className="px-6 py-3 rounded-2xl font-semibold text-black"
          style={{ background: 'linear-gradient(135deg, #00d68f, #059669)' }}
        >
          Back to Home
        </button>
        <BottomNav />
      </main>
    );
  }

  if (completed) {
    const accuracy = Math.round((score.correct / score.total) * 100);
    return (
      <main className="min-h-dvh bg-[#080808] flex flex-col items-center justify-center px-6 text-center pb-24">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-6xl mb-4">🎉</motion.div>
        <h1 className="text-2xl font-bold text-white mb-2">Review Complete!</h1>
        <p className="text-white/50 mb-8">Your spaced repetition schedule has been updated.</p>
        <div className="grid grid-cols-2 gap-3 w-full max-w-xs mb-8">
          <GlassCard padding="md"><div className="text-2xl font-bold text-emerald-400">{score.total}</div><div className="text-white/40 text-xs mt-1">Words Reviewed</div></GlassCard>
          <GlassCard padding="md"><div className="text-2xl font-bold text-blue-400">{accuracy}%</div><div className="text-white/40 text-xs mt-1">Accuracy</div></GlassCard>
        </div>
        <button
          onClick={() => router.push('/')}
          className="px-6 py-3 rounded-2xl font-semibold text-black"
          style={{ background: 'linear-gradient(135deg, #00d68f, #059669)' }}
        >
          Back to Home
        </button>
        <BottomNav />
      </main>
    );
  }

  const currentItem = reviewItems[currentIndex];
  const games = selectGamesForWord(currentItem.word);
  const currentGame = games[0];

  return (
    <div className="min-h-dvh bg-[#080808]">
      <div className="px-5 pt-4">
        <div className="flex items-center justify-between mb-1">
          <button onClick={() => router.push('/')} className="text-white/40 text-sm">← Exit</button>
          <span className="text-white/40 text-xs uppercase tracking-widest">Daily Review</span>
          <span className="text-white/40 text-sm">{currentIndex + 1}/{reviewItems.length}</span>
        </div>
      </div>
      
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.3 }}
        >
          <GameContainer
            gameTitle="Review"
            wordCount={reviewItems.length}
            currentWordIndex={currentIndex}
            onCorrect={(t) => handleResult(true, t)}
            onWrong={(t) => handleResult(false, t)}
            timeLimit={20}
          >
            {({ onAnswer, isAnswered, isCorrect }) => (
              <GuessMeaningGame
                word={currentItem.word}
                onAnswer={onAnswer}
                isAnswered={isAnswered}
                isCorrect={isCorrect}
              />
            )}
          </GameContainer>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
