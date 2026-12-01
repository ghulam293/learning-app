import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { RotateCcw, Sparkles, Star, Volume2 } from 'lucide-react';
import { GradeTier, OutfitId } from '../../types';
import { WORD_BUBBLE_SETS } from '../../data/curriculum';
import { SalemMascot } from '../SalemMascot';
import {
  playFanfare,
  playGentleNudge,
  playPop,
  playSuccess,
  speakText,
  stopSpeaking,
} from '../../utils/sound';

interface FloatingBubble {
  uid: string;
  pairId: string;
  kind: 'word' | 'picture';
  label: string;
  wordForSpeech: string;
  clue?: string;
  arabicHint?: string;
  floatDelay: number;
  offsetY: number;
  matched: boolean;
}

interface WordBubblesGameProps {
  tier: GradeTier;
  outfit: OutfitId;
  darkMode: boolean;
  showArabic: boolean;
  onCompleteGame: () => void;
  onEarnStars: (amount: number, reason: string) => void;
}

function createBubblesForTier(tier: GradeTier): FloatingBubble[] {
  const pairs = WORD_BUBBLE_SETS[tier].slice(0, tier === 'little' ? 4 : 5);
  const items: FloatingBubble[] = [];

  pairs.forEach((p, idx) => {
    items.push({
      uid: `w-${p.id}`,
      pairId: p.id,
      kind: 'word',
      label: p.word,
      wordForSpeech: p.word,
      clue: p.clue,
      arabicHint: p.arabicHint,
      floatDelay: idx * 0.4,
      offsetY: idx % 2 === 0 ? -4 : 6,
      matched: false,
    });
    items.push({
      uid: `pic-${p.id}`,
      pairId: p.id,
      kind: 'picture',
      label: p.emoji,
      wordForSpeech: p.word,
      clue: p.clue,
      arabicHint: p.arabicHint,
      floatDelay: idx * 0.55 + 0.25,
      offsetY: idx % 2 === 0 ? 8 : -5,
      matched: false,
    });
  });

  // Shuffle cleanly so word and picture bubbles are mixed across the sky
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  return items;
}

export const WordBubblesGame: React.FC<WordBubblesGameProps> = ({
  tier,
  outfit,
  darkMode,
  showArabic,
  onCompleteGame,
  onEarnStars,
}) => {
  const totalPairs = tier === 'little' ? 4 : 5;
  const [bubbles, setBubbles] = useState<FloatingBubble[]>(() => createBubblesForTier(tier));
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [matchedCount, setMatchedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string>('Tap a word bubble and its matching picture!');
  const [mascotMood, setMascotMood] = useState<'happy' | 'cheering' | 'thinking'>('happy');
  const [completed, setCompleted] = useState(false);

  const resetGame = () => {
    playPop();
    stopSpeaking();
    setBubbles(createBubblesForTier(tier));
    setSelectedUid(null);
    setMatchedCount(0);
    setStreak(0);
    setCompleted(false);
    setMascotMood('happy');
    setFeedback('Tap a word bubble and its matching picture!');
  };

  useEffect(() => {
    stopSpeaking();
    setBubbles(createBubblesForTier(tier));
    setSelectedUid(null);
    setMatchedCount(0);
    setStreak(0);
    setCompleted(false);
    setMascotMood('happy');
    setFeedback('Tap a word bubble and its matching picture!');
  }, [tier]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const activeBubbles = useMemo(() => bubbles.filter((b) => !b.matched), [bubbles]);

  const handleTapBubble = (bubble: FloatingBubble) => {
    if (bubble.matched || completed) return;

    // Speak word when tapped (great for young learners!)
    if (bubble.kind === 'word') {
      speakText(bubble.wordForSpeech, tier === 'little' ? 0.85 : 0.96);
    }

    // First selection
    if (!selectedUid) {
      playPop();
      setSelectedUid(bubble.uid);
      if (bubble.kind === 'word') {
        const clueText = bubble.clue ? ` — ${bubble.clue}` : '';
        const arText = showArabic && bubble.arabicHint ? ` (${bubble.arabicHint})` : '';
        setFeedback(`Find the picture for "${bubble.label}"${arText}${clueText}!`);
      } else {
        setFeedback('Now tap the matching English word!');
      }
      return;
    }

    // Deselect same bubble
    if (selectedUid === bubble.uid) {
      setSelectedUid(null);
      setFeedback('Tap a word bubble and its matching picture!');
      return;
    }

    const first = bubbles.find((b) => b.uid === selectedUid);
    if (!first) {
      setSelectedUid(bubble.uid);
      return;
    }

    // If tapping same kind, switch selection cleanly
    if (first.kind === bubble.kind) {
      playPop();
      setSelectedUid(bubble.uid);
      if (bubble.kind === 'word') {
        const clueText = bubble.clue ? ` — ${bubble.clue}` : '';
        const arText = showArabic && bubble.arabicHint ? ` (${bubble.arabicHint})` : '';
        setFeedback(`Find the picture for "${bubble.label}"${arText}${clueText}!`);
      }
      return;
    }

    // Check match!
    if (first.pairId === bubble.pairId) {
      playSuccess();
      const nextMatched = matchedCount + 1;
      const nextStreak = streak + 1;
      setMatchedCount(nextMatched);
      setStreak(nextStreak);
      setSelectedUid(null);
      setMascotMood('cheering');
      setFeedback(`Pop! "${first.wordForSpeech}" matched! +1 Combo!`);
      speakText(`Awesome! ${first.wordForSpeech}!`, 0.98);

      window.setTimeout(() => {
        setMascotMood('happy');
      }, 900);

      setBubbles((prev) =>
        prev.map((b) => (b.pairId === bubble.pairId ? { ...b, matched: true } : b))
      );

      if (nextMatched >= totalPairs) {
        setCompleted(true);
        onCompleteGame();
        playFanfare();
        confetti({
          particleCount: 80,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#2E9E6B', '#F5B041', '#1FA2A6', '#E05A47'],
        });
        onEarnStars(3, 'Popped all Word Bubbles!');
      }
    } else {
      playGentleNudge();
      setStreak(0);
      setSelectedUid(null);
      setMascotMood('thinking');
      setFeedback('Almost! Try matching the word with its picture.');
      window.setTimeout(() => setMascotMood('happy'), 800);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Status Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl border ${
          darkMode
            ? 'bg-[#1E293B] border-slate-700 text-white'
            : 'bg-white border-[#E2E8F0] shadow-classic'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <SalemMascot outfit={outfit} mood={mascotMood} size={58} floating={false} />
          <div className="min-w-0">
            <div className="font-display font-bold text-base sm:text-lg leading-tight">
              Anti-Gravity Word Bubbles
            </div>
            <div className={`text-xs sm:text-sm font-semibold ${darkMode ? 'text-slate-300' : 'text-[#137C80]'}`}>
              {feedback}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="px-3.5 py-2 rounded-2xl bg-[#FFF4DC] text-[#B86805] font-display font-bold text-sm flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            {matchedCount}/{totalPairs} Pairs
          </div>
          {streak > 1 && (
            <div className="px-3 py-2 rounded-2xl bg-[#E05A47] text-white font-display font-bold text-sm">
              🔥 {streak}x
            </div>
          )}
          <button
            type="button"
            onClick={resetGame}
            aria-label="Restart bubbles game"
            className="spring-btn w-12 h-12 rounded-2xl bg-[#1FA2A6] text-white flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Floating Anti-Gravity Sky Arena (zero-overlap, easy-tap GPU floating bubbles!) */}
      <div
        className={`relative min-h-[370px] sm:min-h-[400px] rounded-[34px] p-5 sm:p-7 overflow-hidden border-2 select-none flex flex-col justify-center ${
          darkMode
            ? 'bg-gradient-to-b from-[#0E2233] via-[#133245] to-[#1A4352] border-[#1FA2A6]/40'
            : 'bg-gradient-to-b from-[#DFF6FA] via-[#EEF9FA] to-[#FCEFD8] border-white shadow-float-oasis'
        }`}
      >
        {/* Subtle desert dunes at bottom */}
        <svg
          viewBox="0 0 600 100"
          className="absolute bottom-0 inset-x-0 w-full h-20 pointer-events-none opacity-65"
          preserveAspectRatio="none"
        >
          <path d="M0 55 Q180 15 360 55 T600 45 L600 100 L0 100 Z" fill="#F5C983" />
        </svg>

        {/* Legend pill */}
        <div className="relative z-10 flex justify-center gap-3 mb-4 text-xs font-bold">
          <span className="px-3 py-1 rounded-full bg-white/85 text-[#C13F2E] shadow-sm">
            🔴 Word Bubbles
          </span>
          <span className="px-3 py-1 rounded-full bg-white/85 text-[#137C80] shadow-sm">
            🔵 Picture Bubbles
          </span>
        </div>

        {/* Non-overlapping Floating Bubbles Grid (responsive on mobile & laptop) */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 sm:gap-5 pb-8">
          <AnimatePresence>
            {activeBubbles.map((b) => {
              const isSelected = selectedUid === b.uid;
              return (
                <motion.button
                  key={b.uid}
                  layout
                  type="button"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{
                    scale: isSelected ? 1.08 : 1,
                    opacity: 1,
                    y: b.offsetY,
                  }}
                  exit={{ scale: 1.35, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  onClick={() => handleTapBubble(b)}
                  style={{ animationDelay: `${b.floatDelay}s` }}
                  className={`animate-float-gentle relative min-w-[84px] min-h-[76px] sm:min-w-[116px] sm:min-h-[98px] px-3 sm:px-4 py-2 rounded-full flex flex-col items-center justify-center cursor-pointer transition-shadow ${
                    b.kind === 'word'
                      ? isSelected
                        ? 'bg-[#162D59] text-white ring-4 ring-[#F59E0B] shadow-xl z-20'
                        : 'bg-white/95 text-[#0F172A] border-2 border-[#162D59]/35 shadow-classic z-10 hover:border-[#162D59]'
                      : isSelected
                      ? 'bg-[#0F766E] text-white ring-4 ring-[#F59E0B] shadow-xl z-20'
                      : 'bg-gradient-to-br from-white/95 to-[#CCFBF1]/70 border-2 border-[#0D9488]/45 shadow-classic z-10 hover:border-[#0F766E]'
                  }`}
                >
                  {/* Glossy bubble highlight */}
                  <span className="absolute top-2 left-4 w-4 h-2 rounded-full bg-white/75 -rotate-20 pointer-events-none" />

                  {b.kind === 'picture' ? (
                    <span className="text-4xl sm:text-5xl leading-none">{b.label}</span>
                  ) : (
                    <>
                      <span className="font-display font-bold text-base sm:text-lg leading-tight flex items-center gap-1">
                        {b.label}
                        <Volume2 className="w-3.5 h-3.5 opacity-60 shrink-0" />
                      </span>
                      {showArabic && b.arabicHint && (
                        <span
                          className={`text-[11px] font-bold mt-0.5 ${
                            isSelected ? 'text-white/90' : 'text-[#E05A47]'
                          }`}
                        >
                          {b.arabicHint}
                        </span>
                      )}
                    </>
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Victory Floating Overlay */}
        <AnimatePresence>
          {completed && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 bg-[#2C2520]/45 backdrop-blur-sm flex items-center justify-center p-4 z-30"
            >
              <div className="bg-white rounded-[32px] p-6 max-w-sm w-full text-center shadow-2xl border-2 border-[#F5B041]">
                <SalemMascot outfit={outfit} mood="cheering" size={96} className="mx-auto" />
                <h3 className="font-display font-bold text-2xl text-[#2C2520] mt-2">
                  Mashallah! Sky Cleared!
                </h3>
                <p className="text-sm text-[#6E6259] mt-1">
                  You matched all {totalPairs} floating word bubbles!
                </p>
                <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FFF4DC] text-[#B86805] font-display font-bold mt-3">
                  <Star className="w-5 h-5 fill-[#F5B041] text-[#F5B041]" /> +3 Golden Stars Earned!
                </div>
                <button
                  type="button"
                  onClick={resetGame}
                  className="spring-btn mt-4 w-full h-14 rounded-2xl bg-[#1FA2A6] text-white font-display font-bold text-lg flex items-center justify-center gap-2 shadow-float-oasis cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" /> Play Again
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
