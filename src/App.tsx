import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Flame,
  Gamepad2,
  Mic,
  PlayCircle,
  Sparkles,
  Star,
} from 'lucide-react';
import { ExactGrade, GameId, GradeTier, OutfitId, SkillMode, TabId } from './types';
import { AmbientSky } from './components/AmbientSky';
import { GradeSelector } from './components/GradeSelector';
import { TopBar } from './components/TopBar';
import { BottomDock } from './components/BottomDock';
import { Sidebar } from './components/Sidebar';
import { MascotCoachBanner } from './components/SalemMascot';
import { computeTierProgress } from './components/ReportDashboard';
import { isSoundEnabled, playTap, setSoundEnabled } from './utils/sound';

const WatchAndLearn = lazy(() =>
  import('./components/WatchAndLearn').then((m) => ({ default: m.WatchAndLearn }))
);
const SkillsStudio = lazy(() =>
  import('./components/SkillsStudio').then((m) => ({ default: m.SkillsStudio }))
);
const PlayZone = lazy(() =>
  import('./components/PlayZone').then((m) => ({ default: m.PlayZone }))
);
const QuickQuiz = lazy(() =>
  import('./components/QuickQuiz').then((m) => ({ default: m.QuickQuiz }))
);
const OmanJourney = lazy(() =>
  import('./components/OmanJourney').then((m) => ({ default: m.OmanJourney }))
);

interface StarToast {
  id: number;
  amount: number;
  reason: string;
}

const STORAGE_KEY = 'omansky_english_state_v4';

interface SavedProgress {
  stars: number;
  streak: number;
  outfit: OutfitId;
  lastExactGrade: ExactGrade | null;
  showArabic: boolean;
  darkMode: boolean;
  completedLessons: string[];
  completedSkills: SkillMode[];
  completedSkillIds: string[];
  completedGames: GameId[];
  completedQuizzes: GradeTier[];
  bestQuizPct: Partial<Record<GradeTier, number>>;
}

const DEFAULT_SAVED: SavedProgress = {
  stars: 6,
  streak: 5,
  outfit: 'kuma',
  lastExactGrade: null,
  showArabic: true,
  darkMode: false,
  completedLessons: [],
  completedSkills: [],
  completedSkillIds: [],
  completedGames: [],
  completedQuizzes: [],
  bestQuizPct: {},
};

function loadSavedProgress(): SavedProgress {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('omansky_english_state_v3') ||
      localStorage.getItem('omansky_english_state_v2');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        stars: typeof parsed.stars === 'number' ? parsed.stars : 6,
        streak: typeof parsed.streak === 'number' ? parsed.streak : 5,
        outfit: parsed.outfit || 'kuma',
        lastExactGrade: parsed.lastExactGrade || null,
        showArabic: typeof parsed.showArabic === 'boolean' ? parsed.showArabic : true,
        darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : false,
        completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
        completedSkills: Array.isArray(parsed.completedSkills) ? parsed.completedSkills : [],
        completedSkillIds: Array.isArray(parsed.completedSkillIds) ? parsed.completedSkillIds : [],
        completedGames: Array.isArray(parsed.completedGames) ? parsed.completedGames : [],
        completedQuizzes: Array.isArray(parsed.completedQuizzes) ? parsed.completedQuizzes : [],
        bestQuizPct: parsed.bestQuizPct && typeof parsed.bestQuizPct === 'object' ? parsed.bestQuizPct : {},
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SAVED;
}

export default function App() {
  const [saved, setSaved] = useState<SavedProgress>(loadSavedProgress);
  const [selectedTier, setSelectedTier] = useState<GradeTier | null>(null);
  const [exactGrade, setExactGrade] = useState<ExactGrade | null>(saved.lastExactGrade);
  const [activeTab, setActiveTab] = useState<TabId>('watch');
  const [activeSkillMode, setActiveSkillMode] = useState<SkillMode>('listening');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [muted, setMuted] = useState(!isSoundEnabled());
  const [toast, setToast] = useState<StarToast | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // ignore storage errors
    }
  }, [saved]);

  const darkMode = saved.darkMode;
  const handleToggleDarkMode = () => {
    setSaved((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const handleEarnStars = useCallback((amount: number, reason: string) => {
    setSaved((prev) => ({ ...prev, stars: prev.stars + amount }));
    const id = Date.now();
    setToast({ id, amount, reason });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  }, []);

  const handleCompleteLesson = useCallback((lessonId: string) => {
    setSaved((prev) =>
      prev.completedLessons.includes(lessonId)
        ? prev
        : { ...prev, completedLessons: [...prev.completedLessons, lessonId] }
    );
  }, []);

  const handleCompleteSkill = useCallback((skill: SkillMode, itemId: string) => {
    setSaved((prev) => ({
      ...prev,
      completedSkills: prev.completedSkills.includes(skill)
        ? prev.completedSkills
        : [...prev.completedSkills, skill],
      completedSkillIds: prev.completedSkillIds.includes(itemId)
        ? prev.completedSkillIds
        : [...prev.completedSkillIds, itemId],
    }));
  }, []);

  const handleCompleteGame = useCallback((gameId: GameId) => {
    setSaved((prev) =>
      prev.completedGames.includes(gameId)
        ? prev
        : { ...prev, completedGames: [...prev.completedGames, gameId] }
    );
  }, []);

  const handleCompleteQuiz = useCallback((tier: GradeTier, scorePct: number) => {
    setSaved((prev) => ({
      ...prev,
      completedQuizzes: prev.completedQuizzes.includes(tier)
        ? prev.completedQuizzes
        : [...prev.completedQuizzes, tier],
      bestQuizPct: {
        ...prev.bestQuizPct,
        [tier]: Math.max(prev.bestQuizPct[tier] ?? 0, scorePct),
      },
    }));
  }, []);

  const handleResetProgress = useCallback(() => {
    setSaved((prev) => ({
      ...DEFAULT_SAVED,
      lastExactGrade: prev.lastExactGrade,
      showArabic: prev.showArabic,
      stars: 0,
      streak: 1,
    }));
  }, []);

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    setSoundEnabled(!nextMuted);
    if (!nextMuted) playTap();
  };

  const handleToggleArabic = () => {
    setSaved((prev) => ({ ...prev, showArabic: !prev.showArabic }));
  };

  const handleSelectOutfit = (outfit: OutfitId) => {
    setSaved((prev) => ({ ...prev, outfit }));
  };

  const isDark = darkMode;

  const progressSummary = useMemo(() => {
    return computeTierProgress(selectedTier || 'junior', saved);
  }, [selectedTier, saved]);

  const getCoachPrompt = () => {
    if (selectedTier === 'little') {
      if (activeTab === 'watch') return { msg: 'Pick a Video Lecture & tap Word Cards!' };
      if (activeTab === 'skills') return { msg: 'Listening, Reading, Speaking & Writing!' };
      if (activeTab === 'play') return { msg: 'Play games to win Golden Stars!' };
      if (activeTab === 'quiz') return { msg: '5 easy questions — tap speaker to hear!' };
      return { msg: `You learned ${progressSummary.overallPct}%! Keep going!` };
    }

    if (selectedTier === 'junior') {
      if (activeTab === 'watch') return { msg: 'Watch Video Lectures & tap golden words!' };
      if (activeTab === 'skills') return { msg: 'Practice Listening, Reading, Speaking & Writing!' };
      if (activeTab === 'play') return { msg: 'Play Bubbles, Dhow Builder or Blend Pop!' };
      if (activeTab === 'quiz') return { msg: '5 quick questions with gentle hints!' };
      return { msg: `Current progress: ${progressSummary.overallPct}% learned (${progressSummary.remainingPct}% left)!` };
    }

    return null;
  };

  const coachPrompt = getCoachPrompt();

  const watchDone = progressSummary.coursesPct === 100;
  const skillsDone =
    progressSummary.listeningPct > 0 &&
    progressSummary.readingPct > 0 &&
    progressSummary.speakingPct > 0 &&
    progressSummary.writingPct > 0;
  const playDone = progressSummary.gamesPct === 100;
  const quizDone = progressSummary.quizPct >= 60;
  const journeyDone = progressSummary.overallPct >= 80;

  const navSteps: {
    id: TabId;
    label: string;
    icon: React.FC<{ className?: string }>;
    activeBg: string;
    done: boolean;
  }[] = [
    {
      id: 'watch',
      label: 'Video Courses',
      icon: PlayCircle,
      activeBg: 'bg-[#162D59] text-white shadow-sm',
      done: watchDone,
    },
    {
      id: 'skills',
      label: '4 Skills (L·R·S·W)',
      icon: Mic,
      activeBg: 'bg-[#0F766E] text-white shadow-sm',
      done: skillsDone,
    },
    {
      id: 'play',
      label: 'Games',
      icon: Gamepad2,
      activeBg: 'bg-[#2563EB] text-white shadow-sm',
      done: playDone,
    },
    {
      id: 'quiz',
      label: 'Quizzes',
      icon: Sparkles,
      activeBg: 'bg-[#D97706] text-white shadow-sm',
      done: quizDone,
    },
    {
      id: 'journey',
      label: `Report (${progressSummary.overallPct}%)`,
      icon: BarChart3,
      activeBg: 'bg-[#DC4C46] text-white shadow-sm',
      done: journeyDone,
    },
  ];

  return (
    <div
      className={`min-h-screen relative transition-colors duration-300 ${
        isDark ? 'bg-[#0B1324] text-white' : 'bg-[#F8F5EE] text-[#1C2434]'
      }`}
    >
      <AmbientSky darkMode={isDark} />

      {/* Crisp Golden Star Reward Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#162D59] to-[#0F766E] text-white shadow-xl border border-[#F59E0B] flex items-center gap-2.5 whitespace-nowrap"
          >
            <Star className="w-4 h-4 fill-[#FBBF24] text-[#FBBF24]" />
            <span className="font-extrabold text-sm">+{toast.amount} Golden Stars!</span>
            <span className="hidden sm:inline text-xs text-slate-200 font-medium">
              • {toast.reason}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HOME OR LEARNING WORKSPACE */}
      <AnimatePresence mode="wait">
        {!selectedTier ? (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <GradeSelector
              stars={saved.stars}
              streak={saved.streak}
              overallPct={progressSummary.overallPct}
              outfit={saved.outfit}
              darkMode={isDark}
              onToggleDarkMode={handleToggleDarkMode}
              lastExactGrade={saved.lastExactGrade}
              onSelectTier={(tier, pickedGrade, initialTab = 'watch', initialSkill) => {
                setSelectedTier(tier);
                setExactGrade(pickedGrade ?? null);
                if (pickedGrade) {
                  setSaved((prev) => ({ ...prev, lastExactGrade: pickedGrade }));
                }
                if (initialSkill) {
                  setActiveSkillMode(initialSkill);
                }
                setActiveTab(initialTab);
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 min-h-screen flex"
          >
            {/* Classical Left Sidebar (Fixed on Laptop, Slide-Out Drawer on Mobile/Tablet) */}
            <Sidebar
              tier={selectedTier}
              exactGrade={exactGrade}
              activeTab={activeTab}
              activeSkillMode={activeSkillMode}
              stars={saved.stars}
              streak={saved.streak}
              darkMode={isDark}
              muted={muted}
              showArabic={saved.showArabic}
              mobileOpen={mobileMenuOpen}
              progressSummary={progressSummary}
              onCloseMobile={() => setMobileMenuOpen(false)}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onNavigateSkill={(skill) => {
                setActiveSkillMode(skill);
                setActiveTab('skills');
              }}
              onToggleArabic={handleToggleArabic}
              onToggleMute={handleToggleMute}
              onToggleDarkMode={handleToggleDarkMode}
              onBackHome={() => {
                setMobileMenuOpen(false);
                setSelectedTier(null);
              }}
            />

            <div className="flex-1 min-w-0 pb-24 sm:pb-12">
            <TopBar
              tier={selectedTier}
              exactGrade={exactGrade}
              stars={saved.stars}
              streak={saved.streak}
              overallPct={progressSummary.overallPct}
              darkMode={isDark}
              muted={muted}
              showArabic={saved.showArabic}
              onOpenMenu={() => setMobileMenuOpen(true)}
              onOpenReport={() => setActiveTab('journey')}
              onSearchNavigate={(action) => {
                if (action.tier) setSelectedTier(action.tier);
                if (action.exactGrade) {
                  setExactGrade(action.exactGrade);
                  setSaved((prev) => ({ ...prev, lastExactGrade: action.exactGrade ?? null }));
                }
                if (action.skill) setActiveSkillMode(action.skill);
                setActiveTab(action.tab);
              }}
              onToggleArabic={handleToggleArabic}
              onToggleDarkMode={handleToggleDarkMode}
              onToggleMute={handleToggleMute}
              onBackHome={() => setSelectedTier(null)}
            />

            <main className="max-w-5xl mx-auto px-3.5 sm:px-6 pt-4 sm:pt-6 space-y-4 sm:space-y-5">
              {/* Tablet Horizontal 5-Step Bar (hidden on phone where BottomDock is active, and hidden on laptop where Left Sidebar is visible) */}
              <div
                className={`no-print hidden sm:grid lg:hidden sm:grid-cols-5 gap-1.5 rounded-2xl p-1.5 border ${
                  isDark
                    ? 'bg-[#152036] border-slate-700/80'
                    : 'bg-white border-[#DCE4F0] shadow-classic'
                }`}
              >
                {navSteps.map((step) => {
                  const Icon = step.icon;
                  const isCurrent = activeTab === step.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => {
                        playTap();
                        setActiveTab(step.id);
                      }}
                      className={`px-2.5 py-2.5 rounded-xl font-bold text-xs lg:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        isCurrent
                          ? step.activeBg
                          : step.done
                          ? isDark
                            ? 'bg-[#0F766E]/20 text-[#5EEAD4] hover:bg-[#0F766E]/30'
                            : 'bg-[#CCFBF1]/70 text-[#0F766E] hover:bg-[#CCFBF1]'
                          : isDark
                          ? 'text-slate-300 hover:bg-slate-800'
                          : 'text-[#475569] hover:bg-[#F1F5F9]'
                      }`}
                    >
                      {step.done ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <Icon className="w-4 h-4 shrink-0" />
                      )}
                      <span className="truncate">{step.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Clean Adaptive Header Banner */}
              {selectedTier === 'scholar' ? (
                <div
                  className={`rounded-2xl px-4 py-3.5 border flex flex-wrap items-center justify-between gap-3 ${
                    isDark
                      ? 'bg-gradient-to-r from-[#152036] to-[#132C3F] border-slate-700 text-white'
                      : 'bg-gradient-to-r from-[#162D59] to-[#1E447E] border-[#162D59] text-white shadow-classic'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white/15 text-[#FDE68A] flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div className="font-bold text-sm sm:text-base text-white">
                      {exactGrade || 'Grades 7–9'} • {progressSummary.overallPct}% Learned
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 text-[#FDE68A]">
                      <Flame className="w-3.5 h-3.5 fill-current" /> {saved.streak}d
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        setActiveTab('journey');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0D9488]/40 hover:bg-[#0D9488] text-[#CCFBF1] cursor-pointer transition-colors"
                    >
                      <BarChart3 className="w-3.5 h-3.5" /> Report ({progressSummary.overallPct}%)
                    </button>
                  </div>
                </div>
              ) : (
                coachPrompt && (
                  <MascotCoachBanner
                    message={coachPrompt.msg}
                    outfit={saved.outfit}
                    darkMode={isDark}
                  />
                )
              )}

              {/* ACTIVE LEARNING TAB CONTENT */}
              <Suspense
                fallback={
                  <div className="rounded-2xl border border-[#DCE4F0] bg-white p-10 text-center text-sm font-bold text-[#64748B]">
                    Loading module...
                  </div>
                }
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${selectedTier}-${activeTab}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                  >
                    {activeTab === 'watch' && (
                      <WatchAndLearn
                        tier={selectedTier}
                        outfit={saved.outfit}
                        darkMode={isDark}
                        showArabic={saved.showArabic}
                        completedLessons={saved.completedLessons}
                        onCompleteLesson={handleCompleteLesson}
                        onEarnStars={handleEarnStars}
                      />
                    )}
                    {activeTab === 'skills' && (
                      <SkillsStudio
                        tier={selectedTier}
                        outfit={saved.outfit}
                        darkMode={isDark}
                        showArabic={saved.showArabic}
                        initialMode={activeSkillMode}
                        onModeChange={setActiveSkillMode}
                        completedSkills={saved.completedSkills}
                        onCompleteSkill={handleCompleteSkill}
                        onEarnStars={handleEarnStars}
                      />
                    )}
                    {activeTab === 'play' && (
                      <PlayZone
                        tier={selectedTier}
                        outfit={saved.outfit}
                        darkMode={isDark}
                        showArabic={saved.showArabic}
                        onCompleteGame={handleCompleteGame}
                        onEarnStars={handleEarnStars}
                      />
                    )}
                    {activeTab === 'quiz' && (
                      <QuickQuiz
                        tier={selectedTier}
                        outfit={saved.outfit}
                        darkMode={isDark}
                        onCompleteQuiz={handleCompleteQuiz}
                        onEarnStars={handleEarnStars}
                      />
                    )}
                    {activeTab === 'journey' && (
                      <OmanJourney
                        tier={selectedTier}
                        exactGrade={exactGrade}
                        stars={saved.stars}
                        streak={saved.streak}
                        outfit={saved.outfit}
                        darkMode={isDark}
                        showArabic={saved.showArabic}
                        progressSummary={progressSummary}
                        onJumpTab={setActiveTab}
                        onResetProgress={handleResetProgress}
                        onSelectOutfit={handleSelectOutfit}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </Suspense>
            </main>

            <BottomDock
              activeTab={activeTab}
              tier={selectedTier}
              darkMode={isDark}
              onSelectTab={setActiveTab}
            />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
