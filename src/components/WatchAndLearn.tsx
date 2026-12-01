import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Play,
  Pause,
  RotateCcw,
  Turtle,
  Volume2,
  Star,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Lightbulb,
} from 'lucide-react';
import { GradeTier, OutfitId, VideoLesson, VocabHighlight } from '../types';
import { FLASHCARDS, VIDEO_LESSONS } from '../data/curriculum';
import { SalemMascot, SaraMascot } from './SalemMascot';
import {
  playFanfare,
  playGentleNudge,
  playPop,
  playSuccess,
  playTap,
  speakText,
  stopSpeaking,
} from '../utils/sound';

interface WatchAndLearnProps {
  tier: GradeTier;
  outfit: OutfitId;
  darkMode: boolean;
  showArabic: boolean;
  completedLessons: string[];
  onCompleteLesson: (lessonId: string) => void;
  onEarnStars: (amount: number, reason: string) => void;
}

export const WatchAndLearn: React.FC<WatchAndLearnProps> = ({
  tier,
  outfit,
  darkMode,
  showArabic,
  completedLessons,
  onCompleteLesson,
  onEarnStars,
}) => {
  const tierLessons = useMemo(
    () => VIDEO_LESSONS.filter((l) => l.tier === tier),
    [tier]
  );
  const tierFlashcards = useMemo(() => FLASHCARDS[tier], [tier]);

  const [selectedLessonId, setSelectedLessonId] = useState<string>(tierLessons[0]?.id ?? '');
  const lesson: VideoLesson =
    tierLessons.find((l) => l.id === selectedLessonId) || tierLessons[0];

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [slowMode, setSlowMode] = useState(tier === 'little');
  const [pauseModalOpen, setPauseModalOpen] = useState(false);
  const [pauseCompleted, setPauseCompleted] = useState(false);
  const [pauseRewarded, setPauseRewarded] = useState(false);
  const [pauseFeedback, setPauseFeedback] = useState<'idle' | 'wrong' | 'correct'>('idle');
  const [lessonCompleted, setLessonCompleted] = useState(false);
  const [activeVocab, setActiveVocab] = useState<VocabHighlight | null>(null);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  const lastSpokenCueId = useRef<string | null>(null);
  const currentTimeRef = useRef<number>(0);
  const pauseTimeoutRef = useRef<number | null>(null);

  // Sync default slow mode for KG1-Grade 2 learners
  useEffect(() => {
    setSelectedLessonId(tierLessons[0]?.id ?? '');
    setSlowMode(tier === 'little');
    setActiveCardId(null);
  }, [tier, tierLessons]);

  useEffect(() => {
    stopSpeaking();
    if (pauseTimeoutRef.current) window.clearTimeout(pauseTimeoutRef.current);
    setIsPlaying(false);
    setCurrentTime(0);
    currentTimeRef.current = 0;
    setPauseModalOpen(false);
    setPauseCompleted(false);
    setPauseRewarded(false);
    setPauseFeedback('idle');
    setLessonCompleted(completedLessons.includes(lesson.id));
    setActiveVocab(null);
    lastSpokenCueId.current = null;
  }, [lesson.id]);

  // Cleanup speech & timers on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      if (pauseTimeoutRef.current) window.clearTimeout(pauseTimeoutRef.current);
    };
  }, []);

  const currentCue = useMemo(() => {
    return (
      lesson.cues.find((c) => currentTime >= c.startSec && currentTime < c.endSec) ||
      lesson.cues[lesson.cues.length - 1]
    );
  }, [lesson.cues, currentTime]);

  // Clean playback timer — all side effects happen outside state updater (StrictMode safe!)
  useEffect(() => {
    if (!isPlaying || pauseModalOpen) return;
    const tickMs = 150;
    const rate = slowMode ? 0.78 : 1.0;

    const timer = window.setInterval(() => {
      const prev = currentTimeRef.current;
      const next = prev + (tickMs / 1000) * rate;

      // Trigger Interactive Pause checkpoint!
      if (
        !pauseCompleted &&
        prev < lesson.interactivePause.triggerSec &&
        next >= lesson.interactivePause.triggerSec
      ) {
        currentTimeRef.current = lesson.interactivePause.triggerSec;
        setCurrentTime(lesson.interactivePause.triggerSec);
        setIsPlaying(false);
        setPauseModalOpen(true);
        playPop();
        speakText(lesson.interactivePause.audioPrompt, slowMode ? 0.8 : 0.98);
        return;
      }

      // End of video
      if (next >= lesson.durationSec) {
        currentTimeRef.current = lesson.durationSec;
        setCurrentTime(lesson.durationSec);
        setIsPlaying(false);
        if (!lessonCompleted) {
          setLessonCompleted(true);
          onCompleteLesson(lesson.id);
          playFanfare();
          confetti({
            particleCount: 70,
            spread: 68,
            origin: { y: 0.65 },
            colors: ['#2E9E6B', '#F5B041', '#1FA2A6', '#E05A47'],
          });
          onEarnStars(3, `Finished "${lesson.title}"`);
        }
        return;
      }

      currentTimeRef.current = next;
      setCurrentTime(next);
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [
    isPlaying,
    pauseModalOpen,
    slowMode,
    pauseCompleted,
    lesson,
    lessonCompleted,
    onCompleteLesson,
    onEarnStars,
  ]);

  // Speak subtitle cue automatically when entering a new cue while playing
  useEffect(() => {
    if (!isPlaying || pauseModalOpen || !currentCue) return;
    if (lastSpokenCueId.current !== currentCue.id) {
      lastSpokenCueId.current = currentCue.id;
      speakText(currentCue.text, slowMode ? 0.78 : 1.0);
    }
  }, [isPlaying, pauseModalOpen, currentCue, slowMode]);

  const seekTo = (sec: number) => {
    const clamped = Math.max(0, Math.min(lesson.durationSec, sec));
    currentTimeRef.current = clamped;
    setCurrentTime(clamped);
    lastSpokenCueId.current = null;
  };

  const togglePlay = () => {
    playTap();
    if (currentTime >= lesson.durationSec) {
      seekTo(0);
      setPauseCompleted(false);
      setPauseFeedback('idle');
      setIsPlaying(true);
      return;
    }
    if (isPlaying) {
      stopSpeaking();
      setIsPlaying(false);
    } else {
      lastSpokenCueId.current = null;
      setIsPlaying(true);
    }
  };

  const handleRestart = () => {
    playTap();
    stopSpeaking();
    seekTo(0);
    setPauseCompleted(false);
    setPauseModalOpen(false);
    setPauseFeedback('idle');
    setIsPlaying(true);
  };

  const handleToggleSlow = () => {
    playPop();
    const nextSlow = !slowMode;
    setSlowMode(nextSlow);
    if (isPlaying && currentCue) {
      speakText(currentCue.text, nextSlow ? 0.78 : 1.0);
    }
  };

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetSec = ratio * lesson.durationSec;
    playTap();
    seekTo(targetSec);
    if (targetSec < lesson.interactivePause.triggerSec) {
      setPauseCompleted(false);
    }
  };

  const handlePauseAnswer = (option: { isCorrect: boolean; label: string }) => {
    if (pauseFeedback === 'correct') return;

    if (option.isCorrect) {
      setPauseFeedback('correct');
      setPauseCompleted(true);
      playSuccess();
      confetti({
        particleCount: 55,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#2E9E6B', '#F5B041', '#1FA2A6'],
      });
      speakText(lesson.interactivePause.celebrationText, slowMode ? 0.82 : 1.0);
      if (!pauseRewarded) {
        setPauseRewarded(true);
        onEarnStars(2, 'Interactive Pause Bonus!');
      }
      pauseTimeoutRef.current = window.setTimeout(() => {
        setPauseModalOpen(false);
        setPauseFeedback('idle');
        lastSpokenCueId.current = null;
        setIsPlaying(true);
      }, 1500);
    } else {
      setPauseFeedback('wrong');
      playGentleNudge();
      speakText(`Almost! Hint: ${lesson.interactivePause.hint}`, slowMode ? 0.82 : 1.0);
    }
  };

  const handleTapVocab = (vocab: VocabHighlight) => {
    playPop();
    setIsPlaying(false);
    setActiveVocab(vocab);
    speakText(`${vocab.word}. ${vocab.meaning}`, 0.82);
  };

  const progressPct = Math.min(100, (currentTime / lesson.durationSec) * 100);
  const checkpointPct = (lesson.interactivePause.triggerSec / lesson.durationSec) * 100;

  // Render interactive clickable subtitle words
  const renderInteractiveSubtitle = () => {
    const tokens = currentCue.text.split(' ');
    const highlightMap = new Map<string, VocabHighlight>();
    (currentCue.highlights || []).forEach((h) =>
      highlightMap.set(h.word.toLowerCase(), h)
    );

    return (
      <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 leading-relaxed">
        {tokens.map((rawWord, idx) => {
          const clean = rawWord.replace(/[^a-zA-Z]/g, '').toLowerCase();
          const match = highlightMap.get(clean);
          if (match) {
            return (
              <button
                key={`${rawWord}-${idx}`}
                type="button"
                onClick={() => handleTapVocab(match)}
                className="spring-btn min-h-[42px] min-w-0 inline-flex items-center gap-1 px-3 py-1 rounded-2xl bg-[#FFF3D6] text-[#B86805] border-2 border-[#F5B041] font-display font-bold text-lg sm:text-xl shadow-sm cursor-pointer"
              >
                <span>{match.emoji}</span>
                <span>{rawWord}</span>
              </button>
            );
          }
          return (
            <span
              key={`${rawWord}-${idx}`}
              onClick={() => {
                playTap();
                speakText(clean || rawWord, slowMode ? 0.78 : 0.95);
              }}
              className={`font-display font-semibold text-lg sm:text-xl cursor-pointer hover:text-[#1FA2A6] transition-colors ${
                darkMode ? 'text-white' : 'text-[#2C2520]'
              }`}
            >
              {rawWord}
            </span>
          );
        })}
      </p>
    );
  };

  const sceneImage = {
    oasis: '/images/scene-oasis.jpg',
    harbour: '/images/scene-harbour.jpg',
    souq: '/images/scene-souq.jpg',
    fort: '/images/scene-fort.jpg',
  }[currentCue.scene];

  return (
    <div className="space-y-5">
      {/* Structured Video Course & Lectures Selector */}
      <div
        className={`rounded-2xl p-3.5 sm:p-4 border ${
          darkMode
            ? 'bg-[#152036] border-slate-700'
            : 'bg-white border-[#DCE4F0] shadow-classic'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className={`font-serif-classic font-bold text-sm sm:text-base flex items-center gap-2 ${darkMode ? 'text-white' : 'text-[#162D59]'}`}>
            <span>🎬</span> Video Course Lectures
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#CCFBF1] text-[#0F766E] text-xs font-bold">
            {tierLessons.filter((l) => completedLessons.includes(l.id)).length}/{tierLessons.length} Completed
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {tierLessons.map((item, idx) => {
            const active = item.id === lesson.id;
            const done = completedLessons.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playTap();
                  setSelectedLessonId(item.id);
                }}
                className={`spring-btn px-3.5 py-2.5 rounded-xl border flex items-center gap-2.5 text-left cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#162D59] to-[#234685] text-white border-[#162D59] shadow-sm'
                    : darkMode
                    ? 'bg-[#0B1324] text-slate-200 border-slate-700 hover:border-slate-500'
                    : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#162D59] hover:bg-white'
                }`}
              >
                <span className="text-xl shrink-0">{item.thumbnailEmoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-xs sm:text-sm leading-tight flex items-center justify-between gap-1">
                    <span className="truncate">
                      L{idx + 1}: {item.title}
                    </span>
                    {done && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${active ? 'text-[#FCD34D]' : 'text-[#0F766E]'}`}
                      />
                    )}
                  </div>
                  <div className={`text-[11px] mt-0.5 ${active ? 'text-slate-200' : darkMode ? 'text-slate-400' : 'text-[#64748B]'}`}>
                    {item.displayDuration} • {item.badge}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Laptop 2-Column / Mobile Stacked Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (8/12 on laptop): Classic Lesson Theater Card */}
        <div
          className={`lg:col-span-8 rounded-2xl overflow-hidden border transition-colors ${
            darkMode
              ? 'bg-[#152036] border-slate-700 shadow-elevated'
              : 'bg-white border-[#DCE4F0] shadow-classic'
          }`}
        >
        {/* Realistic Animated Storybook Viewport */}
        <div className="relative aspect-[16/10] sm:aspect-[16/9] bg-[#162D59] overflow-hidden select-none">
          {/* Smoothly Crossfading & Gently Panning Realistic Scene Illustration */}
          <AnimatePresence mode="wait">
            <motion.img
              key={currentCue.scene}
              src={sceneImage}
              alt={`${currentCue.scene} Oman learning scene`}
              initial={{ opacity: 0.4, scale: 1.04 }}
              animate={
                isPlaying
                  ? { opacity: 1, scale: [1.02, 1.09, 1.02], x: [0, -10, 0] }
                  : { opacity: 1, scale: 1.02, x: 0 }
              }
              exit={{ opacity: 0.3 }}
              transition={
                isPlaying
                  ? { opacity: { duration: 0.45 }, scale: { duration: 14, repeat: Infinity, ease: 'easeInOut' }, x: { duration: 14, repeat: Infinity, ease: 'easeInOut' } }
                  : { duration: 0.45 }
              }
              className="absolute inset-0 w-full h-full object-cover"
            />
          </AnimatePresence>

          {/* Warm Cinematic Sunbeam & Foreground Contrast Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/65 via-transparent to-[#0F172A]/20 pointer-events-none" />
          <div className="absolute top-3 right-6 w-24 h-24 rounded-full bg-[#FDE68A]/30 blur-2xl animate-twinkle pointer-events-none" />

          {/* Floating Sunlight Sparkles when Playing */}
          {isPlaying && (
            <>
              <span className="absolute top-[22%] left-[18%] text-lg animate-twinkle pointer-events-none">✨</span>
              <span
                className="absolute top-[28%] right-[20%] text-base animate-twinkle pointer-events-none"
                style={{ animationDelay: '0.8s' }}
              >
                ✨
              </span>
            </>
          )}

          {/* Animated Characters on Foreground Stage with Soft Ground Shadow */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-end gap-4 sm:gap-8">
            <motion.div
              animate={
                isPlaying && currentCue.speaker === 'Salem'
                  ? { y: [0, -10, 0], scale: [1, 1.06, 1] }
                  : { y: [0, -2, 0] }
              }
              transition={
                isPlaying && currentCue.speaker === 'Salem'
                  ? { duration: 0.65, repeat: Infinity }
                  : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
              }
              className="relative"
            >
              {currentCue.speaker === 'Salem' && isPlaying && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-white/95 text-[#162D59] font-bold text-xs shadow-md whitespace-nowrap">
                  Salem 🔊
                </span>
              )}
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-16 h-3 rounded-full bg-black/30 blur-sm pointer-events-none" />
              <SalemMascot outfit={outfit} mood={lessonCompleted ? 'cheering' : 'happy'} size={94} floating={false} />
            </motion.div>

            <motion.div
              animate={
                isPlaying && currentCue.speaker === 'Sara'
                  ? { y: [0, -10, 0], scale: [1, 1.06, 1] }
                  : { y: [0, -2, 0] }
              }
              transition={
                isPlaying && currentCue.speaker === 'Sara'
                  ? { duration: 0.65, repeat: Infinity }
                  : { duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }
              }
              className="relative"
            >
              {currentCue.speaker === 'Sara' && isPlaying && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-white/95 text-[#0F766E] font-bold text-xs shadow-md whitespace-nowrap">
                  Sara 🔊
                </span>
              )}
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-14 h-3 rounded-full bg-black/30 blur-sm pointer-events-none" />
              <SaraMascot size={82} />
            </motion.div>
          </div>

          {/* Top Lesson Badge Overlay */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#2C2520] font-display font-bold text-xs sm:text-sm shadow">
              {lesson.thumbnailEmoji} {lesson.title}
            </span>
            {slowMode && (
              <span className="px-2.5 py-1 rounded-full bg-[#1FA2A6] text-white font-display font-bold text-xs shadow">
                🐢 0.75x Slow
              </span>
            )}
          </div>

          {/* Giant Tap-to-Play Overlay when Paused (and modal closed) */}
          {!isPlaying && !pauseModalOpen && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label="Play video lesson"
              className="absolute inset-0 bg-[#2C2520]/18 flex items-center justify-center cursor-pointer group"
            >
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#E05A47] text-white flex items-center justify-center shadow-[0_14px_34px_rgba(224,90,71,0.55)] border-4 border-white"
              >
                <Play className="w-10 h-10 sm:w-11 sm:h-11 fill-white ml-1" />
              </motion.div>
            </button>
          )}

          {/* INTERACTIVE PAUSE FLOATING CARD OVERLAY */}
          <AnimatePresence>
            {pauseModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-[#2C2520]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 z-20"
              >
                <motion.div
                  initial={{ scale: 0.85, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                  className="w-full max-w-md bg-white rounded-[28px] p-4 sm:p-5 shadow-2xl border-2 border-[#F5B041]"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3D6] text-[#B86805] font-display font-bold text-xs">
                      <Sparkles className="w-3.5 h-3.5" /> Interactive Pause {!pauseRewarded ? '(+2 ⭐)' : '✓'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        speakText(lesson.interactivePause.audioPrompt, slowMode ? 0.8 : 0.98);
                      }}
                      aria-label="Hear question"
                      className="spring-btn w-12 h-12 rounded-2xl bg-[#1FA2A6] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>

                  <p className="font-display font-bold text-base sm:text-lg text-[#2C2520] mb-3">
                    {lesson.interactivePause.prompt}
                  </p>

                  <div className="grid grid-cols-3 gap-2">
                    {lesson.interactivePause.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handlePauseAnswer(opt)}
                        className={`spring-btn min-h-[58px] rounded-2xl p-2 border-2 flex flex-col items-center justify-center gap-1 font-display font-bold text-sm cursor-pointer ${
                          pauseFeedback === 'correct' && opt.isCorrect
                            ? 'bg-[#2E9E6B] text-white border-[#2E9E6B]'
                            : 'bg-[#FDF8F2] text-[#2C2520] border-[#F5B041]/40 hover:border-[#1FA2A6]'
                        }`}
                      >
                        <span className="text-2xl">{opt.emoji}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>

                  {pauseFeedback === 'wrong' && (
                    <div className="mt-2.5 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FFF4DC] text-[#9A5808] text-xs font-bold">
                      <Lightbulb className="w-4 h-4 shrink-0" />
                      <span>Hint: {lesson.interactivePause.hint}</span>
                    </div>
                  )}
                  {pauseFeedback === 'correct' && (
                    <div className="mt-2.5 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#E4F8EE] text-[#1E7A50] text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{lesson.interactivePause.celebrationText}</span>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Interactive Clickable Timeline Scrubber + Checkpoint Star */}
        <div className="px-4 sm:px-6 pt-4 pb-2">
          <div
            onClick={handleTimelineClick}
            role="slider"
            aria-label="Lesson timeline"
            aria-valuemin={0}
            aria-valuemax={lesson.durationSec}
            aria-valuenow={Math.floor(currentTime)}
            tabIndex={0}
            className="relative h-6 flex items-center cursor-pointer group"
          >
            <div className={`w-full h-3 rounded-full overflow-hidden ${darkMode ? 'bg-slate-700' : 'bg-[#F2E9DF]'}`}>
              <div
                className="h-full bg-gradient-to-r from-[#E05A47] via-[#F5B041] to-[#1FA2A6] rounded-full transition-all duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Interactive Pause Star Marker on Timeline */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                playPop();
                seekTo(lesson.interactivePause.triggerSec);
                setIsPlaying(false);
                setPauseFeedback('idle');
                setPauseModalOpen(true);
                speakText(lesson.interactivePause.audioPrompt, slowMode ? 0.8 : 0.98);
              }}
              title="Jump to Interactive Pause Checkpoint"
              style={{ left: `${checkpointPct}%` }}
              className="absolute -translate-x-1/2 w-8 h-8 rounded-full bg-white shadow-md border-2 border-[#F5B041] flex items-center justify-center cursor-pointer hover:scale-110 transition-transform"
            >
              <Star
                className={`w-4 h-4 ${
                  pauseCompleted ? 'fill-[#2E9E6B] text-[#2E9E6B]' : 'fill-[#F5B041] text-[#F5B041]'
                }`}
              />
            </button>
          </div>
          <div className={`flex justify-between text-xs font-bold mt-1 ${darkMode ? 'text-slate-400' : 'text-[#6E6259]'}`}>
            <span>{Math.floor(currentTime)}s</span>
            <span className="text-[#E05A47]">★ Pause at {lesson.interactivePause.triggerSec}s</span>
            <span>{lesson.durationSec}s</span>
          </div>
        </div>

        {/* BIG INTERACTIVE SUBTITLES BOX */}
        <div className="px-4 sm:px-6 py-3">
          <div
            className={`rounded-2xl p-4 sm:p-5 border text-center transition-colors ${
              darkMode
                ? 'bg-[#0F172A] border-slate-700'
                : 'bg-[#FAFBFD] border-[#E2E8F0]'
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] mb-2">
              Tap golden words to hear
            </div>
            {renderInteractiveSubtitle()}

            {/* Floating Vocabulary Tooltip Card when a subtitle word is tapped */}
            <AnimatePresence>
              {activeVocab && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  className="mt-3 inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#1B365D] text-white shadow-md"
                >
                  <span className="text-2xl">{activeVocab.emoji}</span>
                  <div className="text-left">
                    <div className="font-bold text-sm capitalize flex items-center gap-2">
                      <span>{activeVocab.word}</span>
                      {showArabic && activeVocab.arabicHint && (
                        <span className="px-2 py-0.5 rounded-md bg-white/15 text-xs font-bold text-[#FCD34D]">
                          {activeVocab.arabicHint}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-200">{activeVocab.meaning}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveVocab(null)}
                    aria-label="Close meaning tooltip"
                    className="ml-1 text-white/80 hover:text-white font-bold text-sm px-2 py-1 cursor-pointer"
                  >
                    ✕
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Classic Clean Video Controls Row */}
        <div className="px-4 sm:px-6 pb-5 pt-1 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className="spring-btn px-5 h-12 rounded-xl bg-gradient-to-r from-[#162D59] to-[#234685] hover:from-[#102447] hover:to-[#1B3B72] text-white font-bold text-sm sm:text-base flex items-center gap-2 shadow-sm cursor-pointer"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
              <span>{isPlaying ? 'Pause' : currentTime > 0 && currentTime < lesson.durationSec ? 'Continue' : 'Play Lesson'}</span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              aria-label="Replay lesson"
              className={`spring-btn w-12 h-12 rounded-xl border flex items-center justify-center cursor-pointer ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                  : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#162D59] hover:bg-[#DBEAFE]'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Slow Audio (0.75x) Button */}
            <button
              type="button"
              onClick={handleToggleSlow}
              className={`spring-btn px-3.5 sm:px-4 h-12 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 border cursor-pointer ${
                slowMode
                  ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-sm'
                  : darkMode
                  ? 'bg-slate-800 text-slate-200 border-slate-700'
                  : 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4] hover:bg-[#CCFBF1]'
              }`}
            >
              <Turtle className="w-4 h-4 shrink-0" />
              <span>Slow (0.75x)</span>
            </button>

            {/* Quick Speak Current Line */}
            <button
              type="button"
              onClick={() => {
                playTap();
                speakText(currentCue.text, slowMode ? 0.78 : 1.0);
              }}
              aria-label="Read subtitle aloud"
              className="spring-btn w-12 h-12 rounded-xl bg-gradient-to-r from-[#D97706] to-[#F59E0B] hover:from-[#B45309] hover:to-[#D97706] text-white flex items-center justify-center shadow-sm cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN (4/12 on laptop): Key Vocabulary Word Cards */}
      <div
        className={`lg:col-span-4 rounded-2xl p-4 sm:p-5 border transition-colors ${
          darkMode
            ? 'bg-[#152036] border-slate-700 text-white'
            : 'bg-white border-[#DCE4F0] text-[#0F172A] shadow-classic'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div>
            <h3 className={`font-serif-classic font-bold text-base sm:text-lg flex items-center gap-2 ${darkMode ? 'text-white' : 'text-[#162D59]'}`}>
              <span>🃏</span> Word Cards
            </h3>
            <p className={`text-xs mt-0.5 ${darkMode ? 'text-slate-300' : 'text-[#64748B]'}`}>
              Tap any card to hear &amp; learn
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E] font-bold text-[11px] shrink-0">
            🔊 Audio
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
          {tierFlashcards.map((card) => {
            const isSelected = activeCardId === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  playPop();
                  setActiveCardId(card.id);
                  speakText(`${card.word}. ${card.example}`, slowMode ? 0.8 : 0.96);
                }}
                className={`spring-btn rounded-xl p-3 border text-left flex items-start gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFFBEB] border-[#D97706] text-[#0F172A] ring-2 ring-[#F59E0B]/25'
                    : darkMode
                    ? 'bg-[#0B1324] border-slate-700 text-white hover:border-[#0D9488]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A] hover:border-[#162D59] hover:bg-white'
                }`}
              >
                <span className="text-2xl sm:text-3xl shrink-0 mt-0.5">{card.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-extrabold text-sm sm:text-base leading-tight truncate">
                      {card.word}
                    </span>
                    <Volume2
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-[#D97706]' : 'text-[#0F766E]'
                      }`}
                    />
                  </div>
                  {showArabic && (
                    <div className="text-xs font-bold text-[#0F766E] mt-0.5">{card.arabicHint}</div>
                  )}
                  <div
                    className={`text-[11px] sm:text-xs mt-1 leading-snug ${
                      isSelected ? 'text-[#475569]' : darkMode ? 'text-slate-300' : 'text-[#64748B]'
                    }`}
                  >
                    {card.meaning}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {activeCardId && (
          <div
            className={`mt-3 px-3.5 py-2.5 rounded-xl border text-xs font-semibold space-y-2 ${
              darkMode
                ? 'bg-[#0B1324] border-slate-700 text-slate-200'
                : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#162D59]'
            }`}
          >
            <div>
              💬 &ldquo;{tierFlashcards.find((c) => c.id === activeCardId)?.example}&rdquo;
            </div>
            <button
              type="button"
              onClick={() => {
                const c = tierFlashcards.find((item) => item.id === activeCardId);
                if (c) speakText(c.example, 0.78);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
            >
              🐢 Read Example Slowly
            </button>
          </div>
        )}
      </div>
      </div>

      {/* Young Scholars Exam Prep Passage Card (Grades 7-9) */}
      {lesson.scholarNote && (
        <div
          className={`rounded-2xl p-5 sm:p-6 border ${
            darkMode
              ? 'bg-[#1E293B] border-slate-700 text-slate-100'
              : 'bg-white border-[#E2E8F0] text-[#1E293B] shadow-classic'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-[#1B365D] dark:text-[#FCD34D] font-bold text-xs uppercase tracking-wider">
              <BookOpen className="w-4 h-4 text-[#0F766E]" />
              <span className={darkMode ? 'text-teal-300' : 'text-[#1B365D]'}>
                {lesson.scholarNote.topic}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                playTap();
                speakText(lesson.scholarNote!.passage, slowMode ? 0.82 : 0.96);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#EBF0F7] text-[#1B365D] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#1B365D] hover:text-white transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" /> Listen Passage
            </button>
          </div>
          <p className={`text-sm sm:text-base leading-relaxed ${darkMode ? 'text-slate-200' : 'text-[#334155]'}`}>
            {lesson.scholarNote.passage}
          </p>
          <ul className="mt-4 space-y-2 border-t border-[#E2E8F0]/60 pt-3">
            {lesson.scholarNote.keyTakeaways.map((tip, i) => (
              <li
                key={i}
                className={`text-xs sm:text-sm flex items-start gap-2 ${
                  darkMode ? 'text-slate-300' : 'text-[#475569]'
                }`}
              >
                <span className="text-[#0F766E] font-bold">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
