import React from 'react';

export const AmbientSky: React.FC<{ darkMode?: boolean }> = ({ darkMode = false }) => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Warm classical parchment / deep study wash */}
      <div
        className={`absolute inset-x-0 top-0 h-[380px] transition-colors duration-500 ${
          darkMode
            ? 'bg-gradient-to-b from-[#122038] via-[#0B1324]/85 to-transparent'
            : 'bg-gradient-to-b from-[#EFE9DC]/80 via-[#F8F5EE]/75 to-transparent'
        }`}
      />
      <div
        className={`absolute -top-24 -right-20 w-[380px] h-[380px] rounded-full blur-3xl ${
          darkMode ? 'bg-[#B8862B]/10' : 'bg-[#C9972C]/10'
        }`}
      />
    </div>
  );
};
