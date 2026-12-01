import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Lightbulb,
  Mic,
  MicOff,
  PenTool,
  RotateCcw,
  Sparkles,
  Turtle,
  Volume2,
} from 'lucide-react';
import { GradeTier, OutfitId, SkillMode } from '../types';
import {
  LISTENING_EXERCISES,
  READING_STORIES,
  SPEAKING_PROMPTS,
  SPELLING_WORDS,
  WRITING_PROMPTS,
} from '../data/skillsData';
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

interface SkillsStudioProps {
  tier: GradeTier;
  outfit: OutfitId;
  darkMode: boolean;
  showArabic: boolean;
  initialMode?: SkillMode;
  onModeChange?: (mode: SkillMode) => void;
  completedSkills: SkillMode[];
  onCompleteSkill: (skill: SkillMode, itemId: string) => void;
  onEarnStars: (amount: number, reason: string) => void;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function calculateSpeechMatch(target: string, spoken: string): number {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean);

  const targetWords = clean(target);
  const spokenWords = clean(spoken);
  if (targetWords.length === 0) return 0;

  let matched = 0;
  targetWords.forEach((tw) => {
    if (spokenWords.some((sw) => sw === tw || sw.startsWith(tw.slice(0, 3)) || tw.startsWith(sw.slice(0, 3)))) {
      matched += 1;
    }
  });
  return Math.round((matched / targetWords.length) * 100);
}

function shuffleLetters(word: string): { id: string; char: string }[] {
  const letters = word.split('').map((char, idx) => ({ id: `${idx}-${char}`, char }));
  for (let attempt = 0; attempt < 6; attempt++) {
    const copy = [...letters].sort(() => Math.random() - 0.5);
    if (copy.map((l) => l.char).join('') !== word) return copy;
  }
  return letters.reverse();
}

export const SkillsStudio: React.FC<SkillsStudioProps> = ({
  tier,
  outfit,
  darkMode,
  showArabic,
  initialMode = 'listening',
  onModeChange,
  completedSkills,
  onCompleteSkill,
  onEarnStars,
}) => {
  const [mode, setMode] = useState<SkillMode>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleSwitchMode = (nextMode: SkillMode) => {
    setMode(nextMode);
    onModeChange?.(nextMode);
  };

  // --- LISTENING STATE ---
  const listeningList = useMemo(() => LISTENING_EXERCISES[tier], [tier]);
  const [listenIdx, setListenIdx] = useState(0);
  const [isAudioSpeaking, setIsAudioSpeaking] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [listenSolved, setListenSolved] = useState(false);
  const [listenWrong, setListenWrong] = useState<string[]>([]);
  const listenEx = listeningList[listenIdx] || listeningList[0];

  // --- READING STATE ---
  const readingList = useMemo(() => READING_STORIES[tier], [tier]);
  const [readIdx, setReadIdx] = useState(0);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const [readingAuto, setReadingAuto] = useState(false);
  const [readSolved, setReadSolved] = useState(false);
  const [readWrong, setReadWrong] = useState<string[]>([]);
  const readStory = readingList[readIdx] || readingList[0];
  const readingAutoRef = useRef(false);

  // --- SPEAKING STATE ---
  const speakingList = useMemo(() => SPEAKING_PROMPTS[tier], [tier]);
  const [speakIdx, setSpeakIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [spokenText, setSpokenText] = useState<string>('');
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [speakSolved, setSpeakSolved] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speakPrompt = speakingList[speakIdx] || speakingList[0];
  const hasSpeechRec = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);

  // --- WRITING (WORD + SENTENCE) STATE ---
  const [writeSubMode, setWriteSubMode] = useState<'words' | 'sentence'>(
    tier === 'little' ? 'words' : 'sentence'
  );
  const spellingList = useMemo(() => SPELLING_WORDS[tier], [tier]);
  const [spellIdx, setSpellIdx] = useState(0);
  const spellItem = spellingList[spellIdx] || spellingList[0];
  const [bankTiles, setBankTiles] = useState<{ id: string; char: string }[]>(() =>
    shuffleLetters(spellItem.word)
  );
  const [placedTiles, setPlacedTiles] = useState<{ id: string; char: string }[]>([]);
  const [spellSolved, setSpellSolved] = useState(false);

  const writingList = useMemo(() => WRITING_PROMPTS[tier], [tier]);
  const [writeIdx, setWriteIdx] = useState(0);
  const writePrompt = writingList[writeIdx] || writingList[0];
  const [draftText, setDraftText] = useState('');
  const [showSample, setShowSample] = useState(false);
  const [writeSubmitted, setWriteSubmitted] = useState(false);
  const [writeFeedback, setWriteFeedback] = useState<string>('');

  // Reset indices when grade tier changes
  useEffect(() => {
    stopSpeaking();
    readingAutoRef.current = false;
    recognitionRef.current?.stop();
    setListenIdx(0);
    setListenSolved(false);
    setListenWrong([]);
    setShowTranscript(false);
    setReadIdx(0);
    setActiveSentenceIdx(null);
    setReadingAuto(false);
    setReadSolved(false);
    setReadWrong([]);
    setSpeakIdx(0);
    setIsRecording(false);
    setSpokenText('');
    setMatchScore(null);
    setMicError(null);
    setSpeakSolved(false);
    setSpellIdx(0);
    setWriteSubMode(tier === 'little' ? 'words' : 'sentence');
    setWriteIdx(0);
    setDraftText('');
    setShowSample(false);
    setWriteSubmitted(false);
    setWriteFeedback('');
  }, [tier]);

  // Reset spelling board when word changes
  useEffect(() => {
    setBankTiles(shuffleLetters(spellItem.word));
    setPlacedTiles([]);
    setSpellSolved(false);
  }, [spellItem]);

  // Cleanup audio & mic on unmount or mode change
  useEffect(() => {
    return () => {
      stopSpeaking();
      readingAutoRef.current = false;
      recognitionRef.current?.stop();
    };
  }, [mode]);

  // --- LISTENING HANDLERS ---
  const handlePlayListening = (slow = false) => {
    playTap();
    setIsAudioSpeaking(true);
    speakText(listenEx.audioScript, slow ? 0.76 : 0.96, () => {
      setIsAudioSpeaking(false);
    });
  };

  const handleAnswerListening = (optId: string) => {
    if (listenSolved) return;
    if (optId === listenEx.correctId) {
      setListenSolved(true);
      onCompleteSkill('listening', listenEx.id);
      playSuccess();
      confetti({ particleCount: 55, spread: 62, origin: { y: 0.65 } });
      speakText('Great listening! You picked the right answer!', 0.96);
      onEarnStars(2, 'Listening Skill Star!');
    } else {
      playGentleNudge();
      if (!listenWrong.includes(optId)) setListenWrong((p) => [...p, optId]);
      speakText(`Good try! ${listenEx.tip}`, 0.92);
    }
  };

  const nextListening = () => {
    playPop();
    stopSpeaking();
    setListenIdx((i) => (i + 1) % listeningList.length);
    setListenSolved(false);
    setListenWrong([]);
    setShowTranscript(false);
  };

  // --- READING HANDLERS ---
  const readSentenceAt = (idx: number, autoContinue: boolean, slow = false) => {
    if (idx >= readStory.sentences.length) {
      setActiveSentenceIdx(null);
      setReadingAuto(false);
      readingAutoRef.current = false;
      return;
    }
    setActiveSentenceIdx(idx);
    speakText(readStory.sentences[idx], slow ? 0.78 : 0.95, () => {
      if (autoContinue && readingAutoRef.current) {
        readSentenceAt(idx + 1, true, slow);
      } else {
        setReadingAuto(false);
      }
    });
  };

  const handleReadFullStory = (slow = false) => {
    playTap();
    if (readingAuto) {
      readingAutoRef.current = false;
      setReadingAuto(false);
      setActiveSentenceIdx(null);
      stopSpeaking();
      return;
    }
    readingAutoRef.current = true;
    setReadingAuto(true);
    readSentenceAt(0, true, slow);
  };

  const handleAnswerReading = (optId: string) => {
    if (readSolved) return;
    if (optId === readStory.correctId) {
      setReadSolved(true);
      onCompleteSkill('reading', readStory.id);
      playSuccess();
      confetti({ particleCount: 55, spread: 62, origin: { y: 0.65 } });
      speakText('Wonderful reading comprehension!', 0.96);
      onEarnStars(2, 'Reading Skill Star!');
    } else {
      playGentleNudge();
      if (!readWrong.includes(optId)) setReadWrong((p) => [...p, optId]);
      speakText('Almost! Tap any sentence in the story to read it again.', 0.92);
    }
  };

  const nextReading = () => {
    playPop();
    stopSpeaking();
    readingAutoRef.current = false;
    setReadingAuto(false);
    setActiveSentenceIdx(null);
    setReadIdx((i) => (i + 1) % readingList.length);
    setReadSolved(false);
    setReadWrong([]);
  };

  // --- SPEAKING HANDLERS ---
  const handleStartMic = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicError('Voice microphone is not supported in this browser. Use "Hear & Repeat" below!');
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    stopSpeaking();
    playPop();
    setMicError(null);
    setSpokenText('');
    setMatchScore(null);

    try {
      const rec = new Ctor();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        setSpokenText(transcript);
        const score = calculateSpeechMatch(speakPrompt.targetText, transcript);
        setMatchScore(score);
        setIsRecording(false);

        if (score >= 60) {
          setSpeakSolved(true);
          onCompleteSkill('speaking', speakPrompt.id);
          playFanfare();
          confetti({ particleCount: 65, spread: 68, origin: { y: 0.62 } });
          speakText('Mashallah! Clear, confident English speaking!', 0.96);
          onEarnStars(2, 'Speaking Skill Star!');
        } else {
          playGentleNudge();
          speakText('Nice try! Tap Hear Slowly, then say it one more time!', 0.92);
        }
      };

      rec.onerror = (ev) => {
        setIsRecording(false);
        if (ev?.error === 'not-allowed') {
          setMicError('Microphone permission was blocked. You can allow mic access or tap "I Said It!" below.');
        } else {
          setMicError('Could not hear clearly. Try tapping the mic again or use "I Said It!" below.');
        }
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
      setIsRecording(true);
      rec.start();
    } catch {
      setIsRecording(false);
      setMicError('Microphone could not start. Tap "Hear Model" and practice aloud!');
    }
  };

  const handleManualSpeakComplete = () => {
    if (speakSolved) return;
    setSpeakSolved(true);
    setMatchScore(100);
    onCompleteSkill('speaking', speakPrompt.id);
    playSuccess();
    confetti({ particleCount: 55, spread: 62, origin: { y: 0.65 } });
    speakText('Awesome speaking practice! Keep using your voice!', 0.96);
    onEarnStars(2, 'Speaking Practice Star!');
  };

  const nextSpeaking = () => {
    playPop();
    stopSpeaking();
    recognitionRef.current?.stop();
    setIsRecording(false);
    setSpeakIdx((i) => (i + 1) % speakingList.length);
    setSpokenText('');
    setMatchScore(null);
    setMicError(null);
    setSpeakSolved(false);
  };

  // --- SPELLING HANDLERS ---
  const handlePlaceTile = (tile: { id: string; char: string }) => {
    if (spellSolved) return;
    playPop();
    const nextPlaced = [...placedTiles, tile];
    setBankTiles((prev) => prev.filter((t) => t.id !== tile.id));
    setPlacedTiles(nextPlaced);

    const built = nextPlaced.map((t) => t.char).join('');
    if (built.length === spellItem.word.length) {
      if (built === spellItem.word) {
        setSpellSolved(true);
        onCompleteSkill('writing', spellItem.id);
        playFanfare();
        confetti({ particleCount: 65, spread: 70, origin: { y: 0.62 } });
        speakText(`Awesome! You wrote ${spellItem.word.toLowerCase()}!`, 0.95);
        onEarnStars(2, `Wrote "${spellItem.word}"!`);
      } else {
        playGentleNudge();
        speakText('Almost! Tap any letter to adjust the spelling.', 0.92);
      }
    }
  };

  const handleCheckWriting = () => {
    const wordCount = draftText.trim().split(/\s+/).filter(Boolean).length;
    const lower = draftText.toLowerCase();
    const usedCount = writePrompt.targetWords.filter((w) => lower.includes(w.toLowerCase())).length;

    if (wordCount < writePrompt.minWords) {
      playGentleNudge();
      setWriteFeedback(`Write at least ${writePrompt.minWords} words (${wordCount}/${writePrompt.minWords}).`);
      return;
    }
    if (usedCount === 0) {
      playGentleNudge();
      setWriteFeedback(`Try using at least one key word: ${writePrompt.targetWords.join(', ')}.`);
      return;
    }

    setWriteSubmitted(true);
    setWriteFeedback('Great English writing! Clear and well-structured.');
    onCompleteSkill('writing', writePrompt.id);
    playFanfare();
    confetti({ particleCount: 65, spread: 70, origin: { y: 0.62 } });
    speakText('Mashallah! Great English writing!', 0.96);
    onEarnStars(2, 'Completed Writing Practice!');
  };

  const nextWritingPrompt = () => {
    playPop();
    setWriteIdx((i) => (i + 1) % writingList.length);
    setDraftText('');
    setShowSample(false);
    setWriteSubmitted(false);
    setWriteFeedback('');
  };

  const handleRemoveTile = (tile: { id: string; char: string }) => {
    if (spellSolved) return;
    playTap();
    setPlacedTiles((prev) => prev.filter((t) => t.id !== tile.id));
    setBankTiles((prev) => [...prev, tile]);
  };

  const handleSpellHint = () => {
    if (spellSolved) return;
    const nextCharNeeded = spellItem.word[placedTiles.length];
    if (!nextCharNeeded) return;
    const match = bankTiles.find((t) => t.char === nextCharNeeded);
    if (match) {
      handlePlaceTile(match);
    }
  };

  const nextSpelling = () => {
    playPop();
    setSpellIdx((i) => (i + 1) % spellingList.length);
  };

  const SKILL_TABS: {
    id: SkillMode;
    label: string;
    sub: string;
    icon: React.FC<{ className?: string }>;
    activeGrad: string;
  }[] = [
    {
      id: 'listening',
      label: 'Listening',
      sub: 'Hear & answer',
      icon: Headphones,
      activeGrad: 'bg-gradient-to-r from-[#0F766E] to-[#14B8A6] border-[#0F766E] text-white shadow-md',
    },
    {
      id: 'reading',
      label: 'Reading',
      sub: 'Tap & read aloud',
      icon: BookOpen,
      activeGrad: 'bg-gradient-to-r from-[#162D59] to-[#234685] border-[#162D59] text-white shadow-md',
    },
    {
      id: 'speaking',
      label: 'Speaking',
      sub: 'Mic voice coach',
      icon: Mic,
      activeGrad: 'bg-gradient-to-r from-[#DC4C46] to-[#EF4444] border-[#DC4C46] text-white shadow-md',
    },
    {
      id: 'writing',
      label: 'Writing',
      sub: 'Words & sentences',
      icon: PenTool,
      activeGrad: 'bg-gradient-to-r from-[#D97706] to-[#F59E0B] border-[#D97706] text-white shadow-md',
    },
  ];

  return (
    <div className="space-y-5">
      {/* 4 Core English Skills Switcher */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
        {SKILL_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = mode === tab.id;
          const isDone = completedSkills.includes(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playTap();
                stopSpeaking();
                handleSwitchMode(tab.id);
              }}
              className={`spring-btn rounded-2xl p-3 sm:p-4 border text-left flex items-center gap-3 cursor-pointer ${
                isActive
                  ? tab.activeGrad
                  : darkMode
                  ? 'bg-[#152036] border-slate-700 text-slate-200 hover:border-slate-500'
                  : 'bg-white border-[#DCE4F0] text-[#0F172A] shadow-classic hover:border-[#162D59]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : darkMode
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-[#EFF6FF] text-[#162D59]'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-extrabold text-sm sm:text-base flex items-center gap-1.5 leading-tight">
                  <span className="truncate">{tab.label}</span>
                  {isDone && (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#FDE68A]' : 'text-[#0F766E]'}`}
                    />
                  )}
                </div>
                <div
                  className={`text-[11px] truncate mt-0.5 ${
                    isActive ? 'text-white/90' : darkMode ? 'text-slate-400' : 'text-[#64748B]'
                  }`}
                >
                  {tab.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ================== 1. LISTENING STUDIO ================== */}
      <AnimatePresence mode="wait">
        {mode === 'listening' && (
          <motion.div
            key={`listen-${listenEx.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          >
            {/* Left Audio Deck */}
            <div
              className={`lg:col-span-5 rounded-2xl p-5 sm:p-6 border text-center ${
                darkMode
                  ? 'bg-[#152036] border-slate-700 text-white'
                  : 'bg-gradient-to-b from-[#F0FDFA] to-white border-[#99F6E4] shadow-classic'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full bg-[#0F766E] text-white text-xs font-bold">
                  🎧 Listening {listenIdx + 1} / {listeningList.length}
                </span>
                <button
                  type="button"
                  onClick={() => setShowTranscript((v) => !v)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                    darkMode
                      ? 'bg-slate-800 text-slate-200'
                      : 'bg-white border border-[#DCE4F0] text-[#162D59]'
                  }`}
                >
                  {showTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showTranscript ? 'Hide Text' : 'Show Text'}
                </button>
              </div>

              <SalemMascot
                outfit={outfit}
                mood={listenSolved ? 'cheering' : 'happy'}
                size={90}
                floating={false}
                className="mx-auto"
              />

              <h3 className={`font-serif-classic font-bold text-lg mt-2 ${darkMode ? 'text-white' : 'text-[#162D59]'}`}>
                Listen &amp; Answer
              </h3>

              {/* Animated Listening Bars */}
              <div className="flex items-center justify-center gap-1.5 h-8 my-4">
                {[12, 24, 18, 28, 16, 22, 12].map((h, i) => (
                  <motion.span
                    key={i}
                    animate={isAudioSpeaking ? { height: [8, h, 8] } : { height: 8 }}
                    transition={{ duration: 0.55, repeat: Infinity, delay: i * 0.08 }}
                    className="w-2 rounded-full bg-[#0F766E]"
                    style={{ height: 8 }}
                  />
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                <button
                  type="button"
                  onClick={() => handlePlayListening(false)}
                  className="spring-btn flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#14B8A6] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" /> Play Audio
                </button>
                <button
                  type="button"
                  onClick={() => handlePlayListening(true)}
                  className="spring-btn px-4 py-3 rounded-xl bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Turtle className="w-4 h-4" /> Slow
                </button>
              </div>

              {showTranscript && (
                <div
                  className={`mt-4 p-3.5 rounded-xl border text-left text-xs sm:text-sm leading-relaxed ${
                    darkMode
                      ? 'bg-[#0B1324] border-slate-700 text-slate-200'
                      : 'bg-white border-[#DCE4F0] text-[#334155]'
                  }`}
                >
                  <span className="font-bold text-[#0F766E] block text-[11px] uppercase mb-1">
                    Audio Script
                  </span>
                  &ldquo;{listenEx.audioScript}&rdquo;
                </div>
              )}
            </div>

            {/* Right Question Panel */}
            <div
              className={`lg:col-span-7 rounded-2xl p-5 sm:p-6 border ${
                darkMode
                  ? 'bg-[#152036] border-slate-700 text-white'
                  : 'bg-white border-[#DCE4F0] shadow-classic'
              }`}
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-[#CCFBF1] flex items-center justify-center text-2xl shrink-0">
                  {listenEx.emoji}
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                    Listening Check
                  </div>
                  <h4 className={`font-serif-classic font-bold text-lg sm:text-xl mt-0.5 ${darkMode ? 'text-white' : 'text-[#162D59]'}`}>
                    {listenEx.question}
                  </h4>
                </div>
              </div>

              <div className="space-y-2.5">
                {listenEx.options.map((opt, idx) => {
                  const isWin = listenSolved && opt.id === listenEx.correctId;
                  const isWrong = listenWrong.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={listenSolved}
                      onClick={() => handleAnswerListening(opt.id)}
                      className={`spring-btn w-full px-4 py-3.5 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer ${
                        isWin
                          ? 'bg-[#0F766E] border-[#0F766E] text-white'
                          : isWrong
                          ? 'opacity-60 bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8]'
                          : darkMode
                          ? 'bg-[#0B1324] border-slate-700 text-white hover:border-[#14B8A6]'
                          : 'bg-[#F8FAFC] border-[#DCE4F0] text-[#0F172A] hover:border-[#0F766E] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${
                            isWin ? 'bg-white/20 text-white' : 'bg-[#EFF6FF] text-[#162D59]'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="text-xl">{opt.emoji}</span>
                        <span className="font-bold text-sm sm:text-base">{opt.label}</span>
                      </div>
                      {isWin && <CheckCircle2 className="w-5 h-5 text-white shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {listenWrong.length > 0 && !listenSolved && (
                <div className="mt-4 p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-xs sm:text-sm font-semibold flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 shrink-0" />
                  <span>Tip: {listenEx.tip}</span>
                </div>
              )}

              {listenSolved && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#CCFBF1]/70 border border-[#14B8A6]/40">
                  <span className="font-bold text-sm text-[#0F766E]">
                    🎉 Excellent listening! +2 Golden Stars
                  </span>
                  <button
                    type="button"
                    onClick={nextListening}
                    className="spring-btn px-5 py-2 rounded-xl bg-[#162D59] text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Next Audio <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ================== 2. READING STUDIO ================== */}
        {mode === 'reading' && (
          <motion.div
            key={`read-${readStory.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          >
            {/* Left Story Reader */}
            <div
              className={`lg:col-span-7 rounded-2xl overflow-hidden border ${
                darkMode
                  ? 'bg-[#152036] border-slate-700 text-white'
                  : 'bg-white border-[#DCE4F0] shadow-classic'
              }`}
            >
              {/* Realistic Illustrated Storybook Banner */}
              <div className="relative h-36 sm:h-44 overflow-hidden">
                <img
                  src={
                    readStory.id === 'rl1'
                      ? '/images/scene-oasis.jpg'
                      : readStory.id === 'rl2' || readStory.id === 'rs1'
                      ? '/images/scene-harbour.jpg'
                      : '/images/scene-fort.jpg'
                  }
                  alt={readStory.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-[#0F172A]/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-black/40 backdrop-blur-md text-white text-[11px] font-bold mb-1">
                      {readStory.levelBadge}
                    </span>
                    <h3 className="font-serif-classic font-bold text-lg sm:text-2xl flex items-center gap-2 drop-shadow-sm">
                      <span>{readStory.emoji}</span>
                      <span>{readStory.title}</span>
                    </h3>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="text-xs font-bold text-[#0F766E]">
                  Tap any word or speaker to hear
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleReadFullStory(false)}
                    className={`spring-btn px-4 py-2 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer ${
                      readingAuto
                        ? 'bg-[#DC4C46] text-white'
                        : 'bg-[#162D59] text-white hover:bg-[#102447]'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{readingAuto ? 'Stop Reading' : 'Read Aloud'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReadFullStory(true)}
                    className="spring-btn px-3 py-2 rounded-xl bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Turtle className="w-4 h-4" /> Slow
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {readStory.sentences.map((sentence, sIdx) => {
                  const isHighlighted = activeSentenceIdx === sIdx;
                  return (
                    <div
                      key={sIdx}
                      className={`p-3.5 rounded-xl border transition-all ${
                        isHighlighted
                          ? 'bg-[#FFFBEB] border-[#F59E0B] ring-2 ring-[#F59E0B]/30 text-[#0F172A]'
                          : darkMode
                          ? 'bg-[#0B1324] border-slate-700 text-slate-100'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#1E293B]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-base sm:text-lg leading-relaxed font-medium flex flex-wrap gap-x-1.5 gap-y-1">
                          {sentence.split(' ').map((word, wIdx) => (
                            <span
                              key={wIdx}
                              onClick={() => {
                                playTap();
                                speakText(word.replace(/[^a-zA-Z']/g, '') || word, 0.85);
                              }}
                              className="cursor-pointer hover:text-[#0F766E] hover:underline decoration-[#0F766E] decoration-2 underline-offset-4 transition-colors"
                            >
                              {word}
                            </span>
                          ))}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            playTap();
                            readingAutoRef.current = false;
                            setReadingAuto(false);
                            readSentenceAt(sIdx, false, tier === 'little');
                          }}
                          aria-label={`Read sentence ${sIdx + 1}`}
                          className="shrink-0 w-9 h-9 rounded-lg bg-[#CCFBF1] text-[#0F766E] hover:bg-[#0F766E] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              </div>
            </div>

            {/* Right Key Words + Quick Reading Check */}
            <div className="lg:col-span-5 space-y-4">
              {/* Key Words Box */}
              <div
                className={`rounded-2xl p-5 border ${
                  darkMode
                    ? 'bg-[#152036] border-slate-700 text-white'
                    : 'bg-white border-[#DCE4F0] shadow-classic'
                }`}
              >
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E] mb-3">
                  Story Vocabulary
                </div>
                <div className="space-y-2">
                  {readStory.keyWords.map((kw) => (
                    <button
                      key={kw.word}
                      type="button"
                      onClick={() => {
                        playPop();
                        speakText(`${kw.word}. ${kw.meaning}`, 0.88);
                      }}
                      className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        darkMode
                          ? 'bg-[#0B1324] border-slate-700 hover:border-[#14B8A6]'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#162D59]'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-sm capitalize flex items-center gap-2">
                          <span>{kw.word}</span>
                          {showArabic && (
                            <span className="text-xs font-bold text-[#0F766E]">{kw.arabicHint}</span>
                          )}
                        </div>
                        <div className={`text-xs ${darkMode ? 'text-slate-400' : 'text-[#64748B]'}`}>
                          {kw.meaning}
                        </div>
                      </div>
                      <Volume2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comprehension Check */}
              <div
                className={`rounded-2xl p-5 border ${
                  darkMode
                    ? 'bg-[#152036] border-slate-700 text-white'
                    : 'bg-white border-[#DCE4F0] shadow-classic'
                }`}
              >
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#D97706] mb-1">
                  Quick Reading Check
                </div>
                <h4 className="font-bold text-sm sm:text-base mb-3">{readStory.question}</h4>
                <div className="space-y-2">
                  {readStory.options.map((opt) => {
                    const isWin = readSolved && opt.id === readStory.correctId;
                    const isWrong = readWrong.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={readSolved}
                        onClick={() => handleAnswerReading(opt.id)}
                        className={`spring-btn w-full px-3.5 py-2.5 rounded-xl border text-left text-sm font-bold flex items-center justify-between gap-2 cursor-pointer ${
                          isWin
                            ? 'bg-[#0F766E] border-[#0F766E] text-white'
                            : isWrong
                            ? 'opacity-55 bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8]'
                            : darkMode
                            ? 'bg-[#0B1324] border-slate-700 text-white hover:border-[#0D9488]'
                            : 'bg-[#F8FAFC] border-[#DCE4F0] text-[#0F172A] hover:border-[#162D59]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {isWin && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {readSolved && readingList.length > 1 && (
                  <button
                    type="button"
                    onClick={nextReading}
                    className="spring-btn mt-3 w-full py-2.5 rounded-xl bg-[#162D59] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Next Story <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ================== 3. SPEAKING MIC STUDIO ================== */}
        {mode === 'speaking' && (
          <motion.div
            key={`speak-${speakPrompt.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="max-w-3xl mx-auto"
          >
            <div
              className={`rounded-2xl p-5 sm:p-8 border text-center ${
                darkMode
                  ? 'bg-[#152036] border-slate-700 text-white'
                  : 'bg-white border-[#DCE4F0] shadow-classic'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full bg-[#FEE2E2] text-[#B91C1C] text-xs font-bold">
                  🎤 Speaking Coach {speakIdx + 1} / {speakingList.length}
                </span>
                <span className="text-xs font-bold text-[#0F766E]">
                  {hasSpeechRec ? 'Live Voice Check Ready' : 'Listen & Repeat Mode'}
                </span>
              </div>

              <div className="text-5xl mb-3">{speakPrompt.emoji}</div>

              <div className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-1">
                Read &amp; Say This Out Loud
              </div>
              <h3 className={`font-serif-classic font-bold text-2xl sm:text-3xl leading-snug ${darkMode ? 'text-white' : 'text-[#162D59]'}`}>
                &ldquo;{speakPrompt.targetText}&rdquo;
              </h3>

              <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
                <span className="px-3 py-1 rounded-lg bg-[#EFF6FF] text-[#162D59] font-semibold">
                  🗣️ {speakPrompt.phoneticGuide}
                </span>
                {showArabic && (
                  <span className="px-3 py-1 rounded-lg bg-[#CCFBF1] text-[#0F766E] font-bold">
                    {speakPrompt.arabicHint}
                  </span>
                )}
              </div>

              <p className={`text-xs sm:text-sm mt-3 ${darkMode ? 'text-slate-300' : 'text-[#475569]'}`}>
                💡 {speakPrompt.tip}
              </p>

              {/* Model Voice Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    speakText(speakPrompt.targetText, 0.94);
                  }}
                  className="spring-btn px-4 py-2.5 rounded-xl bg-[#162D59] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" /> Hear Model Voice
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    speakText(speakPrompt.targetText, 0.74);
                  }}
                  className="spring-btn px-4 py-2.5 rounded-xl bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40 font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Turtle className="w-4 h-4" /> Hear Slowly (0.75x)
                </button>
              </div>

              {/* Big Interactive Microphone Button */}
              <div className="my-6 flex flex-col items-center">
                <motion.button
                  type="button"
                  animate={isRecording ? { scale: [1, 1.08, 1] } : {}}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  onClick={handleStartMic}
                  className={`w-24 h-24 rounded-full flex items-center justify-center text-white shadow-xl cursor-pointer transition-colors border-4 ${
                    isRecording
                      ? 'bg-[#DC4C46] border-[#FCA5A5] ring-8 ring-[#DC4C46]/25'
                      : 'bg-gradient-to-br from-[#DC4C46] to-[#B91C1C] border-white hover:scale-105'
                  }`}
                  aria-label={isRecording ? 'Stop listening' : 'Tap microphone and speak'}
                >
                  {isRecording ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
                </motion.button>
                <div className="mt-2.5 font-bold text-sm text-[#DC4C46]">
                  {isRecording
                    ? 'Listening now... Speak clearly!'
                    : 'Tap Microphone & Speak English'}
                </div>
              </div>

              {/* Live Voice Feedback Box */}
              {spokenText && (
                <div
                  className={`p-4 rounded-xl border text-sm mb-4 ${
                    matchScore !== null && matchScore >= 60
                      ? 'bg-[#CCFBF1]/70 border-[#14B8A6] text-[#0F766E]'
                      : 'bg-[#FFFBEB] border-[#F59E0B] text-[#92400E]'
                  }`}
                >
                  <div className="font-bold">
                    You said: &ldquo;{spokenText}&rdquo;
                  </div>
                  {matchScore !== null && (
                    <div className="font-extrabold text-base mt-1">
                      Clarity Match: {matchScore}% {matchScore >= 60 ? '🌟 Awesome!' : '— Try one more time!'}
                    </div>
                  )}
                </div>
              )}

              {micError && (
                <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-xs sm:text-sm font-semibold mb-4">
                  {micError}
                </div>
              )}

              {/* Friendly Fallback + Next Button */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                {!speakSolved ? (
                  <button
                    type="button"
                    onClick={handleManualSpeakComplete}
                    className="spring-btn px-5 py-2.5 rounded-xl bg-[#0F766E] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> I Practiced Aloud! (+2 ⭐)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={nextSpeaking}
                    className="spring-btn px-6 py-3 rounded-xl bg-[#162D59] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer"
                  >
                    Next Speaking Phrase <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ================== 4. WRITING STUDIO (WORDS + SENTENCES) ================== */}
        {mode === 'writing' && (
          <motion.div
            key={`write-${writeSubMode}-${spellItem.id}-${writePrompt.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="max-w-3xl mx-auto space-y-4"
          >
            {/* Simple Mode Switcher: Word Tiles vs Sentence Writing */}
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setWriteSubMode('words');
                }}
                className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-colors ${
                  writeSubMode === 'words'
                    ? 'bg-[#D97706] text-white shadow-sm'
                    : darkMode
                    ? 'bg-[#152036] text-slate-300 border border-slate-700'
                    : 'bg-white text-[#475569] border border-[#DCE4F0]'
                }`}
              >
                🔤 Word Writing
              </button>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setWriteSubMode('sentence');
                }}
                className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-colors ${
                  writeSubMode === 'sentence'
                    ? 'bg-[#162D59] text-white shadow-sm'
                    : darkMode
                    ? 'bg-[#152036] text-slate-300 border border-slate-700'
                    : 'bg-white text-[#475569] border border-[#DCE4F0]'
                }`}
              >
                📝 Sentence Writing
              </button>
            </div>

            {writeSubMode === 'words' ? (
              <div
                className={`rounded-2xl p-5 sm:p-8 border text-center ${
                  darkMode
                    ? 'bg-[#152036] border-slate-700 text-white'
                    : 'bg-white border-[#DCE4F0] shadow-classic'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold">
                    ✍️ Word {spellIdx + 1} / {spellingList.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSpellHint}
                      className="spring-btn px-3 py-1.5 rounded-xl bg-[#FEF3C7] text-[#92400E] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" /> Hint
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        setBankTiles(shuffleLetters(spellItem.word));
                        setPlacedTiles([]);
                        setSpellSolved(false);
                      }}
                      aria-label="Reset letters"
                      className="spring-btn w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#162D59] flex items-center justify-center cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-5xl mb-2">{spellItem.emoji}</div>
                <p className={`font-bold text-base sm:text-lg ${darkMode ? 'text-white' : 'text-[#162D59]'}`}>
                  {spellItem.clue}
                </p>
                <div className="mt-1.5 flex items-center justify-center gap-2">
                  {showArabic && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#CCFBF1] text-[#0F766E] text-xs font-bold">
                      {spellItem.arabicHint}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      speakText(spellItem.word.toLowerCase(), 0.8);
                    }}
                    className="px-3 py-1 rounded-lg bg-[#EFF6FF] text-[#162D59] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Hear Word
                  </button>
                </div>

                {/* Target Letter Slots */}
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 my-6">
                  {Array.from({ length: spellItem.word.length }).map((_, slotIdx) => {
                    const placed = placedTiles[slotIdx];
                    return placed ? (
                      <button
                        key={placed.id}
                        type="button"
                        onClick={() => handleRemoveTile(placed)}
                        className={`spring-btn w-12 h-13 sm:w-14 sm:h-15 rounded-xl font-extrabold text-xl sm:text-2xl flex items-center justify-center border-2 cursor-pointer ${
                          spellSolved
                            ? 'bg-[#0F766E] border-[#0F766E] text-white'
                            : 'bg-[#162D59] border-[#162D59] text-white shadow-sm'
                        }`}
                      >
                        {placed.char}
                      </button>
                    ) : (
                      <div
                        key={slotIdx}
                        className={`w-12 h-13 sm:w-14 sm:h-15 rounded-xl border-2 border-dashed flex items-center justify-center text-sm font-bold ${
                          darkMode
                            ? 'border-slate-600 bg-[#0B1324] text-slate-600'
                            : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#CBD5E1]'
                        }`}
                      >
                        _
                      </div>
                    );
                  })}
                </div>

                {/* Letter Bank Tiles */}
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 min-h-[60px]">
                  {bankTiles.map((tile) => (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => handlePlaceTile(tile)}
                      className="spring-btn w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#92400E] border-2 border-[#F59E0B]/60 font-extrabold text-xl sm:text-2xl flex items-center justify-center shadow-sm cursor-pointer"
                    >
                      {tile.char}
                    </button>
                  ))}
                </div>

                {spellSolved && (
                  <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#CCFBF1] text-[#0F766E] font-bold text-sm">
                      <Sparkles className="w-4 h-4" /> {spellItem.word}! (+2 ⭐)
                    </span>
                    <button
                      type="button"
                      onClick={nextSpelling}
                      className="spring-btn px-6 py-2.5 rounded-xl bg-[#162D59] text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      Next Word <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`rounded-2xl p-5 sm:p-6 border ${
                  darkMode
                    ? 'bg-[#152036] border-slate-700 text-white'
                    : 'bg-white border-[#DCE4F0] shadow-classic'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl">{writePrompt.emoji}</span>
                    <div>
                      <h3 className={`font-serif-classic font-bold text-lg ${darkMode ? 'text-white' : 'text-[#162D59]'}`}>
                        {writePrompt.title}
                      </h3>
                      <p className={`text-xs sm:text-sm ${darkMode ? 'text-slate-300' : 'text-[#475569]'}`}>
                        {writePrompt.instruction}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      speakText(writePrompt.instruction, 0.92);
                    }}
                    aria-label="Hear writing task"
                    className="spring-btn w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                {showArabic && (
                  <div className="mb-3 text-xs font-bold text-[#0F766E]">
                    {writePrompt.arabicHint}
                  </div>
                )}

                {/* Key Words Checklist (lights up green as student types!) */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-xs font-bold text-[#64748B]">Key words:</span>
                  {writePrompt.targetWords.map((word) => {
                    const used = draftText.toLowerCase().includes(word.toLowerCase());
                    return (
                      <span
                        key={word}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          used
                            ? 'bg-[#CCFBF1] border-[#14B8A6] text-[#0F766E]'
                            : darkMode
                            ? 'bg-[#0B1324] border-slate-700 text-slate-300'
                            : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                        }`}
                      >
                        {used ? '✓ ' : ''}
                        {word}
                      </span>
                    );
                  })}
                </div>

                <textarea
                  value={draftText}
                  onChange={(e) => {
                    setDraftText(e.target.value);
                    if (writeFeedback) setWriteFeedback('');
                  }}
                  rows={4}
                  placeholder="Write your English sentence here..."
                  className={`w-full rounded-xl p-3.5 border text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-[#0F766E] ${
                    darkMode
                      ? 'bg-[#0B1324] border-slate-700 text-white placeholder-slate-500'
                      : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] placeholder-slate-400'
                  }`}
                />

                <div className="mt-2 flex items-center justify-between text-xs font-bold text-[#64748B]">
                  <span>
                    Words: {draftText.trim().split(/\s+/).filter(Boolean).length} / {writePrompt.minWords}+
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSample((s) => !s)}
                    className="text-[#0F766E] hover:underline cursor-pointer"
                  >
                    {showSample ? 'Hide Sample' : 'Show Sample'}
                  </button>
                </div>

                {showSample && (
                  <div
                    className={`mt-3 p-3 rounded-xl border text-xs sm:text-sm ${
                      darkMode
                        ? 'bg-[#0B1324] border-slate-700 text-slate-200'
                        : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#162D59]'
                    }`}
                  >
                    <span className="font-bold">Sample: </span>
                    {writePrompt.sampleAnswer}
                  </div>
                )}

                {writeFeedback && (
                  <div
                    className={`mt-3 p-3 rounded-xl text-xs sm:text-sm font-bold ${
                      writeSubmitted
                        ? 'bg-[#CCFBF1] text-[#0F766E]'
                        : 'bg-[#FFFBEB] text-[#92400E]'
                    }`}
                  >
                    {writeFeedback}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  {!writeSubmitted ? (
                    <button
                      type="button"
                      onClick={handleCheckWriting}
                      className="spring-btn px-6 py-2.5 rounded-xl bg-[#162D59] hover:bg-[#102447] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Check Writing (+2 ⭐)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={nextWritingPrompt}
                      className="spring-btn px-6 py-2.5 rounded-xl bg-[#0F766E] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                      Next Topic <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
