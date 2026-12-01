import React from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { OutfitId } from '../types';
import { playTap, speakText } from '../utils/sound';

interface SalemMascotProps {
  outfit?: OutfitId;
  mood?: 'happy' | 'cheering' | 'thinking';
  size?: number;
  className?: string;
  floating?: boolean;
}

export const SalemMascot: React.FC<SalemMascotProps> = ({
  outfit = 'kuma',
  mood = 'happy',
  size = 96,
  className = '',
  floating = true,
}) => {
  return (
    <motion.div
      className={`relative inline-flex items-center justify-center select-none ${floating ? 'animate-float' : ''} ${className}`}
      animate={
        mood === 'cheering'
          ? { y: [0, -14, 0, -10, 0], rotate: [0, -5, 5, -3, 0], scale: [1, 1.08, 1] }
          : undefined
      }
      transition={{ duration: 0.9, ease: 'easeInOut' }}
      style={{ width: size, height: size }}
    >
      {/* Floating celebration sparkles when cheering */}
      {mood === 'cheering' && (
        <>
          <span className="absolute -top-2 -left-1 text-lg animate-twinkle pointer-events-none">✨</span>
          <span
            className="absolute -top-3 right-0 text-base animate-twinkle pointer-events-none"
            style={{ animationDelay: '0.4s' }}
          >
            ⭐
          </span>
        </>
      )}

      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_10px_14px_rgba(44,37,32,0.16)]"
      >
        {/* Soft aura glow */}
        <circle cx="60" cy="66" r="44" fill="#FFF4DC" opacity="0.72" />

        {/* Khareef Turquoise Cape behind body */}
        {outfit === 'khareef' && (
          <path
            d="M32 78 C20 92, 24 112, 38 112 L82 112 C96 112, 100 92, 88 78 Z"
            fill="#1FA2A6"
            stroke="#137C80"
            strokeWidth="2.5"
          />
        )}

        {/* Long graceful Arabian Oryx horns */}
        <path
          d="M46 34 C42 20, 38 12, 34 6"
          stroke="#4A3B33"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M74 34 C78 20, 82 12, 86 6"
          stroke="#4A3B33"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Subtle horn rings */}
        <path d="M41 22 L45 20 M38 15 L42 13" stroke="#7A655B" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M79 22 L75 20 M82 15 L78 13" stroke="#7A655B" strokeWidth="1.6" strokeLinecap="round" />

        {/* Cute Oryx Ears */}
        <ellipse cx="34" cy="44" rx="11" ry="6" transform="rotate(-22 34 44)" fill="#FFFDF9" stroke="#3D312B" strokeWidth="2.5" />
        <ellipse cx="34" cy="44" rx="6" ry="3" transform="rotate(-22 34 44)" fill="#F7C2B6" />
        <ellipse cx="86" cy="44" rx="11" ry="6" transform="rotate(22 86 44)" fill="#FFFDF9" stroke="#3D312B" strokeWidth="2.5" />
        <ellipse cx="86" cy="44" rx="6" ry="3" transform="rotate(22 86 44)" fill="#F7C2B6" />

        {/* Body (White Dishdasha inspired cozy tunic) */}
        <path
          d="M36 82 C36 68, 84 68, 84 82 L88 108 C88 113, 32 113, 32 108 Z"
          fill="#FFFFFF"
          stroke="#3D312B"
          strokeWidth="2.6"
        />
        {/* Omani Tarboosh / Furakha tassel on collar */}
        <path d="M60 80 L60 95" stroke="#E05A47" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="60" cy="96" r="3" fill="#F5B041" />

        {/* Desert Explorer Scarf */}
        {outfit === 'explorer' && (
          <path
            d="M37 78 Q60 88 83 78 L80 87 Q60 95 40 87 Z"
            fill="#E05A47"
            stroke="#B63E2E"
            strokeWidth="2"
          />
        )}

        {/* Royal Gold Sash */}
        {outfit === 'royal' && (
          <path
            d="M42 80 L78 106"
            stroke="#F5B041"
            strokeWidth="6"
            strokeLinecap="round"
          />
        )}

        {/* Head */}
        <ellipse cx="60" cy="56" rx="26" ry="24" fill="#FFFDF9" stroke="#3D312B" strokeWidth="2.6" />

        {/* Arabian Oryx Distinctive Cheek/Eye Markings */}
        <path d="M42 50 Q45 61 48 64" stroke="#4A3B33" strokeWidth="4.2" strokeLinecap="round" opacity="0.22" />
        <path d="M78 50 Q75 61 72 64" stroke="#4A3B33" strokeWidth="4.2" strokeLinecap="round" opacity="0.22" />

        {/* Rosy Cheeks */}
        <ellipse cx="42" cy="62" rx="4.5" ry="2.8" fill="#F49A8B" opacity="0.65" />
        <ellipse cx="78" cy="62" rx="4.5" ry="2.8" fill="#F49A8B" opacity="0.65" />

        {/* Eyes */}
        {mood === 'cheering' ? (
          <>
            <path d="M45 54 Q49 48 53 54" stroke="#2C2520" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M67 54 Q71 48 75 54" stroke="#2C2520" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="49" cy="53" r="4.4" fill="#2C2520" />
            <circle cx="50.5" cy="51.5" r="1.5" fill="#FFFFFF" />
            <circle cx="71" cy="53" r="4.4" fill="#2C2520" />
            <circle cx="72.5" cy="51.5" r="1.5" fill="#FFFFFF" />
          </>
        )}

        {/* Cute Nose & Mouth */}
        <ellipse cx="60" cy="62" rx="5.5" ry="3.6" fill="#4A3B33" />
        {mood === 'thinking' ? (
          <circle cx="62" cy="70" r="2.6" fill="#E05A47" />
        ) : mood === 'cheering' ? (
          <path d="M52 67 Q60 77 68 67 Z" fill="#E05A47" stroke="#2C2520" strokeWidth="2" />
        ) : (
          <path d="M53 68 Q60 74 67 68" stroke="#2C2520" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        )}

        {/* OUTFIT HEADGEAR */}
        {outfit === 'kuma' && (
          <g>
            {/* Classic Omani Kuma Cap */}
            <path
              d="M44 37 C44 27, 76 27, 76 37 L74 42 C65 40, 55 40, 46 42 Z"
              fill="#1FA2A6"
              stroke="#2C2520"
              strokeWidth="2.2"
            />
            <circle cx="52" cy="35" r="2" fill="#F5B041" />
            <circle cx="60" cy="34" r="2.2" fill="#FFFFFF" />
            <circle cx="68" cy="35" r="2" fill="#F5B041" />
          </g>
        )}

        {outfit === 'explorer' && (
          <g>
            {/* Explorer Goggles on Forehead */}
            <rect x="42" y="34" width="36" height="9" rx="4.5" fill="#4A3B33" />
            <circle cx="51" cy="38.5" r="6" fill="#F5B041" stroke="#3D312B" strokeWidth="2.2" />
            <circle cx="69" cy="38.5" r="6" fill="#F5B041" stroke="#3D312B" strokeWidth="2.2" />
            <circle cx="51" cy="38.5" r="3" fill="#FFF7DF" />
            <circle cx="69" cy="38.5" r="3" fill="#FFF7DF" />
          </g>
        )}

        {outfit === 'royal' && (
          <g>
            {/* Festive Omani Mussar Turban */}
            <path
              d="M40 39 C40 24, 80 24, 80 39 C72 42, 48 42, 40 39 Z"
              fill="#E05A47"
              stroke="#2C2520"
              strokeWidth="2.2"
            />
            <path d="M44 34 Q60 28 76 34" stroke="#F5B041" strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="60" cy="33" r="3.8" fill="#F5B041" stroke="#FFF" strokeWidth="1.2" />
          </g>
        )}

        {outfit === 'khareef' && (
          <g>
            {/* Khareef Rain Drop Badge Headband */}
            <path
              d="M43 37 C46 28, 74 28, 77 37 Z"
              fill="#1FA2A6"
              stroke="#2C2520"
              strokeWidth="2.2"
            />
            <path d="M60 29 C63 33, 63 36, 60 36 C57 36, 57 33, 60 29 Z" fill="#FFF" />
          </g>
        )}

        {outfit === 'scholar' && (
          <g>
            {/* Smart Scholar Glasses + Graduation Cap */}
            <circle cx="49" cy="53" r="7.5" stroke="#F5B041" strokeWidth="2.4" fill="rgba(255,255,255,0.22)" />
            <circle cx="71" cy="53" r="7.5" stroke="#F5B041" strokeWidth="2.4" fill="rgba(255,255,255,0.22)" />
            <line x1="56.5" y1="53" x2="63.5" y2="53" stroke="#F5B041" strokeWidth="2.4" />
            <polygon points="60,22 82,31 60,39 38,31" fill="#2C2520" stroke="#F5B041" strokeWidth="1.6" />
            <line x1="78" y1="32" x2="80" y2="43" stroke="#F5B041" strokeWidth="2.2" />
            <circle cx="80" cy="44" r="2.3" fill="#F5B041" />
          </g>
        )}

        {/* Floating Little Hooves (Waving when cheering!) */}
        {mood === 'cheering' ? (
          <>
            <circle cx="28" cy="76" r="6" fill="#4A3B33" />
            <circle cx="92" cy="76" r="6" fill="#4A3B33" />
          </>
        ) : (
          <>
            <circle cx="34" cy="96" r="5.5" fill="#4A3B33" />
            <circle cx="86" cy="96" r="5.5" fill="#4A3B33" />
          </>
        )}
      </svg>
    </motion.div>
  );
};

export const SaraMascot: React.FC<{ size?: number; className?: string }> = ({
  size = 84,
  className = '',
}) => (
  <div
    className={`inline-flex items-center justify-center animate-float-slow select-none ${className}`}
    style={{ width: size, height: size }}
  >
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_10px_14px_rgba(224,90,71,0.18)]"
    >
      <circle cx="60" cy="64" r="44" fill="#FDE6DF" opacity="0.8" />
      {/* Traditional Omani Lihaf / Headscarf in Terracotta & Gold */}
      <path
        d="M28 60 C28 24, 92 24, 92 60 L96 104 C84 114, 36 114, 24 104 Z"
        fill="#E05A47"
        stroke="#2C2520"
        strokeWidth="2.6"
      />
      {/* Gold embroidered trim along headscarf */}
      <path
        d="M36 52 C38 30, 82 30, 84 52"
        stroke="#F5B041"
        strokeWidth="3.5"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      {/* Turquoise Omani dress detail */}
      <path d="M40 84 L80 84 L84 108 L36 108 Z" fill="#1FA2A6" stroke="#2C2520" strokeWidth="2.2" />
      <path d="M60 84 L60 108" stroke="#F5B041" strokeWidth="3" strokeDasharray="3 3" />

      {/* Face */}
      <circle cx="60" cy="58" r="22" fill="#F6D0B1" stroke="#2C2520" strokeWidth="2.4" />
      {/* Eyes */}
      <circle cx="51" cy="56" r="3.6" fill="#2C2520" />
      <circle cx="52.2" cy="54.8" r="1.2" fill="#FFF" />
      <circle cx="69" cy="56" r="3.6" fill="#2C2520" />
      <circle cx="70.2" cy="54.8" r="1.2" fill="#FFF" />
      {/* Cheeks */}
      <ellipse cx="45" cy="63" rx="3.8" ry="2.2" fill="#E05A47" opacity="0.45" />
      <ellipse cx="75" cy="63" rx="3.8" ry="2.2" fill="#E05A47" opacity="0.45" />
      {/* Warm Smile */}
      <path d="M53 66 Q60 72 67 66" stroke="#2C2520" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Gold forehead jewel */}
      <circle cx="60" cy="37" r="3.5" fill="#F5B041" stroke="#FFF" strokeWidth="1.2" />
    </svg>
  </div>
);

interface MascotCoachBannerProps {
  message: string;
  subMessage?: string;
  outfit: OutfitId;
  mood?: 'happy' | 'cheering' | 'thinking';
  darkMode?: boolean;
  speakOverride?: string;
}

export const MascotCoachBanner: React.FC<MascotCoachBannerProps> = ({
  message,
  subMessage,
  outfit,
  mood = 'happy',
  darkMode = false,
  speakOverride,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative flex items-center gap-3.5 px-4 py-3 rounded-2xl border border-l-4 transition-colors ${
        darkMode
          ? 'bg-[#1E293B] border-slate-700 border-l-[#C8922A] text-white'
          : 'bg-white border-[#E2E8F0] border-l-[#1B365D] text-[#1E293B] shadow-classic'
      }`}
    >
      <div className="shrink-0">
        <SalemMascot outfit={outfit} mood={mood} size={56} floating={false} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm sm:text-base leading-snug">{message}</p>
        {subMessage && (
          <p className={`text-xs sm:text-sm mt-0.5 ${darkMode ? 'text-slate-300' : 'text-[#64748B]'}`}>
            {subMessage}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => {
          playTap();
          speakText(speakOverride || message);
        }}
        aria-label="Listen to guide"
        className="spring-btn shrink-0 w-10 h-10 rounded-xl bg-[#0F766E] hover:bg-[#0B5D57] text-white flex items-center justify-center cursor-pointer"
      >
        <Volume2 className="w-4 h-4" />
      </button>
    </motion.div>
  );
};
