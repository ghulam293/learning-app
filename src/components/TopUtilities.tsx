import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Check,
  NotebookPen,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { ExactGrade, GradeTier, SkillMode, TabId } from '../types';
import { EXACT_GRADES, FLASHCARDS, VIDEO_LESSONS } from '../data/curriculum';
import { playPop, playTap, speakText } from '../utils/sound';

const NOTES_STORAGE_KEY = 'ips_student_quick_notes_v1';

export interface SearchNavigateAction {
  tier?: GradeTier;
  exactGrade?: ExactGrade;
  tab: TabId;
  skill?: SkillMode;
}

interface TopUtilitiesProps {
  stars: number;
  streak: number;
  overallPct?: number;
  darkMode?: boolean;
  onNavigate: (action: SearchNavigateAction) => void;
}

interface SearchResultItem {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  emoji: string;
  action?: SearchNavigateAction;
  speakWord?: string;
}

export const TopUtilities: React.FC<TopUtilitiesProps> = ({
  stars,
  streak,
  overallPct = 0,
  darkMode = false,
  onNavigate,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notesText, setNotesText] = useState<string>(() => {
    try {
      return localStorage.getItem(NOTES_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [notesSavedToast, setNotesSavedToast] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  // Close popovers on Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setNotesOpen(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setNotifOpen(false);
        setNotesOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSaveNotes = (val: string) => {
    setNotesText(val);
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, val);
    } catch {
      // ignore storage errors
    }
    setNotesSavedToast(true);
    window.setTimeout(() => setNotesSavedToast(false), 1200);
  };

  // Build searchable catalog across Grades, Courses, 4 Skills, Games, Quizzes, and Vocabulary
  const allItems = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [
      {
        id: 'act-listen',
        category: '4 Skills',
        title: 'Listening Practice',
        subtitle: 'Normal & 0.75x Slow Audio',
        emoji: '🎧',
        action: { tab: 'skills', skill: 'listening' },
      },
      {
        id: 'act-read',
        category: '4 Skills',
        title: 'Reading Stories',
        subtitle: 'Read Aloud & Tap Words',
        emoji: '📖',
        action: { tab: 'skills', skill: 'reading' },
      },
      {
        id: 'act-speak',
        category: '4 Skills',
        title: 'Speaking Microphone Coach',
        subtitle: 'Live Voice Pronunciation',
        emoji: '🎤',
        action: { tab: 'skills', skill: 'speaking' },
      },
      {
        id: 'act-write',
        category: '4 Skills',
        title: 'Writing & Spelling',
        subtitle: 'Word Tiles & Guided Essays',
        emoji: '✍️',
        action: { tab: 'skills', skill: 'writing' },
      },
      {
        id: 'act-games',
        category: 'Activities',
        title: 'Play Zone Games',
        subtitle: 'Word Bubbles, Dhow Builder & Pop',
        emoji: '🎮',
        action: { tab: 'play' },
      },
      {
        id: 'act-quiz',
        category: 'Assessment',
        title: 'Quick Quizzes',
        subtitle: '5-Question Graded Check',
        emoji: '📝',
        action: { tab: 'quiz' },
      },
      {
        id: 'act-report',
        category: 'Progress',
        title: 'Learning Report & Oman Map',
        subtitle: `Current Progress: ${overallPct}% • ${stars} ⭐`,
        emoji: '📊',
        action: { tab: 'journey' },
      },
    ];

    EXACT_GRADES.forEach((g) => {
      items.push({
        id: `grade-${g.grade}`,
        category: 'Grades',
        title: g.grade,
        subtitle: g.focus,
        emoji: g.emoji,
        action: { tier: g.tier, exactGrade: g.grade, tab: 'watch' },
      });
    });

    VIDEO_LESSONS.forEach((l) => {
      items.push({
        id: `lesson-${l.id}`,
        category: 'Video Courses',
        title: l.title,
        subtitle: `${l.badge} • ${l.displayDuration}`,
        emoji: l.thumbnailEmoji,
        action: { tier: l.tier, tab: 'watch' },
      });
    });

    (['little', 'junior', 'scholar'] as GradeTier[]).forEach((t) => {
      FLASHCARDS[t].forEach((card) => {
        items.push({
          id: `word-${card.id}`,
          category: 'Vocabulary',
          title: `${card.word} (${card.arabicHint})`,
          subtitle: card.meaning,
          emoji: card.emoji,
          speakWord: `${card.word}. ${card.meaning}`,
        });
      });
    });

    return items;
  }, [overallPct, stars]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 8);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [query, allItems]);

  const notifications = [
    {
      id: 'n1',
      emoji: '📊',
      title: `Current Progress: ${overallPct}% Learned`,
      desc: `${stars} Golden Stars • ${streak}-day study streak`,
      tab: 'journey' as TabId,
    },
    {
      id: 'n2',
      emoji: '🎤',
      title: 'Try Live Speaking Coach',
      desc: 'Practice English pronunciation with instant feedback.',
      tab: 'skills' as TabId,
      skill: 'speaking' as SkillMode,
    },
    {
      id: 'n3',
      emoji: '🎬',
      title: '9 Video Lectures Ready',
      desc: 'Watch animated Oman courses with 0.75x Slow Audio.',
      tab: 'watch' as TabId,
    },
  ];

  const iconBtnClass = darkMode
    ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-[#C9972C] hover:text-white'
    : 'bg-white border-[#E2DACB] text-[#132645] hover:bg-[#F3EEE3] hover:border-[#C9972C]';

  return (
    <div className="relative flex items-center gap-1.5">
      {/* 1. Compact Search Bar (Desktop) / Search Icon (Mobile) */}
      <button
        type="button"
        onClick={() => {
          playTap();
          setNotifOpen(false);
          setNotesOpen(false);
          setSearchOpen(true);
        }}
        aria-label="Search lessons, grades, or words"
        className={`spring-btn h-10 rounded-xl border flex items-center gap-2 px-2.5 md:px-3 cursor-pointer ${iconBtnClass}`}
      >
        <Search className="w-4 h-4 shrink-0 text-[#1A5E56] dark:text-[#5EEAD4]" />
        <span className="hidden md:inline text-xs font-semibold text-[#5B6475] dark:text-slate-300 pr-2">
          Search...
        </span>
      </button>

      {/* 2. Quick Study Notes (Notion-style Mini Notebook) */}
      <button
        type="button"
        onClick={() => {
          playTap();
          setSearchOpen(false);
          setNotifOpen(false);
          setNotesOpen((o) => !o);
        }}
        title="Quick Study Notes"
        aria-label="Open Quick Study Notes"
        className={`spring-btn w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer ${
          notesOpen
            ? 'bg-[#132645] border-[#132645] text-[#F3D58D]'
            : iconBtnClass
        }`}
      >
        <NotebookPen className="w-4 h-4" />
      </button>

      {/* 3. Notifications Bell Icon (with Unread Gold Dot) */}
      <button
        type="button"
        onClick={() => {
          playTap();
          setSearchOpen(false);
          setNotesOpen(false);
          setNotifOpen((o) => !o);
        }}
        title="Notifications"
        aria-label="Open Notifications"
        className={`spring-btn relative w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer ${
          notifOpen
            ? 'bg-[#132645] border-[#132645] text-[#F3D58D]'
            : iconBtnClass
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#C9972C] ring-2 ring-white dark:ring-[#0B1324]" />
        )}
      </button>

      {/* ==================== NOTIFICATIONS POPOVER ==================== */}
      <AnimatePresence>
        {notifOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            className={`fixed sm:absolute right-3 sm:right-0 top-16 sm:top-12 z-50 w-[calc(100vw-24px)] sm:w-80 rounded-2xl border shadow-elevated overflow-hidden ${
              darkMode
                ? 'bg-[#152036] border-slate-700 text-white'
                : 'bg-[#FDFBF7] border-[#E2DACB] text-[#1C2434]'
            }`}
          >
            <div className="px-4 py-3 border-b border-[#E6DFD1] dark:border-slate-700 flex items-center justify-between">
              <div className="font-serif-classic font-bold text-sm flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#C9972C]" /> Notifications
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setUnreadCount(0);
                  }}
                  className="text-[11px] font-bold text-[#1A5E56] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3 h-3" /> Mark read
                </button>
              )}
            </div>
            <div className="p-2 space-y-1">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    playPop();
                    setUnreadCount(0);
                    setNotifOpen(false);
                    onNavigate({ tab: n.tab, skill: n.skill });
                  }}
                  className={`w-full p-2.5 rounded-xl text-left flex items-start gap-2.5 cursor-pointer transition-colors ${
                    darkMode ? 'hover:bg-slate-800' : 'hover:bg-[#F3EEE3]'
                  }`}
                >
                  <span className="text-xl shrink-0">{n.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs sm:text-sm leading-snug">{n.title}</div>
                    <div className={`text-[11px] mt-0.5 ${darkMode ? 'text-slate-400' : 'text-[#5B6475]'}`}>
                      {n.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== QUICK STUDY NOTES POPOVER ==================== */}
      <AnimatePresence>
        {notesOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            className={`fixed sm:absolute right-3 sm:right-0 top-16 sm:top-12 z-50 w-[calc(100vw-24px)] sm:w-80 rounded-2xl border shadow-elevated overflow-hidden ${
              darkMode
                ? 'bg-[#152036] border-slate-700 text-white'
                : 'bg-[#FDFBF7] border-[#E2DACB] text-[#1C2434]'
            }`}
          >
            <div className="px-4 py-3 border-b border-[#E6DFD1] dark:border-slate-700 flex items-center justify-between">
              <div className="font-serif-classic font-bold text-sm flex items-center gap-1.5">
                <NotebookPen className="w-4 h-4 text-[#C9972C]" /> Study Notes
              </div>
              <div className="flex items-center gap-2">
                {notesSavedToast && (
                  <span className="text-[11px] font-bold text-[#1A5E56]">Saved ✓</span>
                )}
                <button
                  type="button"
                  onClick={() => setNotesOpen(false)}
                  aria-label="Close notes"
                  className="text-[#5B6475] hover:text-[#132645] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-3">
              <textarea
                value={notesText}
                onChange={(e) => handleSaveNotes(e.target.value)}
                rows={5}
                placeholder="Write new English words, meanings, or homework notes here..."
                className={`w-full rounded-xl p-3 border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1A5E56] ${
                  darkMode
                    ? 'bg-[#0B1324] border-slate-700 text-white placeholder-slate-500'
                    : 'bg-white border-[#E2DACB] text-[#1C2434] placeholder-slate-400'
                }`}
              />
              <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-[#5B6475]">
                <span>Auto-saved on this device</span>
                {notesText.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      speakText(notesText, 0.92);
                    }}
                    className="text-[#1A5E56] font-bold inline-flex items-center gap-1 cursor-pointer hover:underline"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Read Aloud
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== SMART SEARCH MODAL ==================== */}
      <AnimatePresence>
        {searchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-3">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-[#0E1D36]/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              className={`relative z-10 w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden ${
                darkMode
                  ? 'bg-[#152036] border-slate-700 text-white'
                  : 'bg-[#FDFBF7] border-[#E2DACB] text-[#1C2434]'
              }`}
            >
              {/* Search Input Row */}
              <div className="px-4 py-3 border-b border-[#E6DFD1] dark:border-slate-700 flex items-center gap-2.5">
                <Search className="w-5 h-5 text-[#1A5E56] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search grades (KG1–9), lectures, skills, or words..."
                  className="flex-1 bg-transparent text-sm sm:text-base font-medium focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Instant Results List */}
              <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                {filtered.length === 0 ? (
                  <div className="py-8 text-center text-sm text-[#5B6475]">
                    No matches for &ldquo;{query}&rdquo; — try &ldquo;KG1&rdquo;, &ldquo;Speaking&rdquo;, or &ldquo;Nizwa&rdquo;.
                  </div>
                ) : (
                  filtered.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        playPop();
                        if (item.speakWord) {
                          speakText(item.speakWord, 0.88);
                        } else if (item.action) {
                          setSearchOpen(false);
                          setQuery('');
                          onNavigate(item.action);
                        }
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                        darkMode ? 'hover:bg-slate-800' : 'hover:bg-[#F3EEE3]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xl shrink-0">{item.emoji}</span>
                        <div className="min-w-0">
                          <div className="font-bold text-sm truncate">{item.title}</div>
                          <div className={`text-xs truncate ${darkMode ? 'text-slate-400' : 'text-[#5B6475]'}`}>
                            {item.category} • {item.subtitle}
                          </div>
                        </div>
                      </div>
                      {item.speakWord ? (
                        <Volume2 className="w-4 h-4 text-[#1A5E56] shrink-0" />
                      ) : (
                        <ArrowRight className="w-4 h-4 text-[#C9972C] shrink-0" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
