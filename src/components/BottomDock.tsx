import React from 'react';
import { BarChart3, PlayCircle, Mic, Gamepad2, Sparkles } from 'lucide-react';
import { GradeTier, TabId } from '../types';
import { playTap, speakText } from '../utils/sound';

interface BottomDockProps {
  activeTab: TabId;
  tier: GradeTier;
  darkMode: boolean;
  onSelectTab: (tab: TabId) => void;
}

const TABS: {
  id: TabId;
  label: string;
  icon: React.FC<{ className?: string }>;
  activeColor: string;
  voiceLabel: string;
}[] = [
  {
    id: 'watch',
    label: 'Videos',
    icon: PlayCircle,
    activeColor: 'bg-[#162D59] text-white shadow-sm',
    voiceLabel: 'Video Courses and Lectures!',
  },
  {
    id: 'skills',
    label: '4 Skills',
    icon: Mic,
    activeColor: 'bg-[#0F766E] text-white shadow-sm',
    voiceLabel: 'Listening, Reading, Speaking, and Writing!',
  },
  {
    id: 'play',
    label: 'Games',
    icon: Gamepad2,
    activeColor: 'bg-[#2563EB] text-white shadow-sm',
    voiceLabel: 'Play Zone games!',
  },
  {
    id: 'quiz',
    label: 'Quiz',
    icon: Sparkles,
    activeColor: 'bg-[#D97706] text-white shadow-sm',
    voiceLabel: 'Quick Quiz!',
  },
  {
    id: 'journey',
    label: 'Report',
    icon: BarChart3,
    activeColor: 'bg-[#DC4C46] text-white shadow-sm',
    voiceLabel: 'My Learning Report and Oman Map!',
  },
];

export const BottomDock: React.FC<BottomDockProps> = ({
  activeTab,
  tier,
  darkMode,
  onSelectTab,
}) => {
  return (
    <nav
      aria-label="Mobile learning navigation"
      className={`sm:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-xl px-1.5 pt-1.5 safe-bottom shadow-dock ${
        darkMode
          ? 'bg-[#0B1324]/95 border-slate-800'
          : 'bg-white/95 border-[#DCE4F0]'
      }`}
    >
      <div className="flex items-center justify-between gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playTap();
                if (tier === 'little') {
                  speakText(tab.voiceLabel);
                }
                onSelectTab(tab.id);
              }}
              className={`flex-1 min-h-[50px] rounded-xl py-1.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all ${
                isActive
                  ? tab.activeColor
                  : darkMode
                  ? 'text-slate-400 hover:text-white'
                  : 'text-[#475569] hover:bg-[#F1F5F9]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="font-bold text-[10px] leading-none">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
