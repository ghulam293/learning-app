import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Flame,
  Moon,
  PlayCircle,
  Star,
  Sun,
  Volume2,
} from 'lucide-react';
import { ExactGrade, GradeTier, OutfitId, SkillMode, TabId } from '../types';
import { EXACT_GRADES, GRADE_TIERS } from '../data/curriculum';
import { TopUtilities } from './TopUtilities';
import { playPop, playTap, speakText } from '../utils/sound';

interface GradeSelectorProps {
  stars: number;
  streak: number;
  overallPct?: number;
  outfit: OutfitId;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  lastExactGrade: ExactGrade | null;
  onSelectTier: (
    tier: GradeTier,
    exactGrade?: ExactGrade,
    initialTab?: TabId,
    initialSkill?: SkillMode
  ) => void;
}

const LEVEL_CARDS: {
  tier: GradeTier;
  defaultGrade: ExactGrade;
  grades: string;
  title: string;
  tagline: string;
  image: string;
  overlayBg: string;
  badgeClass: string;
  btnClass: string;
  accentLine: string;
  emoji: string;
  chips: string[];
  voiceText: string;
}[] = [
  {
    tier: 'little',
    defaultGrade: 'KG1',
    grades: 'KG1 – Grade 2 • Pre-A1',
    title: 'Little Explorers',
    tagline: 'Phonics & First Words',
    image: '/images/scene-oasis.jpg',
    overlayBg: 'from-[#132645]/85 via-[#132645]/35 to-transparent',
    badgeClass: 'bg-[#0E1D36]/75 backdrop-blur-md text-[#F3D58D] border border-[#C9972C]/50',
    btnClass: 'bg-[#A97618] hover:bg-[#8E6212] text-white',
    accentLine: 'bg-[#B8862B]',
    emoji: '🌴',
    chips: ['🔊 Slow Audio', '🫧 Phonics', '🎤 Speak'],
    voiceText: 'Little Explorers, KG1 to Grade 2! Fun sounds, words, and stories.',
  },
  {
    tier: 'junior',
    defaultGrade: 'Grade 4',
    grades: 'Grades 3 – 6 • A1–A2',
    title: 'Junior Adventurers',
    tagline: 'Stories & Grammar',
    image: '/images/scene-harbour.jpg',
    overlayBg: 'from-[#132645]/85 via-[#132645]/35 to-transparent',
    badgeClass: 'bg-[#0E1D36]/75 backdrop-blur-md text-[#A7F3D0] border border-[#1A5E56]/60',
    btnClass: 'bg-[#1A5E56] hover:bg-[#134842] text-white',
    accentLine: 'bg-[#1A5E56]',
    emoji: '⛵',
    chips: ['📖 Stories', '⛵ Sentences', '🎧 Listen'],
    voiceText: 'Junior Adventurers, Grades 3 to 6! Stories, grammar, and speaking.',
  },
  {
    tier: 'scholar',
    defaultGrade: 'Grade 8',
    grades: 'Grades 7 – 9 • A2+–B1',
    title: 'Young Scholars',
    tagline: 'Reading & Exam Prep',
    image: '/images/scene-fort.jpg',
    overlayBg: 'from-[#132645]/88 via-[#132645]/40 to-transparent',
    badgeClass: 'bg-[#0E1D36]/80 backdrop-blur-md text-[#F3D58D] border border-[#C9972C]/50',
    btnClass: 'bg-[#132645] hover:bg-[#0C1930] text-white',
    accentLine: 'bg-[#8F1D21]',
    emoji: '🏰',
    chips: ['📝 Exam Prep', '🎤 Fluency', '🌙 Dark Mode'],
    voiceText: 'Young Scholars, Grades 7 to 9! Reading, essays, and exam prep.',
  },
];

export const GradeSelector: React.FC<GradeSelectorProps> = ({
  stars,
  streak,
  overallPct = 0,
  darkMode = false,
  onToggleDarkMode,
  lastExactGrade,
  onSelectTier,
}) => {
  const handlePick = (
    tier: GradeTier,
    exactGrade?: ExactGrade,
    initialTab: TabId = 'watch',
    initialSkill?: SkillMode
  ) => {
    playPop();
    const spoken = exactGrade
      ? `Welcome ${exactGrade}! ${GRADE_TIERS[tier].voiceWelcome}`
      : GRADE_TIERS[tier].voiceWelcome;
    speakText(spoken);
    onSelectTier(tier, exactGrade, initialTab, initialSkill);
  };

  const quickGradeEntry =
    EXACT_GRADES.find((g) => g.grade === lastExactGrade) ||
    EXACT_GRADES.find((g) => g.grade === 'Grade 4')!;

  const handleQuickJump = (tab: TabId, skill?: SkillMode, spokenLabel?: string) => {
    playPop();
    if (spokenLabel) speakText(spokenLabel, 0.96);
    onSelectTier(quickGradeEntry.tier, quickGradeEntry.grade, tab, skill);
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* Timeless Classical Academy Header Bar */}
      <header
        className={`backdrop-blur-md border-b sticky top-0 z-30 transition-colors ${
          darkMode
            ? 'bg-[#0E182B]/95 border-slate-800 text-white'
            : 'bg-[#FDFBF7]/95 border-[#E2DACB] text-[#1C2434]'
        }`}
      >
        <div className="h-[3px] w-full bg-gradient-to-r from-[#8F1D21] via-[#C9972C] to-[#132645]" />
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-16 sm:h-[70px] flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#09090B] ring-2 ring-[#C9972C] shadow-sm overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src="/images/school-logo.jpg"
                alt="International Pioneers School Logo"
                className="w-full h-full object-contain p-1"
              />
            </div>
            <div className="min-w-0">
              <div
                className={`font-serif-classic font-bold text-sm sm:text-lg tracking-tight leading-tight truncate ${
                  darkMode ? 'text-white' : 'text-[#132645]'
                }`}
              >
                International Pioneers School
              </div>
              <div
                className={`text-[10px] sm:text-[11px] font-bold tracking-[0.12em] uppercase truncate ${
                  darkMode ? 'text-[#E6C577]' : 'text-[#8F1D21]'
                }`}
              >
                Leading Through Knowledge • KG1 – Grade 9
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <TopUtilities
              stars={stars}
              streak={streak}
              overallPct={overallPct}
              darkMode={darkMode}
              onNavigate={(action) => {
                onSelectTier(
                  action.tier || quickGradeEntry.tier,
                  action.exactGrade || quickGradeEntry.grade,
                  action.tab,
                  action.skill
                );
              }}
            />

            {/* Theme Change Icon (Light / Dark Mode) */}
            {onToggleDarkMode && (
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onToggleDarkMode();
                }}
                title={darkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
                aria-label={darkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
                className={`spring-btn w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer ${
                  darkMode
                    ? 'bg-[#C9972C] border-[#C9972C] text-[#0E1D36]'
                    : 'bg-[#132645] border-[#132645] text-[#F3D58D]'
                }`}
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => handleQuickJump('journey', undefined, 'Opening your Progress Report and Oman Map!')}
              title="Open Progress Report & Stars"
              className={`spring-btn hidden sm:flex items-center gap-1 px-2.5 sm:px-3 h-10 rounded-xl border font-bold text-xs sm:text-sm cursor-pointer ${
                darkMode
                  ? 'bg-[#C9972C]/20 border-[#C9972C]/45 text-[#F3D58D]'
                  : 'bg-[#FDF6E7] border-[#DFC793] text-[#8B6215]'
              }`}
            >
              <Star className="w-4 h-4 fill-[#C9972C] text-[#C9972C]" />
              <span>{stars}</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickJump('journey', undefined, 'Opening your Learning Streak and Report!')}
              title="Open Learning Streak & Report"
              className={`spring-btn hidden md:flex items-center gap-1.5 px-3 h-10 rounded-xl border font-bold text-sm cursor-pointer ${
                darkMode
                  ? 'bg-[#8F1D21]/30 border-[#8F1D21]/60 text-[#FCA5A5]'
                  : 'bg-[#FAF0F0] border-[#E5C0C2] text-[#8F1D21]'
              }`}
            >
              <Flame className="w-4 h-4 fill-current" />
              <span>{streak}d</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-3.5 sm:px-6 py-5 sm:py-8 space-y-6 sm:space-y-7 flex-1">
        {/* Classical 2-Panel Heritage Hero Showcase */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="rounded-2xl overflow-hidden shadow-elevated border border-[#D8CEBC] ring-1 ring-[#C9972C]/25 bg-[#10213D] grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Unobstructed HD Campus Photograph */}
          <div className="relative h-56 sm:h-72 lg:h-auto lg:min-h-[340px] lg:col-span-7 lg:order-2 overflow-hidden bg-[#0E1D36]">
            <img
              src="/images/school-campus.jpg"
              alt="Rowad Al-Ilm Al-Dowaliyah — International Pioneers School Campus"
              className="w-full h-full object-cover object-center contrast-[1.05] saturate-[1.04]"
            />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B162A]/85 via-[#0B162A]/25 to-transparent pointer-events-none" />
            <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-md bg-[#0E1D36]/80 backdrop-blur-md border border-[#C9972C]/45 text-[#F8F5EE] text-xs font-semibold tracking-wide">
                Rowad Al-Ilm Al-Dowaliyah • IPS
              </span>
              <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-md bg-[#1A5E56]/90 border border-white/20 text-white text-xs font-semibold">
                CEFR Pre-A1 – B1
              </span>
            </div>
          </div>

          {/* Classical Oxford Navy & Antique Gold Welcome Panel */}
          <div className="relative lg:col-span-5 lg:order-1 p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#0E1D36] via-[#132645] to-[#1A335C] text-white border-t lg:border-t-0 lg:border-r border-[#C9972C]/35">
            <div>
              {/* Centered/Balanced Official School Crest Header */}
              <div className="flex items-center gap-3.5 mb-5">
                <div className="w-15 h-15 rounded-full bg-[#09090B] ring-2 ring-[#C9972C] shadow-[0_0_20px_rgba(201,151,44,0.3)] overflow-hidden shrink-0 flex items-center justify-center">
                  <img
                    src="/images/school-logo.jpg"
                    alt="IPS Official Crest"
                    className="w-full h-full object-contain p-1"
                  />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E6C577]">
                    IPS English Academy
                  </div>
                  <div className="font-serif-classic text-sm text-[#F8F5EE]/90 mt-0.5">
                    KG1 to Grade 9 Portal
                  </div>
                </div>
              </div>

              {/* Classical Thin Gold Ornamental Divider */}
              <div className="h-[1px] w-20 bg-gradient-to-r from-[#C9972C] to-transparent mb-4" />

              <h1 className="font-serif-classic font-bold text-3xl sm:text-4xl text-[#FDFBF7] leading-[1.18] tracking-tight">
                Learn English Easily
              </h1>
              <p className="text-[#D5DFEE] text-xs sm:text-sm mt-3 font-medium leading-relaxed">
                Video Courses • Listening • Reading • Speaking • Writing
              </p>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => handlePick('junior', lastExactGrade || 'Grade 4')}
                className="spring-btn flex-1 px-5 py-3 rounded-lg bg-gradient-to-r from-[#C9972C] to-[#A97618] hover:from-[#D6A63E] hover:to-[#936512] text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <PlayCircle className="w-5 h-5" />
                <span>Start Learning</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  playTap();
                  speakText('Welcome to International Pioneers School English Academy! Pick your grade to start learning.');
                }}
                className="spring-btn px-4 py-3 rounded-lg bg-white/8 hover:bg-white/15 text-[#F8F5EE] border border-[#C9972C]/45 font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[#E6C577]" />
                <span>Listen</span>
              </button>
            </div>
          </div>
        </motion.section>

        {/* Classical Pick Your Grade Card (Zero Line-Wrap on Mobile!) */}
        <section
          className={`rounded-2xl border shadow-classic p-5 sm:p-6 transition-colors ${
            darkMode
              ? 'bg-[#152036] border-slate-700 text-white'
              : 'bg-[#FDFBF7] border-[#E2DACB] text-[#1C2434]'
          }`}
        >
          <div
            className={`flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b ${
              darkMode ? 'border-slate-700' : 'border-[#EDE6D8]'
            }`}
          >
            <div>
              <div className={`text-[10px] font-bold uppercase tracking-[0.16em] ${darkMode ? 'text-[#E6C577]' : 'text-[#8F1D21]'}`}>
                Academic Directory
              </div>
              <h2 className={`font-serif-classic font-bold text-xl mt-0.5 ${darkMode ? 'text-white' : 'text-[#132645]'}`}>
                Pick Your Grade
              </h2>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold">
              <span className="px-2.5 py-0.5 rounded-md bg-[#FDF6E7] border border-[#E5CFA0] text-[#8B6215]">
                KG1–G2
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-[#EDF7F5] border border-[#BBDCD6] text-[#1A5E56]">
                G3–G6
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-[#EEF2F9] border border-[#C4D0E5] text-[#132645]">
                G7–G9
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {EXACT_GRADES.map((item) => {
              const isRecent = lastExactGrade === item.grade;
              const tierStyle =
                item.tier === 'little'
                  ? isRecent
                    ? 'bg-[#A97618] text-white border-[#A97618] shadow-sm'
                    : darkMode
                    ? 'bg-[#0E182B] text-slate-100 border-slate-700 border-l-[3px] border-l-[#C9972C] hover:bg-slate-800'
                    : 'bg-white text-[#1C2434] border-[#E5DAC5] border-l-[3px] border-l-[#B8862B] hover:bg-[#FDF6E7]'
                  : item.tier === 'junior'
                  ? isRecent
                    ? 'bg-[#1A5E56] text-white border-[#1A5E56] shadow-sm'
                    : darkMode
                    ? 'bg-[#0E182B] text-slate-100 border-slate-700 border-l-[3px] border-l-[#14B8A6] hover:bg-slate-800'
                    : 'bg-white text-[#1C2434] border-[#DCE7E4] border-l-[3px] border-l-[#1A5E56] hover:bg-[#EDF7F5]'
                  : isRecent
                  ? 'bg-[#132645] text-white border-[#C9972C] shadow-sm'
                  : darkMode
                  ? 'bg-[#0E182B] text-slate-100 border-slate-700 border-l-[3px] border-l-[#60A5FA] hover:bg-slate-800'
                  : 'bg-white text-[#1C2434] border-[#D8DFEC] border-l-[3px] border-l-[#132645] hover:bg-[#EEF2F9]';

              return (
                <button
                  key={item.grade}
                  type="button"
                  onClick={() => handlePick(item.tier, item.grade)}
                  className={`spring-btn rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-2 whitespace-nowrap cursor-pointer ${tierStyle}`}
                >
                  <span className="font-bold text-sm tracking-tight">{item.grade}</span>
                  <span className="text-base shrink-0">{item.emoji}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3 Classical School Stage Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LEVEL_CARDS.map((card) => (
            <div
              key={card.tier}
              onClick={() => handlePick(card.tier, card.defaultGrade)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) =>
                e.key === 'Enter' && handlePick(card.tier, card.defaultGrade)
              }
              className={`group rounded-2xl border shadow-classic overflow-hidden flex flex-col justify-between cursor-pointer hover:shadow-elevated hover:-translate-y-0.5 transition-all ${
                darkMode
                  ? 'bg-[#152036] border-slate-700 text-white'
                  : 'bg-[#FDFBF7] border-[#E2DACB] text-[#1C2434]'
              }`}
            >
              <div>
                <div className={`h-[3px] w-full ${card.accentLine}`} />
                <div className="relative h-40 sm:h-44 overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${card.overlayBg}`} />
                  <div className="absolute inset-0 p-4 flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide ${card.badgeClass}`}>
                        {card.grades}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playTap();
                          speakText(card.voiceText);
                        }}
                        aria-label={`Listen to ${card.title}`}
                        className="w-9 h-9 rounded-lg bg-[#0E1D36]/65 hover:bg-[#0E1D36]/85 backdrop-blur-md border border-white/25 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-lg bg-[#FDFBF7]/95 flex items-center justify-center text-xl shrink-0 shadow">
                        {card.emoji}
                      </div>
                      <div>
                        <h3 className="font-serif-classic font-bold text-lg text-white leading-tight drop-shadow-sm">
                          {card.title}
                        </h3>
                        <p className="text-xs text-[#F8F5EE]/95 font-medium drop-shadow-sm">
                          {card.tagline}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 flex flex-wrap gap-2">
                  {card.chips.map((chip) => (
                    <span
                      key={chip}
                      className={`px-2.5 py-1 rounded-md border text-xs font-semibold ${
                        darkMode
                          ? 'bg-[#0E182B] border-slate-700 text-slate-200'
                          : 'bg-white border-[#E6DFD1] text-[#334155]'
                      }`}
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <div className="px-4 pb-4">
                <div
                  className={`w-full py-2.5 px-4 rounded-lg font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-colors ${card.btnClass}`}
                >
                  <span>Enter Class</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Classical 4-Feature Interactive Quick-Launch Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              title: 'Video Courses',
              sub: '3 Lectures / Stage',
              emoji: '🎬',
              bg: 'bg-[#132645]',
              accent: 'text-[#132645]',
              onClick: () => handleQuickJump('watch', undefined, 'Opening Video Courses!'),
            },
            {
              title: 'Listen & Read',
              sub: 'Normal & Slow Voice',
              emoji: '🎧',
              bg: 'bg-[#1A5E56]',
              accent: 'text-[#1A5E56]',
              onClick: () => handleQuickJump('skills', 'listening', 'Opening Listening and Reading Studio!'),
            },
            {
              title: 'Speak & Write',
              sub: 'Live Mic & Essays',
              emoji: '🎤',
              bg: 'bg-[#8F1D21]',
              accent: 'text-[#8F1D21]',
              onClick: () => handleQuickJump('skills', 'speaking', 'Opening Speaking Mic and Writing Studio!'),
            },
            {
              title: 'Quizzes & Map',
              sub: 'Stars & Report',
              emoji: '📝',
              bg: 'bg-[#A97618]',
              accent: 'text-[#A97618]',
              onClick: () => handleQuickJump('quiz', undefined, 'Opening Quick Quiz!'),
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={card.onClick}
              className={`spring-btn group rounded-xl border shadow-classic p-3.5 flex items-center gap-3 text-left cursor-pointer transition-colors ${
                darkMode
                  ? 'bg-[#152036] border-slate-700 hover:border-[#C9972C] text-white'
                  : 'bg-[#FDFBF7] hover:bg-white border-[#E2DACB] hover:border-[#132645] text-[#132645]'
              }`}
            >
              <div className={`w-10 h-10 rounded-lg ${card.bg} text-white flex items-center justify-center text-lg shrink-0`}>
                {card.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-serif-classic font-bold text-sm flex items-center justify-between gap-1">
                  <span className="truncate">{card.title}</span>
                  <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${darkMode ? 'text-[#E6C577]' : card.accent}`} />
                </div>
                <div className={`text-[11px] font-medium ${darkMode ? 'text-slate-400' : 'text-[#5B6475]'}`}>
                  {card.sub}
                </div>
              </div>
            </button>
          ))}
        </section>
      </main>
    </div>
  );
};
