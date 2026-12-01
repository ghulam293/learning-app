import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Anchor, ArrowRight, Lightbulb, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { GradeTier, OutfitId } from '../../types';
import { DHOW_PUZZLES } from '../../data/curriculum';
import { SalemMascot } from '../SalemMascot';
import {
  playFanfare,
  playGentleNudge,
  playPop,
  playSuccess,
  playTap,
  speakText,
  stopSpeaking,
} from '../../utils/sound';

interface DhowSentenceGameProps {
  tier: GradeTier;
  outfit: OutfitId;
  darkMode: boolean;
  onCompleteGame: () => void;
  onEarnStars: (amount: number, reason: string) => void;
}

interface CrateToken {
  id: string;
  word: string;
}

function shuffleCrates(words: string[]): CrateToken[] {
  const tokens = words.map((word, idx) => ({ id: `${idx}-${word}`, word }));
  for (let attempt = 0; attempt < 6; attempt++) {
    const shuffled = [...tokens].sort(() => Math.random() - 0.5);
    if (shuffled.some((t, i) => t.word !== words[i])) return shuffled;
  }
  return tokens.reverse();
}

export const DhowSentenceGame: React.FC<DhowSentenceGameProps> = ({
  tier,
  outfit,
  darkMode,
  onCompleteGame,
  onEarnStars,
}) => {
  const puzzles = useMemo(() => DHOW_PUZZLES[tier], [tier]);
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = puzzles[puzzleIdx] || puzzles[0];

  const [skyCrates, setSkyCrates] = useState<CrateToken[]>(() => shuffleCrates(puzzle.words));
  const [deckCrates, setDeckCrates] = useState<CrateToken[]>([]);
  const [sailing, setSailing] = useState(false);
  const [status, setStatus] = useState<'building' | 'wrong' | 'success'>('building');
  const [showHint, setShowHint] = useState(false);
  const [draggedCrateId, setDraggedCrateId] = useState<string | null>(null);

  useEffect(() => {
    setPuzzleIdx(0);
  }, [tier]);

  useEffect(() => {
    stopSpeaking();
    setSkyCrates(shuffleCrates(puzzle.words));
    setDeckCrates([]);
    setSailing(false);
    setStatus('building');
    setShowHint(false);
  }, [puzzle]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const moveToDeck = (crate: CrateToken) => {
    if (status === 'success') return;
    playPop();
    speakText(crate.word, tier === 'little' ? 0.88 : 1.0);
    setSkyCrates((prev) => prev.filter((c) => c.id !== crate.id));
    setDeckCrates((prev) => [...prev, crate]);
    setStatus('building');
  };

  const moveBackToSky = (crate: CrateToken) => {
    if (status === 'success') return;
    playTap();
    setDeckCrates((prev) => prev.filter((c) => c.id !== crate.id));
    setSkyCrates((prev) => [...prev, crate]);
    setStatus('building');
  };

  const handleDropOnDeck = (e: React.DragEvent) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedCrateId;
    if (!id) return;
    const found = skyCrates.find((c) => c.id === id);
    if (found) {
      moveToDeck(found);
    }
    setDraggedCrateId(null);
  };

  const handleCheckSail = () => {
    const builtSentence = deckCrates.map((c) => c.word).join(' ');
    const targetSentence = puzzle.words.join(' ');

    if (builtSentence === targetSentence) {
      setStatus('success');
      setSailing(true);
      onCompleteGame();
      playFanfare();
      confetti({
        particleCount: 70,
        spread: 68,
        origin: { y: 0.65 },
        colors: ['#2E9E6B', '#F5B041', '#1FA2A6'],
      });
      speakText(`Awesome! ${targetSentence}`, 0.96);
      onEarnStars(2, 'Sailed the Omani Dhow!');
    } else {
      setStatus('wrong');
      setShowHint(true);
      playGentleNudge();
      speakText(`Almost ready to sail! Hint: ${puzzle.hint}`, 0.94);
    }
  };

  const nextPuzzle = () => {
    playSuccess();
    setPuzzleIdx((prev) => (prev + 1) % puzzles.length);
  };

  const nextExpectedWord = puzzle.words[deckCrates.length];

  return (
    <div className="space-y-4">
      {/* Header Prompt */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl border ${
          darkMode
            ? 'bg-[#1E293B] border-slate-700 text-white'
            : 'bg-white border-[#E2E8F0] shadow-classic'
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="text-3xl">{puzzle.emoji}</span>
          <div>
            <div className="font-display font-bold text-base sm:text-lg">
              Dhow Boat Sentence Builder ({puzzleIdx + 1}/{puzzles.length})
            </div>
            <p className={`text-xs sm:text-sm ${darkMode ? 'text-slate-300' : 'text-[#6E6259]'}`}>
              {puzzle.prompt} Drag or tap wooden crates onto the boat!
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTap();
              speakText(
                tier === 'little'
                  ? `${puzzle.prompt} Listen to the sentence: ${puzzle.words.join(' ')}`
                  : puzzle.prompt,
                tier === 'little' ? 0.84 : 0.96
              );
            }}
            aria-label="Hear sentence instructions"
            className="spring-btn w-12 h-12 rounded-2xl bg-[#1FA2A6] text-white flex items-center justify-center shadow-float-oasis cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              playTap();
              setShowHint(true);
              speakText(puzzle.hint, 0.95);
            }}
            className="spring-btn px-3.5 h-12 rounded-2xl bg-[#FFF4DC] text-[#B86805] font-display font-bold text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Lightbulb className="w-4 h-4" /> Hint
          </button>
          <button
            type="button"
            onClick={() => {
              playTap();
              setSkyCrates(shuffleCrates(puzzle.words));
              setDeckCrates([]);
              setStatus('building');
              setSailing(false);
            }}
            aria-label="Reset crates"
            className="spring-btn w-12 h-12 rounded-2xl bg-[#FDF8F2] border border-[#E05A47]/25 text-[#2C2520] flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Floating Sky + Wooden Omani Dhow Stage */}
      <div
        className={`relative rounded-[34px] p-4 sm:p-6 overflow-hidden border-2 ${
          darkMode
            ? 'bg-gradient-to-b from-[#13263A] via-[#17394F] to-[#126B72] border-[#1FA2A6]/40'
            : 'bg-gradient-to-b from-[#D7F4FA] via-[#EFFAF9] to-[#7CD4D6] border-white shadow-float-oasis'
        }`}
      >
        {/* Floating Sky Word Crates */}
        <div className="min-h-[112px] flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-5 relative z-10">
          <AnimatePresence>
            {skyCrates.map((crate, idx) => {
              const isHinted = showHint && crate.word === nextExpectedWord;
              return (
                <motion.button
                  key={crate.id}
                  layout
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  draggable
                  onDragStart={(e) => {
                    const dragEv = e as unknown as React.DragEvent;
                    dragEv.dataTransfer?.setData('text/plain', crate.id);
                    setDraggedCrateId(crate.id);
                  }}
                  onClick={() => moveToDeck(crate)}
                  style={{ animationDelay: `${idx * 0.35}s` }}
                  className={`spring-btn animate-float-gentle px-4 py-3 rounded-2xl border-2 font-display font-bold text-base sm:text-lg shadow-md cursor-grab active:cursor-grabbing ${
                    isHinted
                      ? 'bg-[#F5B041] text-white border-white ring-4 ring-[#F5B041]/50'
                      : 'bg-[#FFF3DC] text-[#5C3618] border-[#C98A4B]'
                  }`}
                >
                  📦 {crate.word}
                </motion.button>
              );
            })}
          </AnimatePresence>
          {skyCrates.length === 0 && (
            <div className="font-display font-bold text-sm text-[#137C80] bg-white/85 px-4 py-2 rounded-full">
              All crates loaded! Tap &ldquo;Set Sail!&rdquo; below ⛵
            </div>
          )}
        </div>

        {/* Gentle Hint Strip */}
        {showHint && status !== 'success' && (
          <div className="mb-4 max-w-md mx-auto bg-white/92 border border-[#F5B041] rounded-2xl px-4 py-2 text-center text-xs sm:text-sm font-bold text-[#9A5808] shadow-sm">
            💡 {puzzle.hint}
          </div>
        )}

        {/* Omani Wooden Dhow Boat (Drop Zone) */}
        <motion.div
          animate={
            sailing
              ? { x: [0, 36, 120], y: [0, -8, 0] }
              : { y: [0, -5, 0] }
          }
          transition={
            sailing
              ? { duration: 1.6, ease: 'easeInOut' }
              : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
          }
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropOnDeck}
          className="relative max-w-2xl mx-auto mt-2 mb-6 z-10"
        >
          {/* Omani Triangular Lateen Sail + Mast + Salem Captain */}
          <div className="flex items-end justify-center gap-3 -mb-2">
            <SalemMascot outfit={outfit} mood={status === 'success' ? 'cheering' : 'happy'} size={72} floating={false} />
            <svg viewBox="0 0 180 110" className="w-40 h-24 sm:w-48 sm:h-28 drop-shadow-md">
              <line x1="88" y1="12" x2="88" y2="108" stroke="#6E3F1D" strokeWidth="6" strokeLinecap="round" />
              <path
                d="M90 16 Q155 44 168 96 Q126 86 90 96 Z"
                fill="#FFFDF6"
                stroke="#E05A47"
                strokeWidth="3"
              />
              <path d="M92 56 Q130 62 152 72" stroke="#E05A47" strokeWidth="4" fill="none" />
              <polygon points="88,10 62,18 88,26" fill="#E05A47" />
            </svg>
          </div>

          {/* Dhow Wooden Deck Drop Area */}
          <div
            className={`min-h-[84px] rounded-t-[20px] rounded-b-[48px] px-4 py-4 border-4 flex flex-wrap items-center justify-center gap-2 transition-colors shadow-xl ${
              status === 'success'
                ? 'bg-[#8E5327] border-[#F5B041]'
                : status === 'wrong'
                ? 'bg-[#8E5327] border-[#E05A47]'
                : 'bg-[#8E5327] border-[#C98A4B]'
            }`}
          >
            {deckCrates.length === 0 ? (
              <span className="text-[#FCE9CE] font-display font-semibold text-sm sm:text-base flex items-center gap-2">
                <Anchor className="w-4 h-4" /> Drop or tap word crates onto the Dhow deck!
              </span>
            ) : (
              deckCrates.map((crate) => (
                <motion.button
                  key={crate.id}
                  layout
                  initial={{ scale: 0.75 }}
                  animate={{ scale: 1 }}
                  type="button"
                  onClick={() => moveBackToSky(crate)}
                  className="spring-btn min-h-[48px] px-3.5 py-2 rounded-xl bg-[#FFF7E6] text-[#4E2D13] border-2 border-[#F5B041] font-display font-bold text-base shadow cursor-pointer"
                >
                  {crate.word}
                </motion.button>
              ))
            )}
          </div>
        </motion.div>

        {/* Animated Turquoise Waves */}
        <div className="absolute bottom-0 inset-x-0 h-14 bg-[#1FA2A6]/90 overflow-hidden pointer-events-none">
          <div className="flex w-[200%] animate-wave text-white/40 text-2xl pt-2 tracking-widest">
            〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️
          </div>
        </div>

        {/* Action Row */}
        <div className="relative z-20 flex flex-wrap items-center justify-center gap-3 pt-2">
          {status !== 'success' ? (
            <button
              type="button"
              disabled={skyCrates.length > 0}
              onClick={handleCheckSail}
              className={`spring-btn px-7 h-14 rounded-2xl font-display font-bold text-lg flex items-center gap-2 shadow-lg cursor-pointer ${
                skyCrates.length === 0
                  ? 'bg-[#E05A47] text-white'
                  : 'bg-white/75 text-[#6E6259] cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-5 h-5" /> Set Sail! ⛵
            </button>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => speakText(puzzle.words.join(' '), 0.9)}
                className="spring-btn px-5 h-14 rounded-2xl bg-white text-[#137C80] font-display font-bold flex items-center gap-2 shadow cursor-pointer"
              >
                <Volume2 className="w-5 h-5" /> Hear Sentence
              </button>
              <button
                type="button"
                onClick={nextPuzzle}
                className="spring-btn px-7 h-14 rounded-2xl bg-[#2E9E6B] text-white font-display font-bold text-lg flex items-center gap-2 shadow-lg cursor-pointer"
              >
                Next Voyage <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
