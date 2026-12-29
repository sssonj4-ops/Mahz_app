import React from "react";

export const SplashScreen: React.FC<{ onSkip: () => void }> = ({ onSkip }) => {
  return (
    <div
      onClick={onSkip}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center cursor-pointer select-none overflow-hidden"
      style={{
        background: "radial-gradient(circle at 50% 45%, #1C1E2D 0%, #090A0F 72%)",
      }}
    >
      {/* Glowing dual-tone ambient orb */}
      <div className="relative flex items-center justify-center mb-8">
        <div
          className="animate-mahz-orb w-56 h-56 rounded-full blur-3xl opacity-45 absolute"
          style={{
            background: "radial-gradient(circle at 35% 35%, #00E5FF 0%, #D80036 65%, transparent 100%)",
          }}
        />
        <img
          src="/images/road_hunter_icon.png"
          alt="شکارچی جاده"
          className="relative w-28 h-28 rounded-[28px] shadow-[0_0_50px_rgba(0,229,255,0.28)] border border-white/15 object-cover"
        />
      </div>

      <h1
        className="font-latin text-5xl font-bold tracking-[0.26em] mb-3 bg-clip-text text-transparent"
        style={{
          backgroundImage: "linear-gradient(90deg, #00F2FE 0%, #4FACFE 100%)",
          filter: "drop-shadow(0 0 18px rgba(0, 242, 254, 0.35))",
        }}
      >
        MAHZ
      </h1>
      <p className="text-base font-medium text-[#E0E6ED] tracking-wide mb-2">
        شکارچی جاده · برای خاص بودن
      </p>
      <p className="text-[11px] text-[#64748B] mt-6">
        برای ادامه صفحه را لمس کنید
      </p>
    </div>
  );
};
