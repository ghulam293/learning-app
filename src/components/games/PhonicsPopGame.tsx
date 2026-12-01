import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { RotateCcw, Star, Volume2 } from 'lucide-react';
import { GradeTier, OutfitId } from '../../types';
import { PHONICS_CHALLENGES } from '../../data/curriculum';
import { SalemMascot } from '../SalemMascot';
import {
  playFanfare,
  playGentleNudge,
  playPop,
  playSuccess,
  speakText,
  stopSpeaking,
} from '../../utils/sound';

interface PhonicsPopGameProps {
  tier: GradeTier;
  outfit: OutfitId;
  darkMode: boolean;
  onCompleteGame: () => void;
  onEarnStars: (amount: number, reason: string) => void;
}

export const PhonicsPopGame: React.FC<PhonicsPopGameProps> = ({
  tier,
  outfit,
  darkMode,
  onCompleteGame,
  onEarnStars,
}) => {
  const challenges = useMemo(() => PHONICS_CHALLENGES[tier], [tier]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [completed, setCompleted] = useState(false);

  const timeoutRef = useRef<number | null>(null);
  const challenge = challenges[roundIdx] || challenges[0];

  useEffect(() => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    stopSpeaking();
    setRoundIdx(0);
    setFeedback('idle');
    setStatusMessage('');
    setCompleted(false);
  }, [tier]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      stopSpeaking();
    };
  }, []);

  const options = useMemo(() => {
    const list = [
      { ...challenge.correctOption, isCorrect: true },
      ...challenge.distractors.map((d) => ({ ...d, isCorrect: false })),
    ];
    return list.sort((a, b) => a.word.localeCompare(b.word));
  }, [challenge]);

  const handleSpeakPrompt = () => {
    playPop();
    speakText(challenge.spokenPrompt, tier === 'little' ? 0.85 : 0.96);
  };

  const handlePopOrb = (opt: { word: string; emoji: string; isCorrect: boolean }) => {
    if (feedback === 'correct' || completed) return;

    if (opt.isCorrect) {
      setFeedback('correct');
      const winMsg =
        tier === 'scholar'
          ? `Spot on! "${opt.word}" matches "${challenge.letter}"!`
          : `Yay! ${challenge.letter} is for ${opt.word}!`;
      setStatusMessage(winMsg);
      playSuccess();
      confetti({
        particleCount: 55,
        spread: 62,
        origin: { y: 0.62 },
        colors: ['#2E9E6B', '#F5B041', '#1FA2A6'],
      });
      speakText(winMsg, 0.94);

      timeoutRef.current = window.setTimeout(() => {
        if (roundIdx + 1 >= challenges.length) {
          setCompleted(true);
          onCompleteGame();
          playFanfare();
          onEarnStars(
            3,
            tier === 'little'
              ? 'Mastered Phonics Pop!'
              : tier === 'junior'
              ? 'Mastered Blend Pop!'
              : 'Mastered Exam Synonym Pop!'
          );
        } else {
          setRoundIdx((r) => r + 1);
          setFeedback('idle');
          setStatusMessage('');
        }
      }, 1300);
    } else {
      setFeedback('wrong');
      const nudgeMsg =
        tier === 'scholar'
          ? `Not "${opt.word}" — tap the speaker for a clue!`
          : `That is ${opt.word}. Listen for ${challenge.letter}!`;
      setStatusMessage(nudgeMsg);
      playGentleNudge();
      speakText(nudgeMsg, 0.9);
      timeoutRef.current = window.setTimeout(() => setFeedback('idle'), 1100);
    }
  };

  const handleRestart = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    playPop();
    setRoundIdx(0);
    setFeedback('idle');
    setStatusMessage('');
    setCompleted(false);
  };

  return (
    <div className="space-y-4">
      <div
        className={`relative rounded-[34px] p-5 sm:p-7 border-2 overflow-hidden text-center ${
          darkMode
            ? 'bg-gradient-to-b from-[#1A2438] to-[#132C3C] border-[#F5B041]/35 text-white'
            : 'bg-gradient-to-b from-[#FFF8E8] via-[#FEFDF9] to-[#E6F8F8] border-white shadow-float-sun'
        }`}
      >
        {/* Top Progress Dots */}
        <div className="flex items-center justify-between mb-4">
          <span className="px-3.5 py-1.5 rounded-full bg-[#F5B041] text-white font-display font-bold text-xs sm:text-sm shadow">
            {challenge.badgeLabel}
          </span>
          <div className="flex items-center gap-1.5">
            {challenges.map((c, idx) => (
              <span
                key={c.id}
                className={`w-3.5 h-3.5 rounded-full transition-colors ${
                  idx < roundIdx || completed
                    ? 'bg-[#2E9E6B]'
                    : idx === roundIdx
                    ? 'bg-[#E05A47] scale-125'
                    : 'bg-[#E6DDD3]'
                }`}
              />
            ))}
          </div>
        </div>

        {!completed ? (
          <>
            {/* Giant Bouncing Sound Prompt Card */}
            <div className="flex flex-col items-center justify-center my-2">
              <div className="flex items-center gap-4">
                <SalemMascot
                  outfit={outfit}
                  mood={feedback === 'correct' ? 'cheering' : feedback === 'wrong' ? 'thinking' : 'happy'}
                  size={84}
                />
                <button
                  type="button"
                  onClick={handleSpeakPrompt}
                  className="spring-btn px-6 py-4 rounded-[28px] bg-[#E05A47] text-white shadow-[0_12px_28px_rgba(224,90,71,0.35)] flex items-center gap-3 cursor-pointer"
                >
                  <Volume2 className="w-8 h-8 animate-pulse shrink-0" />
                  <div className="text-left">
                    <div className="font-display font-bold text-2xl sm:text-3xl leading-none">
                      {challenge.letter}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-white/90 mt-1">
                      {challenge.soundText}
                    </div>
                  </div>
                </button>
              </div>
              <p className={`font-display font-semibold text-base sm:text-lg mt-3 ${darkMode ? 'text-slate-200' : 'text-[#5A4F47]'}`}>
                {statusMessage || 'Tap the speaker, then pop the matching floating orb!'}
              </p>
            </div>

            {/* 3 Floating Glowing Picture Orbs */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 max-w-lg mx-auto mt-6 mb-4">
              <AnimatePresence mode="wait">
                {options.map((opt, idx) => {
                  const isGlowingWin = feedback === 'correct' && opt.isCorrect;
                  return (
                    <motion.button
                      key={`${challenge.id}-${opt.word}`}
                      type="button"
                      initial={{ scale: 0.7, y: 20, opacity: 0 }}
                      animate={{ scale: isGlowingWin ? 1.15 : 1, y: 0, opacity: 1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handlePopOrb(opt)}
                      style={{ animationDelay: `${idx * 0.45}s` }}
                      className={`animate-float relative aspect-square max-w-[144px] mx-auto w-full rounded-full flex flex-col items-center justify-center border-4 cursor-pointer transition-colors px-2 ${
                        isGlowingWin
                          ? 'bg-[#2E9E6B] border-[#F5B041] text-white shadow-xl'
                          : 'bg-white/95 border-[#1FA2A6]/45 text-[#2C2520] shadow-float-oasis hover:border-[#E05A47]'
                      }`}
                    >
                      <span className="absolute top-3 left-5 w-4 h-2.5 rounded-full bg-white/80 -rotate-25 pointer-events-none" />
                      <span className="text-4xl sm:text-5xl leading-none select-none">{opt.emoji}</span>
                      <span className="font-display font-bold text-xs sm:text-sm mt-1.5 text-center leading-tight">
                        {opt.word}
                      </span>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="py-6"
          >
            <SalemMascot outfit={outfit} mood="cheering" size={110} className="mx-auto" />
            <h3 className="font-display font-bold text-2xl sm:text-3xl mt-3">
              {tier === 'scholar'
                ? 'Vocabulary Champion!'
                : tier === 'junior'
                ? 'Super Blend Explorer!'
                : 'Super Phonics Star!'}
            </h3>
            <p className={`text-sm sm:text-base mt-1 ${darkMode ? 'text-slate-300' : 'text-[#6E6259]'}`}>
              You popped every single glowing orb!
            </p>
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FFF4DC] text-[#B86805] font-display font-bold mt-3">
              <Star className="w-5 h-5 fill-[#F5B041] text-[#F5B041]" /> +3 Golden Stars!
            </div>
            <div>
              <button
                type="button"
                onClick={handleRestart}
                className="spring-btn mt-5 px-8 h-14 rounded-2xl bg-[#F5B041] text-white font-display font-bold text-lg inline-flex items-center gap-2 shadow-float-sun cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" /> Play Again
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
