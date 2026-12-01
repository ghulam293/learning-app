import React, { useEffect, useState } from 'react';
import { GameId, GradeTier, OutfitId } from '../types';
import { WordBubblesGame } from './games/WordBubblesGame';
import { DhowSentenceGame } from './games/DhowSentenceGame';
import { PhonicsPopGame } from './games/PhonicsPopGame';
import { playTap, speakText } from '../utils/sound';

interface PlayZoneProps {
  tier: GradeTier;
  outfit: OutfitId;
  darkMode: boolean;
  showArabic: boolean;
  onCompleteGame: (gameId: GameId) => void;
  onEarnStars: (amount: number, reason: string) => void;
}

export const PlayZone: React.FC<PlayZoneProps> = ({
  tier,
  outfit,
  darkMode,
  showArabic,
  onCompleteGame,
  onEarnStars,
}) => {
  const [activeGame, setActiveGame] = useState<GameId>('bubbles');

  useEffect(() => {
    setActiveGame('bubbles');
  }, [tier]);

  const thirdGameMeta =
    tier === 'little'
      ? {
          title: 'Phonics Pop',
          subtitle: 'Hear sound & pop orb',
          emoji: '🔊',
          tag: 'KG1 – Gr 2',
        }
      : tier === 'junior'
      ? {
          title: 'Blend Pop',
          subtitle: 'Pop tricky blends',
          emoji: '✨',
          tag: 'Gr 3 – 6',
        }
      : {
          title: 'Synonym Pop',
          subtitle: 'Academic exam words',
          emoji: '🎯',
          tag: 'Exam Prep',
        };

  const games: {
    id: GameId;
    title: string;
    subtitle: string;
    emoji: string;
    tag: string;
    accent: string;
  }[] = [
    {
      id: 'bubbles',
      title: 'Word Bubbles',
      subtitle: 'Pop matching floating pairs',
      emoji: '🫧',
      tag: 'All Grades',
      accent: '#1FA2A6',
    },
    {
      id: 'dhow',
      title: 'Dhow Builder',
      subtitle: 'Order crates to sail!',
      emoji: '⛵',
      tag: 'Grammar',
      accent: '#E05A47',
    },
    {
      id: 'phonics',
      ...thirdGameMeta,
      accent: '#F5B041',
    },
  ];

  return (
    <div className="space-y-5">
      {/* 3 Color-Coded Classic Mini-Game Selector Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {games.map((game) => {
          const isActive = activeGame === game.id;
          const activeGrad =
            game.id === 'bubbles'
              ? 'bg-gradient-to-r from-[#0F766E] to-[#14B8A6] border-[#0F766E] text-white shadow-md'
              : game.id === 'dhow'
              ? 'bg-gradient-to-r from-[#162D59] to-[#234685] border-[#162D59] text-white shadow-md'
              : 'bg-gradient-to-r from-[#D97706] to-[#F59E0B] border-[#D97706] text-white shadow-md';

          return (
            <button
              key={game.id}
              type="button"
              onClick={() => {
                playTap();
                if (tier === 'little') speakText(game.title);
                setActiveGame(game.id);
              }}
              className={`spring-btn relative rounded-2xl p-2.5 sm:p-4 border text-left flex flex-col justify-between cursor-pointer ${
                isActive
                  ? activeGrad
                  : darkMode
                  ? 'bg-[#152036] border-slate-700 text-slate-200 hover:border-slate-500'
                  : 'bg-white border-[#DCE4F0] text-[#0F172A] shadow-classic hover:border-[#162D59]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 w-full">
                <span className="text-xl sm:text-3xl">{game.emoji}</span>
                <span
                  className={`hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : darkMode
                      ? 'bg-slate-800 text-slate-300'
                      : 'bg-[#EFF6FF] text-[#162D59]'
                  }`}
                >
                  {game.tag}
                </span>
              </div>
              <div className="mt-1.5 sm:mt-2">
                <div className="font-extrabold text-xs sm:text-base leading-tight">
                  {game.title}
                </div>
                <div
                  className={`hidden sm:block text-xs mt-0.5 ${
                    isActive ? 'text-white/90' : darkMode ? 'text-slate-400' : 'text-[#64748B]'
                  }`}
                >
                  {game.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Mini-Game Stage */}
      {activeGame === 'bubbles' && (
        <WordBubblesGame
          tier={tier}
          outfit={outfit}
          darkMode={darkMode}
          showArabic={showArabic}
          onCompleteGame={() => onCompleteGame('bubbles')}
          onEarnStars={onEarnStars}
        />
      )}
      {activeGame === 'dhow' && (
        <DhowSentenceGame
          tier={tier}
          outfit={outfit}
          darkMode={darkMode}
          onCompleteGame={() => onCompleteGame('dhow')}
          onEarnStars={onEarnStars}
        />
      )}
      {activeGame === 'phonics' && (
        <PhonicsPopGame
          tier={tier}
          outfit={outfit}
          darkMode={darkMode}
          onCompleteGame={() => onCompleteGame('phonics')}
          onEarnStars={onEarnStars}
        />
      )}
    </div>
  );
};
