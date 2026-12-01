import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Flame,
  Printer,
  RotateCcw,
  Star,
  Target,
  TrendingUp,
} from 'lucide-react';
import { ExactGrade, GameId, GradeTier, SkillMode, TabId } from '../types';
import { GRADE_TIERS, VIDEO_LESSONS } from '../data/curriculum';
import {
  LISTENING_EXERCISES,
  READING_STORIES,
  SPEAKING_PROMPTS,
  SPELLING_WORDS,
  WRITING_PROMPTS,
} from '../data/skillsData';
import { playTap } from '../utils/sound';

export interface StudentProgressSummary {
  overallPct: number;
  remainingPct: number;
  coursesPct: number;
  listeningPct: number;
  readingPct: number;
  speakingPct: number;
  writingPct: number;
  quizPct: number;
  gamesPct: number;
  completedLessonsCount: number;
  totalLessonsCount: number;
  completedItemsCount: number;
  totalItemsCount: number;
  levelLabel: string;
  nextAction: { label: string; tab: TabId };
}

export function computeTierProgress(
  tier: GradeTier,
  data: {
    completedLessons: string[];
    completedSkillIds: string[];
    completedSkills: SkillMode[];
    completedGames: GameId[];
    bestQuizPct: Partial<Record<GradeTier, number>>;
  }
): StudentProgressSummary {
  const tierLessons = VIDEO_LESSONS.filter((l) => l.tier === tier);
  const doneLessons = tierLessons.filter((l) => data.completedLessons.includes(l.id)).length;
  const coursesPct = tierLessons.length
    ? Math.round((doneLessons / tierLessons.length) * 100)
    : 0;

  const listenItems = LISTENING_EXERCISES[tier];
  const listenDone = listenItems.filter((x) => data.completedSkillIds.includes(x.id)).length;
  const listeningPct =
    listenDone > 0
      ? Math.round((listenDone / listenItems.length) * 100)
      : data.completedSkills.includes('listening')
      ? 100
      : 0;

  const readItems = READING_STORIES[tier];
  const readDone = readItems.filter((x) => data.completedSkillIds.includes(x.id)).length;
  const readingPct =
    readDone > 0
      ? Math.round((readDone / readItems.length) * 100)
      : data.completedSkills.includes('reading')
      ? 100
      : 0;

  const speakItems = SPEAKING_PROMPTS[tier];
  const speakDone = speakItems.filter((x) => data.completedSkillIds.includes(x.id)).length;
  const speakingPct =
    speakDone > 0
      ? Math.round((speakDone / speakItems.length) * 100)
      : data.completedSkills.includes('speaking')
      ? 100
      : 0;

  const writeIds = [
    ...SPELLING_WORDS[tier].map((w) => w.id),
    ...WRITING_PROMPTS[tier].map((w) => w.id),
  ];
  const writeDone = writeIds.filter((id) => data.completedSkillIds.includes(id)).length;
  const writingPct =
    writeDone > 0
      ? Math.min(100, Math.round((writeDone / Math.max(2, Math.ceil(writeIds.length / 2))) * 100))
      : data.completedSkills.includes('writing')
      ? 100
      : 0;

  const quizPct = data.bestQuizPct[tier] ?? 0;
  const gamesPct = Math.round((Math.min(3, data.completedGames.length) / 3) * 100);

  const overallPct = Math.round(
    (coursesPct + listeningPct + readingPct + speakingPct + writingPct + quizPct + gamesPct) / 7
  );
  const remainingPct = Math.max(0, 100 - overallPct);

  const totalItemsCount =
    tierLessons.length +
    listenItems.length +
    readItems.length +
    speakItems.length +
    Math.max(2, Math.ceil(writeIds.length / 2)) +
    3 +
    1;
  const completedItemsCount =
    doneLessons +
    listenDone +
    readDone +
    speakDone +
    Math.min(writeDone, Math.max(2, Math.ceil(writeIds.length / 2))) +
    Math.min(3, data.completedGames.length) +
    (quizPct >= 60 ? 1 : 0);

  const levelLabel =
    overallPct >= 85
      ? 'Honor Scholar'
      : overallPct >= 60
      ? 'Proficient Learner'
      : overallPct >= 30
      ? 'Rising Explorer'
      : 'Getting Started';

  let nextAction: { label: string; tab: TabId } = {
    label: 'Watch Video Course',
    tab: 'watch',
  };
  if (coursesPct < 100) {
    nextAction = { label: `Continue Video Lecture (${coursesPct}%)`, tab: 'watch' };
  } else if (listeningPct < 100 || readingPct < 100 || speakingPct < 100 || writingPct < 100) {
    nextAction = { label: 'Practice 4 Skills (L·R·S·W)', tab: 'skills' };
  } else if (quizPct < 100) {
    nextAction = { label: 'Take Graded Quiz', tab: 'quiz' };
  } else if (gamesPct < 100) {
    nextAction = { label: 'Finish Play Zone Games', tab: 'play' };
  } else {
    nextAction = { label: 'Explore Oman Landmarks', tab: 'journey' };
  }

  return {
    overallPct,
    remainingPct,
    coursesPct,
    listeningPct,
    readingPct,
    speakingPct,
    writingPct,
    quizPct,
    gamesPct,
    completedLessonsCount: doneLessons,
    totalLessonsCount: tierLessons.length,
    completedItemsCount,
    totalItemsCount,
    levelLabel,
    nextAction,
  };
}

interface ReportDashboardProps {
  tier: GradeTier;
  exactGrade: ExactGrade | null;
  stars: number;
  streak: number;
  darkMode: boolean;
  summary: StudentProgressSummary;
  onJumpTab: (tab: TabId) => void;
  onResetProgress: () => void;
}

export const ReportDashboard: React.FC<ReportDashboardProps> = ({
  tier,
  exactGrade,
  stars,
  streak,
  darkMode,
  summary,
  onJumpTab,
  onResetProgress,
}) => {
  const tierMeta = GRADE_TIERS[tier];
  const cefrLevel =
    tier === 'little'
      ? 'CEFR Pre-A1 (Starters)'
      : tier === 'junior'
      ? 'CEFR A1–A2 (Movers & Flyers)'
      : 'CEFR A2+–B1 (Preliminary)';
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (summary.overallPct / 100) * circumference;

  const skillBars: {
    label: string;
    emoji: string;
    pct: number;
    color: string;
    bgSoft: string;
    tab: TabId;
  }[] = [
    {
      label: 'Video Courses',
      emoji: '🎬',
      pct: summary.coursesPct,
      color: '#162D59',
      bgSoft: 'bg-[#EFF6FF]',
      tab: 'watch',
    },
    {
      label: 'Listening',
      emoji: '🎧',
      pct: summary.listeningPct,
      color: '#0F766E',
      bgSoft: 'bg-[#F0FDFA]',
      tab: 'skills',
    },
    {
      label: 'Reading',
      emoji: '📖',
      pct: summary.readingPct,
      color: '#2563EB',
      bgSoft: 'bg-[#EFF6FF]',
      tab: 'skills',
    },
    {
      label: 'Speaking',
      emoji: '🎤',
      pct: summary.speakingPct,
      color: '#DC4C46',
      bgSoft: 'bg-[#FEF2F2]',
      tab: 'skills',
    },
    {
      label: 'Writing',
      emoji: '✍️',
      pct: summary.writingPct,
      color: '#D97706',
      bgSoft: 'bg-[#FFFBEB]',
      tab: 'skills',
    },
    {
      label: 'Quizzes',
      emoji: '📝',
      pct: summary.quizPct,
      color: '#7C3AED',
      bgSoft: 'bg-[#F5F3FF]',
      tab: 'quiz',
    },
    {
      label: 'Games',
      emoji: '🎮',
      pct: summary.gamesPct,
      color: '#0D9488',
      bgSoft: 'bg-[#F0FDFA]',
      tab: 'play',
    },
  ];

  return (
    <section
      className={`rounded-2xl border overflow-hidden ${
        darkMode
          ? 'bg-[#152036] border-slate-700 text-white shadow-xl'
          : 'bg-white border-[#DCE4F0] text-[#0F172A] shadow-classic'
      }`}
    >
      {/* Rich Top Report Header with Official IPS School Logo */}
      <div className="bg-academy-hero px-5 py-4 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-13 h-13 rounded-full bg-[#09090B] ring-2 ring-[#F59E0B] shadow-[0_0_16px_rgba(245,158,11,0.35)] overflow-hidden shrink-0 flex items-center justify-center">
            <img
              src="/images/school-logo.jpg"
              alt="International Pioneers School Crest"
              className="w-full h-full object-contain p-1"
            />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#5EEAD4]">
              International Pioneers School • {cefrLevel}
            </div>
            <h2 className="font-serif-classic font-bold text-lg sm:text-xl leading-snug">
              {exactGrade ? `${exactGrade} — ${tierMeta.title}` : tierMeta.title}
            </h2>
          </div>
        </div>

        <div className="no-print flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTap();
              window.print();
            }}
            className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
          <button
            type="button"
            onClick={() => {
              playTap();
              if (window.confirm('Reset learning progress back to 0%?')) {
                onResetProgress();
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#DC4C46] text-white/90 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Main Dashboard Grid: Circular Gauge + KPI Cards + Skill Breakdown */}
      <div className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Left: Big Circular Learning Percentage Ring */}
          <div
            className={`lg:col-span-4 rounded-2xl p-5 border flex flex-col items-center text-center ${
              darkMode
                ? 'bg-[#0B1324] border-slate-700'
                : 'bg-[#F8FAFC] border-[#E2E8F0]'
            }`}
          >
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 124 124">
                <circle
                  cx="62"
                  cy="62"
                  r={radius}
                  fill="none"
                  stroke={darkMode ? '#1E293B' : '#E2E8F0'}
                  strokeWidth="11"
                />
                <motion.circle
                  cx="62"
                  cy="62"
                  r={radius}
                  fill="none"
                  stroke="url(#reportRingGrad)"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                />
                <defs>
                  <linearGradient id="reportRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0F766E" />
                    <stop offset="55%" stopColor="#162D59" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`font-extrabold text-3xl leading-none ${darkMode ? 'text-white' : 'text-[#162D59]'}`}>
                  {summary.overallPct}%
                </span>
                <span className="text-[11px] font-bold text-[#0F766E] mt-1">
                  Learned
                </span>
              </div>
            </div>

            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold">
              <Award className="w-3.5 h-3.5" /> {summary.levelLabel}
            </div>
          </div>

          {/* Right: 4 Crisp KPI Stat Cards + Next Step CTA */}
          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div
                className={`rounded-xl p-3.5 border ${
                  darkMode ? 'bg-[#0B1324] border-slate-700' : 'bg-[#F0FDFA] border-[#99F6E4]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F766E]">
                  <TrendingUp className="w-3.5 h-3.5" /> Learned
                </div>
                <div className="font-extrabold text-2xl mt-1">{summary.overallPct}%</div>
              </div>

              <div
                className={`rounded-xl p-3.5 border ${
                  darkMode ? 'bg-[#0B1324] border-slate-700' : 'bg-[#EFF6FF] border-[#BFDBFE]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                  <Target className="w-3.5 h-3.5" /> Remaining
                </div>
                <div className="font-extrabold text-2xl mt-1">{summary.remainingPct}%</div>
              </div>

              <div
                className={`rounded-xl p-3.5 border ${
                  darkMode ? 'bg-[#0B1324] border-slate-700' : 'bg-[#FFFBEB] border-[#FDE68A]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#B45309]">
                  <Star className="w-3.5 h-3.5 fill-current" /> Stars
                </div>
                <div className="font-extrabold text-2xl mt-1">{stars}</div>
              </div>

              <div
                className={`rounded-xl p-3.5 border ${
                  darkMode ? 'bg-[#0B1324] border-slate-700' : 'bg-[#FEF2F2] border-[#FECACA]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#B91C1C]">
                  <Flame className="w-3.5 h-3.5 fill-current" /> Streak
                </div>
                <div className="font-extrabold text-2xl mt-1">{streak}d</div>
              </div>
            </div>

            {/* Next Recommended Learning Step */}
            <div
              className={`rounded-xl p-3.5 border flex flex-wrap items-center justify-between gap-3 ${
                darkMode
                  ? 'bg-[#0B1324] border-slate-700'
                  : 'bg-[#F8FAFC] border-[#DCE4F0]'
              }`}
            >
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  Tasks Finished: {summary.completedItemsCount} / {summary.totalItemsCount}
                </div>
                <div className="font-bold text-sm sm:text-base mt-0.5">
                  Next: {summary.nextAction.label}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onJumpTab(summary.nextAction.tab);
                }}
                className="spring-btn px-4 py-2 rounded-xl bg-[#162D59] hover:bg-[#102447] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Go Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Per-Skill & Module Percentage Bars */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className={`font-serif-classic font-bold text-sm sm:text-base ${darkMode ? 'text-white' : 'text-[#162D59]'}`}>
              Learning Percentage by Subject
            </h3>
            <span className="text-xs font-bold text-[#64748B]">
              Tap any row to practice
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {skillBars.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  playTap();
                  onJumpTab(item.tab);
                }}
                className={`rounded-xl p-3.5 border text-left transition-all cursor-pointer ${
                  darkMode
                    ? 'bg-[#0B1324] border-slate-700 hover:border-slate-500'
                    : 'bg-[#FAFBFD] border-[#E2E8F0] hover:border-[#162D59] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <span>{item.emoji}</span>
                    <span>{item.label}</span>
                  </div>
                  <span
                    className="font-extrabold text-sm"
                    style={{ color: item.pct > 0 ? item.color : '#64748B' }}
                  >
                    {item.pct}%
                  </span>
                </div>
                <div className={`h-2.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-[#E2E8F0]'}`}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.pct}%` }}
                    transition={{ duration: 0.5 }}
                    style={{ backgroundColor: item.color }}
                    className="h-full rounded-full"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
