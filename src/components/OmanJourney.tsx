import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Lock, Sparkles, Star, Volume2 } from 'lucide-react';
import { ExactGrade, GradeTier, OmanLandmark, OutfitId, TabId } from '../types';
import { MASCOT_OUTFITS, OMAN_LANDMARKS } from '../data/curriculum';
import { SalemMascot } from './SalemMascot';
import { ReportDashboard, StudentProgressSummary } from './ReportDashboard';
import { playPop, playSuccess, playTap, speakText, stopSpeaking } from '../utils/sound';

interface OmanJourneyProps {
  tier: GradeTier;
  exactGrade: ExactGrade | null;
  stars: number;
  streak: number;
  outfit: OutfitId;
  darkMode: boolean;
  showArabic: boolean;
  progressSummary: StudentProgressSummary;
  onJumpTab: (tab: TabId) => void;
  onResetProgress: () => void;
  onSelectOutfit: (outfit: OutfitId) => void;
}

export const OmanJourney: React.FC<OmanJourneyProps> = ({
  tier,
  exactGrade,
  stars,
  streak,
  outfit,
  darkMode,
  showArabic,
  progressSummary,
  onJumpTab,
  onResetProgress,
  onSelectOutfit,
}) => {
  const [selectedLandmark, setSelectedLandmark] = useState<OmanLandmark>(OMAN_LANDMARKS[0]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const nextLocked = OMAN_LANDMARKS.find((l) => stars < l.requiredStars);
  const overallPct = Math.min(100, Math.round((stars / 20) * 100));

  const handleTapLandmark = (landmark: OmanLandmark) => {
    const unlocked = stars >= landmark.requiredStars;
    setSelectedLandmark(landmark);
    if (unlocked) {
      playPop();
      speakText(`${landmark.name}! ${landmark.englishFact}`, 0.96);
    } else {
      playTap();
      speakText(
        `Earn ${landmark.requiredStars - stars} more golden stars to unlock ${landmark.name}!`,
        0.96
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* FULL LIVE STUDENT REPORT DASHBOARD (Overall %, Per-Subject %, Remaining %, Next Step) */}
      <ReportDashboard
        tier={tier}
        exactGrade={exactGrade}
        stars={stars}
        streak={streak}
        darkMode={darkMode}
        summary={progressSummary}
        onJumpTab={onJumpTab}
        onResetProgress={onResetProgress}
      />

      {/* Star Progress Banner */}
      <div
        className={`rounded-2xl p-5 border flex flex-col sm:flex-row items-center justify-between gap-4 ${
          darkMode
            ? 'bg-[#1E293B] border-slate-700 text-white'
            : 'bg-white border-[#E2E8F0] shadow-classic'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <SalemMascot outfit={outfit} mood="happy" size={68} floating={false} />
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              <Sparkles className="w-3.5 h-3.5" /> Oman English Atlas &amp; Rewards
            </div>
            <h2 className={`font-serif-classic font-bold text-xl sm:text-2xl ${darkMode ? 'text-white' : 'text-[#1B365D]'}`}>
              {stars} Golden Stars Collected
            </h2>
            <p className={`text-xs sm:text-sm ${darkMode ? 'text-slate-300' : 'text-[#64748B]'}`}>
              {nextLocked
                ? `Only ${nextLocked.requiredStars - stars} more stars to unlock ${nextLocked.name}.`
                : 'Mashallah! You unlocked every landmark across Oman!'}
            </p>
          </div>
        </div>

        <div className="w-full sm:w-48">
          <div className="flex justify-between text-xs font-bold mb-1">
            <span>Journey Map</span>
            <span className="text-[#C8922A]">{overallPct}%</span>
          </div>
          <div className={`h-2.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-700' : 'bg-[#E2E8F0]'}`}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${overallPct}%` }}
              className="h-full bg-gradient-to-r from-[#1B365D] via-[#0F766E] to-[#C8922A] rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Visual Interactive Map of Oman (Muscat -> Nizwa -> Wahiba Sands -> Salalah) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          className={`lg:col-span-7 relative min-h-[360px] sm:min-h-[430px] rounded-2xl overflow-hidden border p-4 ${
            darkMode
              ? 'bg-gradient-to-br from-[#0F2A3A] via-[#133A4B] to-[#1A4E5A] border-slate-700'
              : 'bg-gradient-to-br from-[#BAE6FD] via-[#CCFBF1] to-[#99F6E4] border-[#DCE4F0] shadow-classic'
          }`}
        >
          {/* Decorative Compass Rose & Sea Labels */}
          <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur text-[#137C80] font-display font-bold text-xs shadow-sm z-10">
            🧭 Sultanate of Oman
          </div>
          <div className="absolute bottom-4 right-5 text-xs font-display font-bold text-[#137C80]/70 uppercase tracking-widest pointer-events-none">
            Arabian Sea 🌊
          </div>

          {/* Stylized Oman Landmass SVG + Golden Journey Trail */}
          <svg
            viewBox="0 0 400 420"
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="xMidYMid meet"
          >
            <path
              d="M235 42 C265 48, 305 78, 324 125 C340 165, 345 215, 315 262 C280 315, 222 355, 165 376 C125 390, 92 372, 84 338 C76 300, 108 265, 128 220 C145 182, 130 132, 165 92 C192 62, 212 38, 235 42 Z"
              fill={darkMode ? '#D8A96B' : '#FCE2B6'}
              stroke="#E5B26B"
              strokeWidth="4"
            />
            <path d="M180 120 L198 96 L216 120 Z" fill="#D99B58" opacity="0.55" />
            <path d="M204 126 L220 104 L236 126 Z" fill="#C98847" opacity="0.55" />

            <path
              d="M288 92 Q220 98 176 143 Q240 185 296 226 Q230 292 128 332"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="10 10"
              opacity="0.85"
            />
            <path
              d="M288 92 Q220 98 176 143 Q240 185 296 226 Q230 292 128 332"
              fill="none"
              stroke="#E05A47"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="10 10"
            />
          </svg>

          {/* 4 Floating Interactive Landmark Pins */}
          {OMAN_LANDMARKS.map((lm, idx) => {
            const unlocked = stars >= lm.requiredStars;
            const isSelected = selectedLandmark.id === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => handleTapLandmark(lm)}
                style={{
                  left: `${lm.xPercent}%`,
                  top: `${lm.yPercent}%`,
                  animationDelay: `${idx * 0.45}s`,
                }}
                className="animate-float-gentle absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group z-20"
              >
                <div
                  style={{
                    backgroundColor: unlocked ? lm.color : '#9AA3AF',
                  }}
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-4 border-white flex items-center justify-center shadow-xl transition-transform group-hover:scale-110 ${
                    isSelected ? 'ring-4 ring-[#F5B041] scale-110' : ''
                  }`}
                >
                  {unlocked ? (
                    <span className="text-2xl sm:text-3xl">{lm.emoji}</span>
                  ) : (
                    <Lock className="w-6 h-6 text-white" />
                  )}
                </div>

                <div className="mt-1 px-2.5 py-1 rounded-full bg-white/95 shadow-md text-center whitespace-nowrap">
                  <span className="font-display font-bold text-xs sm:text-sm text-[#2C2520]">
                    {lm.name}
                  </span>
                  {!unlocked && (
                    <span className="ml-1 text-[11px] font-bold text-[#E05A47]">
                      ({lm.requiredStars}⭐)
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Landmark Detail Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedLandmark.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`lg:col-span-5 rounded-2xl p-5 sm:p-6 border flex flex-col justify-between ${
              darkMode
                ? 'bg-[#152036] border-slate-700 text-white shadow-xl'
                : 'bg-white border-[#DCE4F0] text-[#0F172A] shadow-classic'
            }`}
          >
            <div>
              {/* Realistic Illustrated Destination Header */}
              <div className="relative h-32 sm:h-36 -mx-5 -mt-5 sm:-mx-6 sm:-mt-6 mb-4 overflow-hidden rounded-t-2xl">
                <img
                  src={
                    selectedLandmark.id === 'muscat'
                      ? '/images/scene-harbour.jpg'
                      : selectedLandmark.id === 'nizwa'
                      ? '/images/scene-fort.jpg'
                      : selectedLandmark.id === 'wahiba'
                      ? '/images/scene-oasis.jpg'
                      : '/images/scene-souq.jpg'
                  }
                  alt={selectedLandmark.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/70 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-4 px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-md text-white text-xs font-bold">
                  {selectedLandmark.region}
                </span>
              </div>

              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2">
                    <span>{selectedLandmark.emoji}</span>
                    <span>{selectedLandmark.name}</span>
                  </h3>
                  <div className={`text-sm font-semibold ${darkMode ? 'text-slate-400' : 'text-[#6E6259]'}`}>
                    {selectedLandmark.arabicName}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    speakText(`${selectedLandmark.name}. ${selectedLandmark.englishFact}`, 0.94);
                  }}
                  aria-label="Listen to landmark fact"
                  className="spring-btn w-12 h-12 rounded-2xl bg-[#1FA2A6] text-white flex items-center justify-center shadow-float-oasis cursor-pointer shrink-0"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              {stars >= selectedLandmark.requiredStars ? (
                <>
                  <p className={`mt-4 text-sm sm:text-base leading-relaxed ${darkMode ? 'text-slate-200' : 'text-[#4A4039]'}`}>
                    {selectedLandmark.englishFact}
                  </p>
                  <div
                    className={`mt-4 p-4 rounded-2xl border ${
                      darkMode
                        ? 'bg-[#121826] border-white/10'
                        : 'bg-[#FDF8F2] border-[#F5B041]/35'
                    }`}
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#1FA2A6]">
                      Landmark English Word
                    </div>
                    <div className="font-display font-bold text-lg mt-0.5 flex items-center gap-2">
                      <span>{selectedLandmark.vocabWord.word}</span>
                      {showArabic && selectedLandmark.vocabWord.arabicHint && (
                        <span className="px-2 py-0.5 rounded-lg bg-[#E05A47]/15 text-[#E05A47] text-xs font-bold">
                          {selectedLandmark.vocabWord.arabicHint}
                        </span>
                      )}
                    </div>
                    <div className={`text-xs sm:text-sm ${darkMode ? 'text-slate-300' : 'text-[#6E6259]'}`}>
                      {selectedLandmark.vocabWord.meaning}
                    </div>
                  </div>
                </>
              ) : (
                <div className="mt-5 p-5 rounded-2xl bg-[#FFF4DC] text-[#9A5808] text-center">
                  <Lock className="w-8 h-8 mx-auto mb-2 text-[#E05A47]" />
                  <div className="font-display font-bold text-lg">
                    Unlock at {selectedLandmark.requiredStars} Golden Stars!
                  </div>
                  <p className="text-xs sm:text-sm mt-1">
                    Watch videos, play Word Bubbles, or finish a Quick Quiz to earn{' '}
                    <strong>{selectedLandmark.requiredStars - stars} more stars</strong>!
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-dashed border-[#E6DCD0] flex items-center justify-between text-xs font-bold">
              <span className={darkMode ? 'text-slate-400' : 'text-[#6E6259]'}>
                Route: Muscat → Nizwa → Wahiba → Salalah
              </span>
              <span className="text-[#F5B041] flex items-center gap-1">
                <Star className="w-4 h-4 fill-[#F5B041]" /> {stars}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* SALEM MASCOT OUTFIT WARDROBE */}
      <div
        className={`rounded-2xl p-5 sm:p-6 border ${
          darkMode
            ? 'bg-[#1E293B] border-slate-700 text-white'
            : 'bg-white border-[#E2E8F0] text-[#1E293B] shadow-classic'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-serif-classic font-bold text-lg sm:text-xl">
            ✨ Salem&apos;s Outfits
          </h3>
          <SalemMascot outfit={outfit} mood="cheering" size={64} floating={false} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {MASCOT_OUTFITS.map((item) => {
            const unlocked = stars >= item.requiredStars;
            const equipped = outfit === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (unlocked) {
                    playSuccess();
                    onSelectOutfit(item.id);
                    speakText(`Salem is now wearing ${item.name}!`, 0.98);
                  } else {
                    playTap();
                    speakText(`Earn ${item.requiredStars} stars to unlock ${item.name}!`, 0.95);
                  }
                }}
                className={`spring-btn rounded-[24px] p-3.5 border-2 text-center flex flex-col items-center justify-between gap-2 cursor-pointer ${
                  equipped
                    ? 'bg-[#FFF4DC] border-[#F5B041] text-[#2C2520] shadow-float-sun'
                    : unlocked
                    ? darkMode
                      ? 'bg-[#232D3F] border-white/10 text-white hover:border-[#1FA2A6]'
                      : 'bg-[#FDF8F2] border-[#EFE3D5] text-[#2C2520] hover:border-[#1FA2A6]'
                    : darkMode
                    ? 'bg-[#141B27] border-white/5 text-slate-500 opacity-75'
                    : 'bg-[#F7F2EC] border-[#EAE0D5] text-[#9A8E84] opacity-80'
                }`}
              >
                <div className="text-3xl">{unlocked ? item.badgeEmoji : '🔒'}</div>
                <div>
                  <div className="font-display font-bold text-xs sm:text-sm leading-tight">
                    {item.name}
                  </div>
                  <div className="text-[11px] font-bold mt-1">
                    {equipped ? (
                      <span className="inline-flex items-center gap-0.5 text-[#2E9E6B]">
                        <Check className="w-3.5 h-3.5" /> Wearing
                      </span>
                    ) : unlocked ? (
                      <span className="text-[#1FA2A6]">Tap to Wear</span>
                    ) : (
                      <span className="text-[#E05A47]">{item.requiredStars} ⭐ Needed</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
