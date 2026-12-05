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
import { EXACT_GRADES, GRADE_TIERS } from '../data/curriculum';
import { TopUtilities } from './TopUtilities';
import { playPop, playTap, speakText } from '../utils/sound';

const LEVEL_CARDS = [
  {
    tier: 'little',
    defaultGrade: 'KG1',
    gradesLabel: 'KG1 – Grade 2',
    cefr: 'Pre-A1',
    title: 'Little Explorers',
    tagline: 'Phonics, Sounds & First Words',
    image: '/images/scene-oasis.jpg',
    overlayBg: 'from-[#132645]/88 via-[#132645]/35 to-transparent',
    badgeClass: 'bg-[#0E1D36]/80 backdrop-blur-md text-[#F3D58D] border border-[#C9972C]/50',
    btnClass: 'bg-[#A97618] hover:bg-[#8E6212] text-white',
    pillBase: 'bg-white border-[#E5DAC5] text-[#1C2434] hover:bg-[#FDF6E7] hover:border-[#B8862B]',
    pillActive: 'bg-[#A97618] border-[#A97618] text-white',
    accentLine: 'bg-[#B8862B]',
    emoji: '🌴',
    voiceText: 'Little Explorers, KG1 to Grade 2! Tap your class to play phonics, listen slowly, and learn first words.',
  },
  {
    tier: 'junior',
    defaultGrade: 'Grade 4',
    gradesLabel: 'Grades 3 – 6',
    cefr: 'A1 – A2',
    title: 'Junior Adventurers',
    tagline: 'Stories, Grammar & Speaking',
    image: '/images/scene-harbour.jpg',
    overlayBg: 'from-[#132645]/88 via-[#132645]/35 to-transparent',
    badgeClass: 'bg-[#0E1D36]/80 backdrop-blur-md text-[#A7F3D0] border border-[#1A5E56]/60',
    btnClass: 'bg-[#1A5E56] hover:bg-[#134842] text-white',
    pillBase: 'bg-white border-[#DCE7E4] text-[#1C2434] hover:bg-[#EDF7F5] hover:border-[#1A5E56]',
    pillActive: 'bg-[#1A5E56] border-[#1A5E56] text-white',
    accentLine: 'bg-[#1A5E56]',
    emoji: '⛵',
    voiceText: 'Junior Adventurers, Grades 3 to 6! Tap your grade for animated stories, sentence games, and quizzes.',
  },
  {
    tier: 'scholar',
    defaultGrade: 'Grade 8',
    gradesLabel: 'Grades 7 – 9',
    cefr: 'A2+ – B1',
    title: 'Young Scholars',
    tagline: 'Reading, Essays & Exam Prep',
    image: '/images/scene-fort.jpg',
    overlayBg: 'from-[#132645]/90 via-[#132645]/40 to-transparent',
    badgeClass: 'bg-[#0E1D36]/80 backdrop-blur-md text-[#F3D58D] border border-[#C9972C]/50',
    btnClass: 'bg-[#132645] hover:bg-[#0C1930] text-white',
    pillBase: 'bg-white border-[#D8DFEC] text-[#1C2434] hover:bg-[#EEF2F9] hover:border-[#132645]',
    pillActive: 'bg-[#132645] border-[#132645] text-white',
    accentLine: 'bg-[#8F1D21]',
    emoji: '🏰',
    voiceText: 'Young Scholars, Grades 7 to 9! Tap your grade for reading inference, speaking fluency, and exam prep.',
  },
];

export const GradeSelector = ({
  stars,
  streak,
  overallPct = 0,
  darkMode = false,
  onToggleDarkMode,
  lastExactGrade,
  onSelectTier,
}) => {
  const handlePick = (
    tier,
    exactGrade,
    initialTab = 'watch',
    initialSkill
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
    EXACT_GRADES.find((g) => g.grade === 'Grade 4');

  const handleQuickJump = (tab, skill, spokenLabel) => {
    playPop();
    if (spokenLabel) speakText(spokenLabel, 0.96);
    onSelectTier(quickGradeEntry.tier, quickGradeEntry.grade, tab, skill);
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* Clean Classical Academy Header */}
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
                English Portal • KG1 – Grade 9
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

      <div className="flex-1 flex">
        {/* Left Sidebar: KG1 to Grade 9 */}
        <aside
          className={`hidden lg:flex flex-col w-60 xl:w-64 shrink-0 border-r sticky top-[73px] h-[calc(100vh-73px)] overflow-y-auto p-3.5 transition-colors ${
            darkMode
              ? 'bg-[#0E182B]/95 border-slate-800 text-white'
              : 'bg-[#F8F4EB]/95 border-[#E2DACB] text-[#1C2434]'
          }`}
        >
          <div className="px-2 mb-2.5 flex items-center justify-between">
            <span
              className={`text-[11px] font-extrabold uppercase tracking-[0.14em] ${
                darkMode ? 'text-[#F3D58D]' : 'text-[#132645]'
              }`}
            >
              Grades (KG1 – 9)
            </span>
            <span
              className={`text-[10px] font-bold ${
                darkMode ? 'text-slate-400' : 'text-[#64748B]'
              }`}
            >
              11 Classes
            </span>
          </div>

          <div className="space-y-1.5">
            {EXACT_GRADES.map((item) => {
              const isSelected = lastExactGrade === item.grade;
              const activeClass =
                item.tier === 'little'
                  ? 'bg-[#A97618] text-white border-[#C9972C] shadow-sm'
                  : item.tier === 'junior'
                  ? 'bg-[#1A5E56] text-white border-[#2DD4BF]/50 shadow-sm'
                  : 'bg-[#132645] text-white border-[#C9972C] shadow-sm';

              return (
                <button
                  key={item.grade}
                  type="button"
                  onClick={() => handlePick(item.tier, item.grade)}
                  className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-all ${
                    isSelected
                      ? activeClass
                      : darkMode
                      ? 'bg-slate-800/70 border-slate-700/80 text-slate-200 hover:bg-slate-800 hover:border-slate-600'
                      : 'bg-white border-[#E6DFD1] text-[#132645] hover:bg-[#F3EEE3] hover:border-[#C9972C]/60'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="text-base leading-none shrink-0">{item.emoji}</span>
                    <span className="text-xs font-extrabold whitespace-nowrap">{item.grade}</span>
                  </span>
                  <span
                    className={`text-[10px] font-semibold truncate ${
                      isSelected
                        ? 'text-white/90'
                        : darkMode
                        ? 'text-slate-400'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {item.focus}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="max-w-6xl w-full mx-auto px-3.5 sm:px-6 py-5 sm:py-7 space-y-6 flex-1 min-w-0">
        {/* Hero Showcase: Welcoming & Simple */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="rounded-2xl overflow-hidden shadow-elevated border border-[#D8CEBC] ring-1 ring-[#C9972C]/25 bg-[#10213D] grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Unobstructed Campus Photo */}
          <div className="relative h-52 sm:h-68 lg:h-auto lg:min-h-[310px] lg:col-span-7 lg:order-2 overflow-hidden bg-[#0E1D36]">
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

          {/* Left Welcome Panel */}
          <div className="relative lg:col-span-5 lg:order-1 p-5 sm:p-7 flex flex-col justify-between bg-gradient-to-br from-[#0E1D36] via-[#132645] to-[#1A335C] text-white border-t lg:border-t-0 lg:border-r border-[#C9972C]/35">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-13 h-13 rounded-full bg-[#09090B] ring-2 ring-[#C9972C] shadow-[0_0_20px_rgba(201,151,44,0.3)] overflow-hidden shrink-0 flex items-center justify-center">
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

              <div className="h-[1px] w-20 bg-gradient-to-r from-[#C9972C] to-transparent mb-3.5" />

              <h1 className="font-serif-classic font-bold text-2xl sm:text-4xl text-[#FDFBF7] leading-[1.18] tracking-tight">
                Learn English Easily
              </h1>
              <p className="text-[#D5DFEE] text-xs sm:text-sm mt-2.5 font-medium leading-relaxed">
                Video Courses • Listening • Reading • Speaking • Writing
              </p>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => handlePick(quickGradeEntry.tier, quickGradeEntry.grade)}
                className="spring-btn flex-1 px-5 py-3 rounded-lg bg-gradient-to-r from-[#C9972C] to-[#A97618] hover:from-[#D6A63E] hover:to-[#936512] text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <PlayCircle className="w-5 h-5" />
                <span>
                  {lastExactGrade ? `Continue ${lastExactGrade}` : 'Start Learning'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  playTap();
                  speakText('Welcome to International Pioneers School English Academy! Tap your grade below to start learning.');
                }}
                className="spring-btn px-4 py-3 rounded-lg bg-white/8 hover:bg-white/15 text-[#F8F5EE] border border-[#C9972C]/45 font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[#E6C577]" />
                <span>Listen</span>
              </button>
            </div>
          </div>
        </motion.section>

        {/* Unified Simple Section: 3 Stage Cards with Direct Grade Buttons Inside */}
        <section className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className={`font-serif-classic font-bold text-xl sm:text-2xl ${darkMode ? 'text-white' : 'text-[#132645]'}`}>
                Choose Your Class
              </h2>
              <p className={`text-xs sm:text-sm ${darkMode ? 'text-slate-300' : 'text-[#5B6475]'}`}>
                Tap your exact grade (KG1 – Grade 9) to begin
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {LEVEL_CARDS.map((card) => {
              const stageGrades = EXACT_GRADES.filter((g) => g.tier === card.tier);
              return (
                <div
                  key={card.tier}
                  className={`group rounded-2xl border shadow-classic overflow-hidden flex flex-col justify-between transition-all ${
                    darkMode
                      ? 'bg-[#152036] border-slate-700 text-white'
                      : 'bg-[#FDFBF7] border-[#E2DACB] text-[#1C2434]'
                  }`}
                >
                  <div>
                    <div className={`h-[3px] w-full ${card.accentLine}`} />
                    {/* Stage Image Banner (Click to launch default grade) */}
                    <div
                      onClick={() => handlePick(card.tier, card.defaultGrade)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) =>
                        e.key === 'Enter' && handlePick(card.tier, card.defaultGrade)
                      }
                      className="relative h-36 sm:h-40 overflow-hidden cursor-pointer"
                    >
                      <img
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className={`absolute inset-0 bg-gradient-to-t ${card.overlayBg}`} />
                      <div className="absolute inset-0 p-4 flex flex-col justify-between text-white">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide ${card.badgeClass}`}>
                            {card.gradesLabel} • {card.cefr}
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

                    {/* Direct Grade Pills Right Inside Each Card */}
                    <div className="p-4">
                      <div className="grid grid-cols-2 gap-2">
                        {stageGrades.map((g) => {
                          const isRecent = lastExactGrade === g.grade;
                          return (
                            <button
                              key={g.grade}
                              type="button"
                              onClick={() => handlePick(g.tier, g.grade)}
                              className={`spring-btn rounded-xl px-3 py-2 border text-xs sm:text-sm font-bold flex items-center justify-between gap-1.5 whitespace-nowrap cursor-pointer ${
                                isRecent
                                  ? card.pillActive
                                  : darkMode
                                  ? 'bg-[#0E182B] border-slate-700 text-slate-100 hover:bg-slate-800'
                                  : card.pillBase
                              }`}
                            >
                              <span>{g.grade}</span>
                              <span className="text-base">{g.emoji}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4">
                    <button
                      type="button"
                      onClick={() => handlePick(card.tier, card.defaultGrade)}
                      className={`spring-btn w-full py-2.5 px-4 rounded-lg font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer ${card.btnClass}`}
                    >
                      <span>Open {card.gradesLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Clean 4-Shortcut Quick-Launch Strip */}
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
    </div>
  );
};
