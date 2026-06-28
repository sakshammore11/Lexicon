'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useRouter } from 'next/navigation';
import { DailySession, SessionWord } from '@/lib/types';
import { buildDailySession, calculateSessionXP } from '@/lib/session';
import { getCurrentSession, saveCurrentSession, addXP, updateStreak, recordActivity, saveWordProgress, getWordProgress, createDefaultWordProgress } from '@/lib/storage';
import { calculateNextReview, resultToQuality } from '@/lib/spaced-repetition';
import GameContainer from '@/components/games/GameContainer';
import GuessMeaningGame from '@/components/games/GuessMeaningGame';
import SynonymChoiceGame from '@/components/games/SynonymChoiceGame';
import AntonymChoiceGame from '@/components/games/AntonymChoiceGame';
import FillBlankGame from '@/components/games/FillBlankGame';
import WordCard from '@/components/word/WordCard';
import { toggleFavorite, toggleSaved } from '@/lib/storage';

type SessionPhase = 'intro' | 'word-card' | 'game' | 'complete';

export default function SessionPage() {
  const router = useRouter();
  const [session, setSession] = useState<DailySession | null>(null);
  const [phase, setPhase] = useState<SessionPhase>('intro');
  const [currentGameIndex, setCurrentGameIndex] = useState(0);
  const [savedWords, setSavedWords] = useState<Set<string>>(new Set());
  const [favoritedWords, setFavoritedWords] = useState<Set<string>>(new Set());

  useEffect(() => {
    const existing = getCurrentSession();
    if (existing && !existing.completed) {
      setSession(existing);
      setPhase('word-card');
    } else {
      const newSession = buildDailySession();
      newSession.startedAt = new Date().toISOString();
      setSession(newSession);
      saveCurrentSession(newSession);
    }
  }, []);

  const currentWord = session?.words[session.currentWordIndex];
  const currentGame = currentWord?.games[currentGameIndex];

  const handleWordCardContinue = () => {
    setPhase('game');
    setCurrentGameIndex(0);
  };

  const handleGameResult = useCallback((correct: boolean, timeSpent: number) => {
    if (!session || !currentWord) return;

    // Update word progress in storage
    const progress = getWordProgress(currentWord.word.id) || createDefaultWordProgress(currentWord.word.id);
    const quality = resultToQuality(correct, timeSpent, 20);
    const newSRState = calculateNextReview(
      {
        easeFactor: progress.easeFactor,
        interval: progress.interval,
        repetitions: progress.repetitions,
        nextReview: progress.nextReview,
      },
      quality
    );
    
    progress.easeFactor = newSRState.easeFactor;
    progress.interval = newSRState.interval;
    progress.repetitions = newSRState.repetitions;
    progress.nextReview = newSRState.nextReview;
    progress.lastReviewed = new Date().toISOString();
    if (correct) progress.correctCount++;
    else progress.wrongCount++;
    progress.isMastered = progress.repetitions >= 5;
    
    saveWordProgress(progress);

    // Move to next game or next word
    const nextGameIndex = currentGameIndex + 1;
    if (nextGameIndex < currentWord.games.length) {
      setCurrentGameIndex(nextGameIndex);
    } else {
      // Done with this word's games - go to next word
      const updatedSession = { ...session };
      updatedSession.words[session.currentWordIndex].completed = true;
      updatedSession.words[session.currentWordIndex].correct = correct;
      updatedSession.score = Math.round(
        (updatedSession.words.filter(w => w.correct).length / (session.currentWordIndex + 1)) * 100
      );

      const nextWordIndex = session.currentWordIndex + 1;
      if (nextWordIndex >= session.words.length) {
        // Session complete!
        updatedSession.completed = true;
        updatedSession.completedAt = new Date().toISOString();
        updatedSession.xpEarned = calculateSessionXP(updatedSession);
        setSession(updatedSession);
        saveCurrentSession(updatedSession);
        addXP(updatedSession.xpEarned);
        updateStreak();
        recordActivity(session.words.length);
        setPhase('complete');
      } else {
        updatedSession.currentWordIndex = nextWordIndex;
        setSession(updatedSession);
        saveCurrentSession(updatedSession);
        setCurrentGameIndex(0);
        setPhase('word-card');
      }
    }
  }, [session, currentWord, currentGameIndex]);

  const handleSave = () => {
    if (!currentWord) return;
    const wordId = currentWord.word.id;
    const newSaved = new Set(savedWords);
    if (newSaved.has(wordId)) newSaved.delete(wordId);
    else newSaved.add(wordId);
    setSavedWords(newSaved);
    toggleSaved(wordId);
  };

  const handleFavorite = () => {
    if (!currentWord) return;
    const wordId = currentWord.word.id;
    const newFav = new Set(favoritedWords);
    if (newFav.has(wordId)) newFav.delete(wordId);
    else newFav.add(wordId);
    setFavoritedWords(newFav);
    toggleFavorite(wordId);
  };

  if (!session) {
    return (
      <div className="min-h-dvh bg-[#080808] flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-2xl font-serif text-emerald-400"
        >
          Loading session...
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#080808]">
      <AnimatePresence mode="wait">

        {/* Intro Screen */}
        {phase === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-dvh flex flex-col items-center justify-center px-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="text-6xl mb-6"
            >
              ⚡
            </motion.div>
            <h1 className="text-3xl font-bold text-white mb-3">Today's Session</h1>
            <p className="text-white/50 text-lg mb-2">{session.words.length} words · ~10 minutes</p>
            <p className="text-white/30 text-sm mb-10 italic">
              "Ten minutes today will make tomorrow's conversations unforgettable."
            </p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setPhase('word-card')}
              className="w-full max-w-sm h-14 rounded-2xl font-bold text-black text-lg"
              style={{ background: 'linear-gradient(135deg, #00d68f 0%, #059669 100%)' }}
              id="session-start-btn"
            >
              Begin Learning
            </motion.button>
          </motion.div>
        )}

        {/* Word Card Phase */}
        {phase === 'word-card' && currentWord && (
          <motion.div
            key={`word-card-${session.currentWordIndex}`}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-dvh flex flex-col"
          >
            {/* Session progress header */}
            <div className="px-5 pt-12 pb-2">
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={() => router.push('/')}
                  className="text-white/40 text-sm"
                >
                  ✕ Exit
                </button>
                <span className="text-white/40 text-sm">
                  {session.currentWordIndex + 1} / {session.words.length}
                </span>
                <div className="w-12" />
              </div>
              <div className="w-full h-1 bg-white/[0.06] rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-emerald-400 rounded-full"
                  animate={{
                    width: `${((session.currentWordIndex) / session.words.length) * 100}%`,
                  }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-hidden">
              <WordCard
                word={currentWord.word}
                onSave={handleSave}
                onFavorite={handleFavorite}
                isSaved={savedWords.has(currentWord.word.id)}
                isFavorited={favoritedWords.has(currentWord.word.id)}
                onContinue={handleWordCardContinue}
                showContinue={true}
              />
            </div>
          </motion.div>
        )}

        {/* Game Phase */}
        {phase === 'game' && currentWord && currentGame && (
          <motion.div
            key={`game-${session.currentWordIndex}-${currentGameIndex}`}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.3 }}
            className="min-h-dvh"
          >
            <GameContainer
              gameTitle={getGameTitle(currentGame)}
              wordCount={session.words.length}
              currentWordIndex={session.currentWordIndex}
              onCorrect={(t) => handleGameResult(true, t)}
              onWrong={(t) => handleGameResult(false, t)}
              timeLimit={20}
            >
              {({ onAnswer, isAnswered, isCorrect }) => (
                <>
                  {currentGame === 'guess-meaning' && (
                    <GuessMeaningGame
                      word={currentWord.word}
                      onAnswer={onAnswer}
                      isAnswered={isAnswered}
                      isCorrect={isCorrect}
                    />
                  )}
                  {currentGame === 'synonym-choice' && (
                    <SynonymChoiceGame
                      word={currentWord.word}
                      onAnswer={onAnswer}
                      isAnswered={isAnswered}
                      isCorrect={isCorrect}
                    />
                  )}
                  {currentGame === 'antonym-choice' && (
                    <AntonymChoiceGame
                      word={currentWord.word}
                      onAnswer={onAnswer}
                      isAnswered={isAnswered}
                      isCorrect={isCorrect}
                    />
                  )}
                  {currentGame === 'fill-blank' && (
                    <FillBlankGame
                      word={currentWord.word}
                      onAnswer={onAnswer}
                      isAnswered={isAnswered}
                      isCorrect={isCorrect}
                    />
                  )}
                </>
              )}
            </GameContainer>
          </motion.div>
        )}

        {/* Complete Screen */}
        {phase === 'complete' && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-dvh flex flex-col items-center justify-center px-6 text-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
              className="text-7xl mb-6"
            >
              🎉
            </motion.div>
            <h1 className="text-3xl font-bold text-white mb-2">Session Complete!</h1>
            <p className="text-white/50 mb-8">Amazing work. Your vocabulary is growing.</p>

            <div className="w-full max-w-sm grid grid-cols-2 gap-3 mb-8">
              <div className="glass-card rounded-2xl p-4 text-center">
                <div className="text-3xl font-bold text-emerald-400">{session.words.length}</div>
                <div className="text-white/40 text-xs mt-1">Words Learned</div>
              </div>
              <div className="glass-card rounded-2xl p-4 text-center">
                <div className="text-3xl font-bold text-blue-400">{session.score}%</div>
                <div className="text-white/40 text-xs mt-1">Accuracy</div>
              </div>
              <div className="glass-card rounded-2xl p-4 text-center">
                <div className="text-3xl font-bold text-amber-400">+{session.xpEarned}</div>
                <div className="text-white/40 text-xs mt-1">XP Earned</div>
              </div>
              <div className="glass-card rounded-2xl p-4 text-center">
                <div className="text-3xl font-bold gradient-text-emerald">🔥</div>
                <div className="text-white/40 text-xs mt-1">Streak Active</div>
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/')}
              className="w-full max-w-sm h-14 rounded-2xl font-bold text-black text-lg mb-3"
              style={{ background: 'linear-gradient(135deg, #00d68f 0%, #059669 100%)' }}
              id="session-complete-home-btn"
            >
              Back to Home
            </motion.button>
            <button
              onClick={() => router.push('/stats')}
              className="text-white/40 text-sm"
            >
              View Stats →
            </button>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}

function getGameTitle(game: string): string {
  const titles: Record<string, string> = {
    'guess-meaning': 'Guess the Meaning',
    'synonym-choice': 'Find the Synonym',
    'antonym-choice': 'Find the Antonym',
    'fill-blank': 'Fill in the Blank',
  };
  return titles[game] || 'Quick Quiz';
}
