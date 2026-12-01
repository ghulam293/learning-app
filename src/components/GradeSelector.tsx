import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Flame,
  GraduationCap,
  PlayCircle,
  Star,
  Volume2,
} from 'lucide-react';
import { ExactGrade, GradeTier, OutfitId, SkillMode, TabId } from '../types';
import { EXACT_GRADES, GRADE_TIERS } from '../data/curriculum';
import { SalemMascot, SaraMascot } from './SalemMascot';
import { playPop, playTap, speakText } from '../utils/sound';

interface GradeSelectorProps {
  stars: number;
  streak: number;
  outfit: OutfitId;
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
    overlayBg: 'from-[#92400E]/85 via-[#B45309]/50 to-[#162D59]/30',
    badgeClass: 'bg-black/35 backdrop-blur-md text-white border border-white/30',
    btnClass: 'bg-[#D97706] hover:bg-[#B45309] text-white',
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
    overlayBg: 'from-[#0F4C5C]/85 via-[#0F766E]/50 to-[#0F172A]/25',
    badgeClass: 'bg-black/35 backdrop-blur-md text-white border border-white/30',
    btnClass: 'bg-[#0F766E] hover:bg-[#115E59] text-white',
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
    overlayBg: 'from-[#102447]/90 via-[#162D59]/55 to-[#0F172A]/25',
    badgeClass: 'bg-black/35 backdrop-blur-md text-white border border-white/30',
    btnClass: 'bg-[#162D59] hover:bg-[#0F2042] text-white',
    emoji: '🏰',
    chips: ['📝 Exam Prep', '🎤 Fluency', '🌙 Dark Mode'],
    voiceText: 'Young Scholars, Grades 7 to 9! Reading, essays, and exam prep.',
  },
];

export const GradeSelector: React.FC<GradeSelectorProps> = ({
  stars,
  streak,
  outfit,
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
      {/* Prestige IPS Crimson-Gold-Navy Top Bar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-[#DCE4F0] sticky top-0 z-30 shadow-xs">
        <div className="h-1 w-full bg-gradient-to-r from-[#B91C1C] via-[#F59E0B] to-[#162D59]" />
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[#09090B] ring-2 ring-[#D97706] shadow-[0_2px_10px_rgba(217,119,6,0.32)] overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src="/images/school-logo.jpg"
                alt="International Pioneers School Logo"
                className="w-full h-full object-contain p-1"
              />
            </div>
            <div className="min-w-0">
              <div className="font-serif-classic font-bold text-sm sm:text-lg text-[#162D59] leading-tight truncate">
                International Pioneers School
              </div>
              <div className="text-[10px] sm:text-[11px] font-extrabold text-[#B91C1C] tracking-wide uppercase truncate">
                Leading Through Knowledge • KG1 – Grade 9
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleQuickJump('journey', undefined, 'Opening your Progress Report and Oman Map!')}
              title="Open Progress Report & Stars"
              className="spring-btn flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FEF3C7] to-[#FDE68A]/70 border border-[#F59E0B]/50 text-[#92400E] font-extrabold text-xs sm:text-sm shadow-xs cursor-pointer"
            >
              <Star className="w-4 h-4 fill-[#D97706] text-[#D97706]" />
              <span>{stars}</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickJump('journey', undefined, 'Opening your Learning Streak and Report!')}
              title="Open Learning Streak & Report"
              className="spring-btn hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEE2E2]/80 border border-[#EF4444]/30 text-[#B91C1C] font-bold text-sm cursor-pointer"
            >
              <Flame className="w-4 h-4 fill-current" />
              <span>{streak}d</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-3.5 sm:px-6 py-5 sm:py-7 space-y-6 flex-1">
        {/* Flagship 2-Panel Prestige Hero: Crisp Content Left + Unobstructed HD School Photo Right */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-elevated border border-[#DCE4F0] bg-[#102347] grid grid-cols-1 lg:grid-cols-12"
        >
          {/* RIGHT ON LAPTOP / TOP ON MOBILE: Unobstructed Crystal-Clear HD School Photo */}
          <div className="relative h-56 sm:h-72 lg:h-auto lg:min-h-[340px] lg:col-span-7 lg:order-2 overflow-hidden bg-[#0F172A]">
            <img
              src="/images/school-campus.jpg"
              alt="Rowad Al-Ilm Al-Dowaliyah — International Pioneers School Campus"
              className="w-full h-full object-cover object-center contrast-[1.06] saturate-[1.08]"
            />
            {/* Ultra-subtle bottom edge vignette only — keeps school sign & Omani flag 100% sharp & bright */}
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#09152B]/80 via-[#09152B]/25 to-transparent pointer-events-none" />
            <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/25 text-white text-xs font-bold shadow">
                Rowad Al-Ilm Al-Dowaliyah • IPS
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0F766E]/90 backdrop-blur-md text-white text-xs font-bold shadow">
                ✓ CEFR Pre-A1 to B1
              </span>
            </div>
          </div>

          {/* LEFT ON LAPTOP / BOTTOM ON MOBILE: Prestige Royal Navy & Gold Welcome Panel */}
          <div className="relative lg:col-span-5 lg:order-1 p-5 sm:p-7 lg:p-8 flex flex-col justify-between bg-gradient-to-br from-[#0F2142] via-[#162D59] to-[#1C3564] text-white">
            {/* Subtle warm gold radial accent */}
            <div className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-[#F59E0B]/15 blur-3xl pointer-events-none" />

            <div className="relative">
              {/* Official IPS Crest Medallion + Mascots Strip */}
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-14 h-14 rounded-full bg-[#09090B] ring-2 ring-[#F59E0B] shadow-[0_0_22px_rgba(245,158,11,0.35)] overflow-hidden shrink-0 flex items-center justify-center">
                    <img
                      src="/images/school-logo.jpg"
                      alt="IPS Crest"
                      className="w-full h-full object-contain p-1"
                    />
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FDE68A]">
                      <GraduationCap className="w-3.5 h-3.5" /> IPS English Portal
                    </div>
                    <div className="text-xs text-slate-200 font-semibold">
                      KG1 to Grade 9
                    </div>
                  </div>
                </div>

                <div className="flex items-end -space-x-3 bg-white/10 border border-white/15 rounded-xl px-2 py-1">
                  <SalemMascot outfit={outfit} mood="happy" size={44} floating={false} />
                  <SaraMascot size={38} />
                </div>
              </div>

              <h1 className="font-serif-classic font-bold text-2xl sm:text-3xl lg:text-[32px] text-white leading-tight">
                Learn English Easily
              </h1>
              <p className="text-slate-200 text-xs sm:text-sm mt-2.5 font-medium leading-relaxed">
                Video Courses • Listening • Reading • Speaking • Writing • Quizzes
              </p>
            </div>

            <div className="relative mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => handlePick('junior', lastExactGrade || 'Grade 4')}
                className="spring-btn flex-1 px-5 py-3 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#B45309] text-[#0F172A] font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <PlayCircle className="w-5 h-5" />
                <span>Try Sample</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  playTap();
                  speakText('Welcome to International Pioneers School English Academy! Pick your grade to start learning.');
                }}
                className="spring-btn px-4 py-3 rounded-xl bg-white/12 hover:bg-white/20 text-white border border-white/25 font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[#5EEAD4]" />
                <span>Listen</span>
              </button>
            </div>
          </div>
        </motion.section>

        {/* Pick Your Grade (KG1 – Grade 9) */}
        <section className="bg-white rounded-2xl border border-[#DCE4F0] shadow-classic p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
            <h2 className="font-serif-classic font-bold text-base sm:text-lg text-[#162D59]">
              Pick Your Grade
            </h2>
            <div className="flex items-center gap-1.5 text-[11px] font-bold">
              <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">KG1–G2</span>
              <span className="px-2 py-0.5 rounded-full bg-[#CCFBF1] text-[#0F766E]">G3–G6</span>
              <span className="px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E3A8A]">G7–G9</span>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
            {EXACT_GRADES.map((item) => {
              const isRecent = lastExactGrade === item.grade;
              const tierAccent =
                item.tier === 'little'
                  ? isRecent
                    ? 'bg-[#D97706] text-white border-[#D97706]'
                    : 'bg-[#FFFBEB] text-[#1E293B] border-[#FDE68A] border-l-4 border-l-[#D97706] hover:bg-[#FEF3C7]'
                  : item.tier === 'junior'
                  ? isRecent
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-[#F0FDFA] text-[#1E293B] border-[#99F6E4] border-l-4 border-l-[#0D9488] hover:bg-[#CCFBF1]/70'
                  : isRecent
                  ? 'bg-[#162D59] text-white border-[#162D59]'
                  : 'bg-[#EFF6FF] text-[#1E293B] border-[#BFDBFE] border-l-4 border-l-[#1D4ED8] hover:bg-[#DBEAFE]/70';

              return (
                <button
                  key={item.grade}
                  type="button"
                  onClick={() => handlePick(item.tier, item.grade)}
                  className={`spring-btn rounded-xl px-3 py-2.5 border flex items-center justify-between gap-1 cursor-pointer ${tierAccent}`}
                >
                  <span className="font-extrabold text-xs sm:text-sm">{item.grade}</span>
                  <span className="text-base">{item.emoji}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3 Clean Stage Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {LEVEL_CARDS.map((card) => (
            <div
              key={card.tier}
              onClick={() => handlePick(card.tier, card.defaultGrade)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) =>
                e.key === 'Enter' && handlePick(card.tier, card.defaultGrade)
              }
              className="group bg-white rounded-2xl border border-[#DCE4F0] shadow-classic overflow-hidden flex flex-col justify-between cursor-pointer hover:shadow-elevated hover:-translate-y-0.5 transition-all"
            >
              <div>
                <div className="relative h-40 sm:h-44 overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${card.overlayBg}`} />
                  <div className="absolute inset-0 p-4 flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${card.badgeClass}`}>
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
                        className="w-9 h-9 rounded-lg bg-black/35 hover:bg-black/50 backdrop-blur-md text-white flex items-center justify-center cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-white/95 flex items-center justify-center text-xl shrink-0 shadow">
                        {card.emoji}
                      </div>
                      <div>
                        <h3 className="font-serif-classic font-bold text-base sm:text-lg text-white leading-tight drop-shadow-sm">
                          {card.title}
                        </h3>
                        <p className="text-xs text-white/95 font-medium drop-shadow-sm">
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
                      className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-bold text-[#334155]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <div className="px-4 pb-4">
                <div
                  className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 ${card.btnClass}`}
                >
                  <span>Start</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Compact 4-Feature Interactive Quick-Launch Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => handleQuickJump('watch', undefined, 'Opening Video Courses!')}
            className="spring-btn group bg-white hover:bg-[#EFF6FF] rounded-xl border border-[#DCE4F0] hover:border-[#162D59] shadow-classic p-3.5 flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#162D59] text-white flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform">
              🎬
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-sm text-[#0F172A] flex items-center justify-between gap-1">
                <span className="truncate">Video Courses</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#162D59] shrink-0" />
              </div>
              <div className="text-xs text-[#64748B]">3 Lectures / Stage</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleQuickJump('skills', 'listening', 'Opening Listening and Reading Studio!')}
            className="spring-btn group bg-white hover:bg-[#F0FDFA] rounded-xl border border-[#DCE4F0] hover:border-[#0F766E] shadow-classic p-3.5 flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform">
              🎧
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-sm text-[#0F172A] flex items-center justify-between gap-1">
                <span className="truncate">Listen &amp; Read</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
              </div>
              <div className="text-xs text-[#64748B]">Normal &amp; Slow Voice</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleQuickJump('skills', 'speaking', 'Opening Speaking Mic and Writing Studio!')}
            className="spring-btn group bg-white hover:bg-[#FEF2F2] rounded-xl border border-[#DCE4F0] hover:border-[#DC4C46] shadow-classic p-3.5 flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#DC4C46] text-white flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform">
              🎤
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-sm text-[#0F172A] flex items-center justify-between gap-1">
                <span className="truncate">Speak &amp; Write</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#DC4C46] shrink-0" />
              </div>
              <div className="text-xs text-[#64748B]">Live Mic &amp; Essays</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleQuickJump('quiz', undefined, 'Opening Quick Quiz!')}
            className="spring-btn group bg-white hover:bg-[#FFFBEB] rounded-xl border border-[#DCE4F0] hover:border-[#D97706] shadow-classic p-3.5 flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#D97706] text-white flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform">
              📝
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-sm text-[#0F172A] flex items-center justify-between gap-1">
                <span className="truncate">Quizzes &amp; Map</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
              </div>
              <div className="text-xs text-[#64748B]">Stars &amp; Report</div>
            </div>
          </button>
        </section>
      </main>
    </div>
  );
};
