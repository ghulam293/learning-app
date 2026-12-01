import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { GradeTier, OutfitId } from '../types';
import { QUIZ_QUESTIONS } from '../data/curriculum';
import { SalemMascot } from './SalemMascot';
import {
  playFanfare,
  playGentleNudge,
  playPop,
  playSuccess,
  playTap,
  speakText,
  stopSpeaking,
} from '../utils/sound';

interface QuickQuizProps {
  tier: GradeTier;
  outfit: OutfitId;
  darkMode: boolean;
  onCompleteQuiz: (tier: GradeTier, scorePct: number) => void;
  onEarnStars: (amount: number, reason: string) => void;
}

const CHEERS = [
  'Mashallah! You nailed it!',
  'Awesome work, superstar!',
  'Brilliant English skills!',
  'Hooray! Keep shining!',
  'Fantastic answer!',
];

export const QuickQuiz: React.FC<QuickQuizProps> = ({
  tier,
  outfit,
  darkMode,
  onCompleteQuiz,
  onEarnStars,
}) => {
  const questions = useMemo(() => QUIZ_QUESTIONS[tier], [tier]);
  const [index, setIndex] = useState(0);
  const [isCorrect, setIsCorrect] = useState(false);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [firstTryScore, setFirstTryScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQ = questions[index] || questions[0];

  useEffect(() => {
    stopSpeaking();
    setIndex(0);
    setIsCorrect(false);
    setWrongIds([]);
    setShowHint(false);
    setFirstTryScore(0);
    setFinished(false);
  }, [tier]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleChoose = (optId: string) => {
    if (isCorrect) return;

    if (optId === currentQ.correctId) {
      setIsCorrect(true);
      if (wrongIds.length === 0) {
        setFirstTryScore((s) => s + 1);
      }
      playSuccess();
      confetti({
        particleCount: 65,
        spread: 70,
        origin: { y: 0.62 },
        colors: ['#2E9E6B', '#4CD994', '#F5B041', '#FFD875'],
      });
      const praise = CHEERS[index % CHEERS.length];
      speakText(`${praise} ${currentQ.explanation}`, 0.98);
    } else {
      playGentleNudge();
      if (!wrongIds.includes(optId)) {
        setWrongIds((prev) => [...prev, optId]);
      }
      setShowHint(true);
      speakText(`Good try! Here is a hint: ${currentQ.hint}`, 0.94);
    }
  };

  const handleNext = () => {
    playPop();
    stopSpeaking();
    if (index + 1 >= questions.length) {
      setFinished(true);
      const scorePct = Math.round((firstTryScore / questions.length) * 100);
      onCompleteQuiz(tier, Math.max(60, scorePct));
      playFanfare();
      confetti({
        particleCount: 110,
        spread: 85,
        origin: { y: 0.55 },
        colors: ['#2E9E6B', '#F5B041', '#1FA2A6', '#E05A47'],
      });
      const starsAwarded = Math.max(3, firstTryScore);
      onEarnStars(
        starsAwarded,
        `Completed ${questions.length}-Question Quiz (${firstTryScore}/${questions.length} first try)`
      );
      speakText(
        `Congratulations! You finished the quiz and earned ${starsAwarded} golden stars!`,
        0.96
      );
    } else {
      setIndex((i) => i + 1);
      setIsCorrect(false);
      setWrongIds([]);
      setShowHint(false);
    }
  };

  const handleRestart = () => {
    playPop();
    stopSpeaking();
    setIndex(0);
    setIsCorrect(false);
    setWrongIds([]);
    setShowHint(false);
    setFirstTryScore(0);
    setFinished(false);
  };

  if (finished) {
    const earned = Math.max(3, firstTryScore);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`rounded-[36px] p-6 sm:p-9 text-center border-2 ${
          darkMode
            ? 'bg-[#1A2230] border-[#F5B041]/40 text-white shadow-2xl'
            : 'bg-white border-[#F5B041]/40 text-[#2C2520] shadow-float-sun'
        }`}
      >
        <SalemMascot outfit={outfit} mood="cheering" size={120} className="mx-auto" />
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#E4F8EE] text-[#1E7A50] font-display font-bold text-sm mt-3">
          <Sparkles className="w-4 h-4" /> Quiz Complete!
        </div>
        <h2 className="font-display font-bold text-3xl sm:text-4xl mt-3">
          Mashallah! {firstTryScore} / {questions.length} First-Try Stars!
        </h2>
        <p className={`text-sm sm:text-base mt-2 max-w-md mx-auto ${darkMode ? 'text-slate-300' : 'text-[#6E6259]'}`}>
          You unlocked +{earned} Golden Stars for your Oman Journey map. Keep exploring!
        </p>

        <div className="flex justify-center gap-2 my-5">
          {Array.from({ length: questions.length }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: i * 0.1, type: 'spring' }}
            >
              <Star
                className={`w-10 h-10 ${
                  i < earned
                    ? 'fill-[#F5B041] text-[#F5B041] drop-shadow'
                    : 'text-[#E3D8CC]'
                }`}
              />
            </motion.div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="spring-btn px-8 h-14 rounded-2xl bg-[#E05A47] text-white font-display font-bold text-lg inline-flex items-center gap-2 shadow-float cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" /> Take Quiz Again
        </button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Top Progress Card */}
      <div
        className={`flex items-center justify-between gap-3 p-4 rounded-2xl border ${
          darkMode
            ? 'bg-[#1E293B] border-slate-700 text-white'
            : 'bg-white border-[#E2E8F0] shadow-classic'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="px-3 py-1 rounded-lg bg-[#EBF0F7] text-[#1B365D] font-bold text-xs sm:text-sm">
            Question {index + 1} of {questions.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                idx < index
                  ? 'w-7 bg-[#0F766E]'
                  : idx === index
                  ? 'w-9 bg-[#1B365D]'
                  : darkMode
                  ? 'w-4 bg-slate-700'
                  : 'w-4 bg-[#E2E8F0]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Classic Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ.id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.2 }}
          className={`rounded-2xl p-5 sm:p-7 border transition-colors ${
            darkMode
              ? 'bg-[#1E293B] border-slate-700 text-white shadow-xl'
              : 'bg-white border-[#E2E8F0] text-[#1E293B] shadow-classic'
          }`}
        >
          {/* Optional Reading Passage for Grades 7–9 */}
          {currentQ.passage && (
            <div
              className={`mb-4 p-4 rounded-xl border border-l-4 text-sm sm:text-base leading-relaxed ${
                darkMode
                  ? 'bg-[#0F172A] border-slate-700 border-l-[#0F766E] text-slate-200'
                  : 'bg-[#FAFBFD] border-[#E2E8F0] border-l-[#1B365D] text-[#334155]'
              }`}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] mb-1">
                Reading Passage
              </div>
              {currentQ.passage}
            </div>
          )}

          {/* Question Header + Audio Button */}
          <div className="flex items-start justify-between gap-3 mb-5">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-[#FEF7E6] border border-[#F3D79B] flex items-center justify-center text-2xl">
                {currentQ.emoji}
              </div>
              <h2
                className={`font-serif-classic font-bold leading-snug pt-0.5 ${
                  tier === 'scholar'
                    ? 'text-lg sm:text-xl'
                    : 'text-lg sm:text-2xl'
                } ${darkMode ? 'text-white' : 'text-[#1B365D]'}`}
              >
                {currentQ.question}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                playTap();
                speakText(
                  currentQ.passage
                    ? `${currentQ.passage} ${currentQ.question}`
                    : currentQ.question,
                  tier === 'little' ? 0.85 : 0.98
                );
              }}
              aria-label="Read question aloud"
              className="spring-btn shrink-0 w-11 h-11 rounded-xl bg-[#0F766E] hover:bg-[#0B5D57] text-white flex items-center justify-center cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {/* Answer Options with Classic A/B/C Badges */}
          <div className="grid grid-cols-1 gap-2.5">
            {currentQ.options.map((opt, optIdx) => {
              const isChosenCorrect = isCorrect && opt.id === currentQ.correctId;
              const isTriedWrong = wrongIds.includes(opt.id);
              const glowThreshold = tier === 'little' ? 1 : 2;
              const isHintGlow =
                showHint &&
                !isCorrect &&
                opt.id === currentQ.correctId &&
                wrongIds.length >= glowThreshold;
              const letterBadge = String.fromCharCode(65 + optIdx);

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isCorrect}
                  onClick={() => handleChoose(opt.id)}
                  className={`spring-btn w-full min-h-[56px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer ${
                    isChosenCorrect
                      ? 'bg-[#0F766E] border-[#0F766E] text-white shadow-sm'
                      : isTriedWrong
                      ? darkMode
                        ? 'bg-slate-800/50 border-slate-700 text-slate-500 opacity-65'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8] opacity-75'
                      : isHintGlow
                      ? 'bg-[#FEF7E6] border-[#C8922A] text-[#1E293B] ring-2 ring-[#C8922A]/30'
                      : darkMode
                      ? 'bg-[#0F172A] border-slate-700 text-white hover:border-[#0F766E]'
                      : 'bg-[#FAFBFD] border-[#E2E8F0] text-[#1E293B] hover:border-[#1B365D] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                        isChosenCorrect
                          ? 'bg-white/20 text-white'
                          : darkMode
                          ? 'bg-slate-800 text-slate-300'
                          : 'bg-[#EBF0F7] text-[#1B365D]'
                      }`}
                    >
                      {letterBadge}
                    </span>
                    {opt.emoji && <span className="text-xl">{opt.emoji}</span>}
                    <span className="font-semibold text-base sm:text-lg">
                      {opt.label}
                    </span>
                  </div>

                  {isChosenCorrect && <CheckCircle2 className="w-5 h-5 text-white shrink-0" />}
                  {!isCorrect && tier !== 'scholar' && (
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label={`Hear option ${opt.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        playTap();
                        speakText(opt.label, tier === 'little' ? 0.86 : 0.95);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.stopPropagation();
                          playTap();
                          speakText(opt.label, tier === 'little' ? 0.86 : 0.95);
                        }
                      }}
                      className="w-9 h-9 rounded-lg bg-white border border-[#E2E8F0] text-[#0F766E] flex items-center justify-center shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Gentle Visual Hint OR Celebration Feedback Row */}
          <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {!isCorrect ? (
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setShowHint(true);
                  speakText(`Hint: ${currentQ.hint}`, 0.92);
                }}
                className="spring-btn px-4 h-11 rounded-xl bg-[#FEF7E6] border border-[#F3D79B] text-[#9A680B] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lightbulb className="w-4 h-4" /> Show Gentle Hint
              </button>
            ) : (
              <div className="flex items-center gap-3 bg-[#E6F5F3] border border-[#B9E4DF] text-[#0F635C] px-4 py-3 rounded-xl flex-1">
                <SalemMascot outfit={outfit} mood="cheering" size={48} floating={false} />
                <div>
                  <div className="font-bold text-sm sm:text-base">
                    {CHEERS[index % CHEERS.length]}
                  </div>
                  <div className="text-xs sm:text-sm font-medium opacity-90">
                    {currentQ.explanation}
                  </div>
                </div>
              </div>
            )}

            {isCorrect && (
              <button
                type="button"
                onClick={handleNext}
                className="spring-btn px-6 h-12 rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm cursor-pointer shrink-0"
              >
                {index + 1 >= questions.length ? 'View Results' : 'Next Question'}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Gentle Hint Box */}
          <AnimatePresence>
            {showHint && !isCorrect && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-3 flex items-center gap-3 p-3.5 rounded-2xl bg-[#FFF6E0] border border-[#F5B041]/60 text-[#8F5306]"
              >
                <SalemMascot outfit={outfit} mood="thinking" size={50} floating={false} />
                <div className="text-sm font-bold">
                  <span className="uppercase text-[11px] tracking-wider block text-[#C47C0E]">
                    Salem&apos;s Gentle Hint
                  </span>
                  {currentQ.hint}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
