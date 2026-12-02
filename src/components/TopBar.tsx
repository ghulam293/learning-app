import React from 'react';
import { BarChart3, ChevronLeft, Flame, Languages, Menu, Moon, Star, Sun, Volume2, VolumeX } from 'lucide-react';
import { ExactGrade, GradeTier } from '../types';
import { GRADE_TIERS } from '../data/curriculum';
import { SearchNavigateAction, TopUtilities } from './TopUtilities';
import { playTap } from '../utils/sound';

interface TopBarProps {
  tier: GradeTier;
  exactGrade: ExactGrade | null;
  stars: number;
  streak: number;
  overallPct: number;
  darkMode: boolean;
  muted: boolean;
  showArabic: boolean;
  onOpenMenu: () => void;
  onOpenReport: () => void;
  onSearchNavigate: (action: SearchNavigateAction) => void;
  onToggleArabic: () => void;
  onToggleDarkMode: () => void;
  onToggleMute: () => void;
  onBackHome: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  tier,
  exactGrade,
  stars,
  streak,
  overallPct,
  darkMode,
  muted,
  showArabic,
  onOpenMenu,
  onOpenReport,
  onSearchNavigate,
  onToggleArabic,
  onToggleDarkMode,
  onToggleMute,
  onBackHome,
}) => {
  const tierMeta = GRADE_TIERS[tier];

  const accentStrip =
    tier === 'little'
      ? 'from-[#A97618] via-[#C9972C] to-[#8F1D21]'
      : tier === 'junior'
      ? 'from-[#1A5E56] via-[#267A70] to-[#C9972C]'
      : 'from-[#8F1D21] via-[#C9972C] to-[#132645]';

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
        darkMode
          ? 'bg-[#0B1324]/95 border-slate-800 text-white'
          : 'bg-[#FDFBF7]/95 border-[#E2DACB] text-[#1C2434]'
      }`}
    >
      {/* Crisp 3px Color-Coded Top Identity Line */}
      <div className={`h-1 w-full bg-gradient-to-r ${accentStrip}`} />

      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-2">
        {/* Left: Mobile Sidebar Drawer Toggle + Back to Grades + Active Grade */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenMenu();
            }}
            aria-label="Open navigation menu"
            className={`lg:hidden spring-btn w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer shrink-0 ${
              darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-100 hover:bg-slate-700'
                : 'bg-white border-[#E2DACB] text-[#132645] hover:bg-[#F3EEE3]'
            }`}
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onBackHome();
            }}
            aria-label="Back to home"
            className={`spring-btn px-2.5 sm:px-3.5 h-10 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-1 cursor-pointer shrink-0 ${
              darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-100 hover:bg-slate-700'
                : 'bg-white border-[#E2DACB] text-[#132645] hover:bg-[#F3EEE3]'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/images/school-logo.jpg"
              alt="IPS Logo"
              className="w-9 h-9 rounded-full bg-[#09090B] ring-2 ring-[#D97706] object-contain p-0.5 shrink-0 hidden sm:block shadow-xs"
            />
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-base sm:text-lg leading-none shrink-0 sm:hidden">{tierMeta.islandEmoji}</span>
              <span
                className={`font-serif-classic font-bold text-sm sm:text-base truncate ${
                  darkMode ? 'text-white' : 'text-[#162D59]'
                }`}
              >
                {exactGrade ? `${exactGrade} • ${tierMeta.title}` : tierMeta.title}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Search, Notes, Notifications, Live %, Stars, Arabic, Dark Mode, Sound */}
        <div className="flex items-center gap-1.5 shrink-0">
          <TopUtilities
            stars={stars}
            streak={streak}
            overallPct={overallPct}
            darkMode={darkMode}
            onNavigate={onSearchNavigate}
          />

          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenReport();
            }}
            title="View Learning Report Dashboard"
            className={`hidden sm:flex spring-btn px-2.5 h-10 rounded-xl border font-extrabold text-xs sm:text-sm items-center gap-1 cursor-pointer ${
              darkMode
                ? 'bg-[#0F766E]/25 border-[#14B8A6]/40 text-[#5EEAD4]'
                : 'bg-[#EDF7F5] border-[#BBDCD6] text-[#1A5E56] hover:bg-[#DCF0EC]'
            }`}
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>{overallPct}%</span>
          </button>

          {tier === 'scholar' && (
            <div
              className={`hidden xl:flex items-center gap-1 px-2.5 h-10 rounded-xl font-bold text-xs border ${
                darkMode
                  ? 'bg-[#DC4C46]/20 border-[#DC4C46]/40 text-[#FCA5A5]'
                  : 'bg-[#FAF0F0] border-[#E5C0C2] text-[#8F1D21]'
              }`}
            >
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>{streak}d</span>
            </div>
          )}

          {/* Golden Stars Counter */}
          <div
            className={`hidden sm:flex items-center gap-1 px-2.5 h-10 rounded-xl border font-extrabold text-xs sm:text-sm ${
              darkMode
                ? 'bg-[#D97706]/20 border-[#F59E0B]/40 text-[#FDE68A]'
                : 'bg-[#FDF6E7] border-[#DFC793] text-[#8B6215]'
            }`}
          >
            <Star className="w-4 h-4 fill-[#C9972C] text-[#C9972C]" />
            <span>{stars}</span>
          </div>

          {/* Arabic Helper Toggle */}
          <button
            type="button"
            onClick={() => {
              playTap();
              onToggleArabic();
            }}
            title={showArabic ? 'Hide Arabic word hints' : 'Show Arabic word hints'}
            aria-label={showArabic ? 'Hide Arabic word hints' : 'Show Arabic word hints'}
            className={`hidden sm:flex spring-btn px-2.5 h-10 rounded-xl border text-xs font-bold items-center gap-1 cursor-pointer ${
              showArabic
                ? 'bg-[#1A5E56] border-[#1A5E56] text-white shadow-sm'
                : darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-300'
                : 'bg-white border-[#E2DACB] text-[#5B6475] hover:border-[#1A5E56]'
            }`}
          >
            <Languages className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">عربي</span>
          </button>

          {/* Global Dark / Light Theme Toggle (hidden on tiny mobile since it's in the ☰ Sidebar) */}
          <button
            type="button"
            onClick={() => {
              playTap();
              onToggleDarkMode();
            }}
            title={darkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`hidden sm:flex spring-btn w-10 h-10 rounded-xl border items-center justify-center cursor-pointer ${
              darkMode
                ? 'bg-[#C9972C] border-[#C9972C] text-[#0E1D36]'
                : 'bg-[#132645] border-[#132645] text-[#F3D58D]'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
            className={`spring-btn w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer ${
              muted
                ? 'bg-[#FEE2E2] border-[#FECACA] text-[#B91C1C]'
                : darkMode
                ? 'bg-slate-800 border-slate-700 text-[#5EEAD4]'
                : 'bg-[#CCFBF1]/80 border-[#99F6E4] text-[#0F766E]'
            }`}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
