import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Flame,
  Gamepad2,
  GraduationCap,
  Headphones,
  Home,
  Languages,
  Mic,
  Moon,
  PenTool,
  PlayCircle,
  Sparkles,
  Star,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { EXACT_GRADES, GRADE_TIERS } from '../data/curriculum';
import { playTap } from '../utils/sound';

export const Sidebar = ({
  tier,
  exactGrade,
  activeTab,
  activeSkillMode,
  stars,
  streak,
  darkMode,
  muted,
  showArabic,
  mobileOpen,
  progressSummary,
  onCloseMobile,
  onSelectGrade,
  onNavigateTab,
  onNavigateSkill,
  onToggleArabic,
  onToggleMute,
  onToggleDarkMode,
  onBackHome,
}) => {
  const tierMeta = GRADE_TIERS[tier];
  const cefrShort =
    tier === 'little' ? 'Pre-A1' : tier === 'junior' ? 'A1–A2' : 'A2+–B1';

  const handleTabClick = (tab) => {
    playTap();
    onNavigateTab(tab);
    onCloseMobile();
  };

  const handleSkillClick = (skill) => {
    playTap();
    onNavigateSkill(skill);
    onCloseMobile();
  };

  const content = (
    <div
      className={`h-full flex flex-col justify-between overflow-y-auto ${
        darkMode
          ? 'bg-[#0F172A] text-white border-r border-slate-800'
          : 'bg-[#FDFBF7] text-[#1C2434] border-r border-[#E2DACB]'
      }`}
    >
      <div className="p-4 space-y-5">
        {/* IPS School Crest & Active Class Header */}
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E6DFD1] dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#09090B] ring-2 ring-[#C9972C] overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src="/images/school-logo.jpg"
                alt="IPS Crest"
                className="w-full h-full object-contain p-0.5"
              />
            </div>
            <div className="min-w-0">
              <div className={`font-serif-classic font-bold text-sm leading-tight truncate ${darkMode ? 'text-white' : 'text-[#132645]'}`}>
                IPS Academy
              </div>
              <div className="text-[11px] font-bold text-[#8F1D21] dark:text-[#F3D58D] truncate">
                {exactGrade || tierMeta.grades} • {cefrShort}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[#5B6475] hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Compact Live Learning Progress Card */}
        <button
          type="button"
          onClick={() => handleTabClick('journey')}
          className={`w-full rounded-xl p-3 border text-left transition-colors cursor-pointer ${
            darkMode
              ? 'bg-[#152036] border-slate-700 hover:border-[#C9972C]'
              : 'bg-white border-[#E2DACB] hover:border-[#132645] shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
            <span className={darkMode ? 'text-slate-300' : 'text-[#5B6475]'}>Learning Progress</span>
            <span className="text-[#1A5E56] dark:text-[#5EEAD4]">{progressSummary.overallPct}%</span>
          </div>
          <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-[#EDE6D8]'}`}>
            <div
              className="h-full bg-gradient-to-r from-[#132645] via-[#1A5E56] to-[#C9972C] rounded-full transition-all duration-500"
              style={{ width: `${progressSummary.overallPct}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 text-[#A97618] dark:text-[#F3D58D]">
              <Star className="w-3.5 h-3.5 fill-current" /> {stars} Stars
            </span>
            <span className="inline-flex items-center gap-1 text-[#8F1D21] dark:text-[#FCA5A5]">
              <Flame className="w-3.5 h-3.5 fill-current" /> {streak}d Streak
            </span>
          </div>
        </button>

        {/* GRADES (KG1 TO GRADE 9) */}
        <div>
          <div className="px-2 mb-1.5 flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#132645] dark:text-[#F3D58D]">
              Grades (KG1 – 9)
            </span>
            <span className="text-[10px] font-bold text-[#64748B] dark:text-slate-400">
              {exactGrade || tierMeta.grades}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {EXACT_GRADES.map((item, idx) => {
              const isSelected = exactGrade === item.grade;
              const isLastOdd = idx === EXACT_GRADES.length - 1;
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
                  title={`${item.grade} — ${item.focus}`}
                  onClick={() => {
                    playTap();
                    if (onSelectGrade) {
                      onSelectGrade(item.tier, item.grade);
                    }
                    onCloseMobile();
                  }}
                  className={`${
                    isLastOdd ? 'col-span-2 justify-between' : ''
                  } px-2.5 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
                    isSelected
                      ? activeClass
                      : darkMode
                      ? 'bg-slate-800/70 border-slate-700/80 text-slate-200 hover:bg-slate-800 hover:border-slate-600'
                      : 'bg-white border-[#E6DFD1] text-[#132645] hover:bg-[#F3EEE3] hover:border-[#C9972C]/60'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className="text-sm leading-none">{item.emoji}</span>
                    <span>{item.grade}</span>
                  </span>
                  {isLastOdd && (
                    <span
                      className={`text-[10px] font-bold truncate ${
                        isSelected
                          ? 'text-[#F3D58D]'
                          : darkMode
                          ? 'text-slate-400'
                          : 'text-[#64748B]'
                      }`}
                    >
                      {item.focus}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 1: COURSES & ACTIVITIES */}
        <div>
          <div className="px-2 mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#8F1D21] dark:text-slate-400">
            Learning Modules
          </div>
          <div className="space-y-1">
            {[
              {
                id: 'watch',
                label: 'Video Courses',
                meta: `${progressSummary.coursesPct}%`,
                done: progressSummary.coursesPct === 100,
                icon: PlayCircle,
              },
              {
                id: 'play',
                label: 'Play Games',
                meta: `${progressSummary.gamesPct}%`,
                done: progressSummary.gamesPct === 100,
                icon: Gamepad2,
              },
              {
                id: 'quiz',
                label: 'Quick Quizzes',
                meta: `${progressSummary.quizPct}%`,
                done: progressSummary.quizPct >= 60,
                icon: Sparkles,
              },
              {
                id: 'journey',
                label: 'Report & Map',
                meta: `${progressSummary.overallPct}%`,
                done: progressSummary.overallPct >= 80,
                icon: BarChart3,
              },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full px-3 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#132645] text-white shadow-sm'
                      : darkMode
                      ? 'text-slate-300 hover:bg-slate-800'
                      : 'text-[#334155] hover:bg-[#F3EEE3]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#E6C577]' : ''}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="flex items-center gap-1 text-[11px] shrink-0">
                    {item.done && (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${isActive ? 'text-[#5EEAD4]' : 'text-[#1A5E56]'}`}
                      />
                    )}
                    <span className={isActive ? 'text-[#E6C577]' : 'text-[#64748B]'}>
                      {item.meta}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: DIRECT 4 CORE ENGLISH SKILLS */}
        <div>
          <div className="px-2 mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#1A5E56] dark:text-[#5EEAD4]">
            4 Core Skills (L·R·S·W)
          </div>
          <div className="space-y-1">
            {[
              {
                id: 'listening',
                label: 'Listening',
                pct: progressSummary.listeningPct,
                icon: Headphones,
              },
              {
                id: 'reading',
                label: 'Reading',
                pct: progressSummary.readingPct,
                icon: BookOpen,
              },
              {
                id: 'speaking',
                label: 'Speaking Mic',
                pct: progressSummary.speakingPct,
                icon: Mic,
              },
              {
                id: 'writing',
                label: 'Writing',
                pct: progressSummary.writingPct,
                icon: PenTool,
              },
            ].map((skill) => {
              const Icon = skill.icon;
              const isActive = activeTab === 'skills' && activeSkillMode === skill.id;
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => handleSkillClick(skill.id)}
                  className={`w-full px-3 py-2 rounded-xl text-sm font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#1A5E56] text-white shadow-sm'
                      : darkMode
                      ? 'text-slate-300 hover:bg-slate-800'
                      : 'text-[#334155] hover:bg-[#EDF7F5]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{skill.label}</span>
                  </span>
                  <span
                    className={`text-[11px] font-bold shrink-0 ${
                      isActive ? 'text-[#A7F3D0]' : skill.pct > 0 ? 'text-[#1A5E56]' : 'text-[#64748B]'
                    }`}
                  >
                    {skill.pct}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 3: QUICK STUDY TOOLS */}
        <div>
          <div className="px-2 mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#5B6475] dark:text-slate-400">
            Study Helpers
          </div>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                playTap();
                onToggleArabic();
              }}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer transition-colors ${
                showArabic
                  ? 'bg-[#EDF7F5] border-[#BBDCD6] text-[#1A5E56]'
                  : darkMode
                  ? 'bg-slate-800/60 border-slate-700 text-slate-300'
                  : 'bg-white border-[#E2DACB] text-[#5B6475]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Languages className="w-4 h-4" /> Arabic Hints (عربي)
              </span>
              <span>{showArabic ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer transition-colors ${
                !muted
                  ? 'bg-[#FDF6E7] border-[#E5CFA0] text-[#8B6215]'
                  : darkMode
                  ? 'bg-slate-800/60 border-slate-700 text-slate-400'
                  : 'bg-white border-[#E2DACB] text-[#8F1D21]'
              }`}
            >
              <span className="flex items-center gap-2">
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                Voice Audio
              </span>
              <span>{muted ? 'MUTED' : 'ON'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTap();
                onToggleDarkMode();
              }}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer transition-colors ${
                darkMode
                  ? 'bg-[#152036] border-[#C9972C]/60 text-[#F3D58D]'
                  : 'bg-white border-[#E2DACB] text-[#132645] hover:bg-[#F3EEE3]'
              }`}
            >
              <span className="flex items-center gap-2">
                {darkMode ? <Sun className="w-4 h-4 text-[#F3D58D]" /> : <Moon className="w-4 h-4 text-[#132645]" />}
                Theme Mode
              </span>
              <span>{darkMode ? 'DARK' : 'LIGHT'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Footer Action: Switch Grade / Home */}
      <div className="p-4 border-t border-[#E6DFD1] dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            playTap();
            onCloseMobile();
            onBackHome();
          }}
          className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
            darkMode
              ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
              : 'bg-white border-[#D8CEBC] text-[#132645] hover:bg-[#F3EEE3]'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Switch Grade (KG1–9)</span>
          <GraduationCap className="w-4 h-4 text-[#C9972C]" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop / Laptop Fixed Left Sidebar */}
      <aside className="no-print hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {content}
      </aside>

      {/* Mobile / Tablet Slide-Out Left Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="no-print lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-[#0E1D36]/55 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative z-10 w-72 max-w-[82vw] h-full shadow-2xl"
            >
              {content}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
