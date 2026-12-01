import React from 'react';

export const AmbientSky: React.FC<{ darkMode?: boolean }> = ({ darkMode = false }) => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Rich subtle multi-stop ambient depth */}
      <div
        className={`absolute inset-x-0 top-0 h-[420px] transition-colors duration-500 ${
          darkMode
            ? 'bg-gradient-to-b from-[#132240] via-[#0B1324]/80 to-transparent'
            : 'bg-gradient-to-b from-[#E4ECF8] via-[#F3F6FB]/75 to-transparent'
        }`}
      />
      <div
        className={`absolute -top-28 -right-24 w-[420px] h-[420px] rounded-full blur-3xl ${
          darkMode ? 'bg-[#0D9488]/18' : 'bg-[#0D9488]/12'
        }`}
      />
      <div
        className={`absolute top-40 -left-24 w-[360px] h-[360px] rounded-full blur-3xl ${
          darkMode ? 'bg-[#D97706]/12' : 'bg-[#F59E0B]/12'
        }`}
      />
    </div>
  );
};
