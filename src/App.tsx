import React, { useState } from "react";
import {
  AlertTriangle,
  FlaskConical,
  Music,
  Settings,
  ShieldCheck,
  Sparkles,
  Wifi,
  WifiOff,
  Wrench,
  X,
} from "lucide-react";
import {
  AppDestination,
  ConnectionMode,
  MainTab,
  SAFETY_MESSAGES,
} from "./models/types";
import { MahzProvider, useMahz } from "./state/useMahzStore";
import { SplashScreen } from "./screens/SplashScreen";
import { IntroAnimationScreen } from "./screens/IntroAnimationScreen";
import {
  ChannelCalibrationScreen,
  ConnectionScreen,
  VehicleModelScreen,
  VehiclePickScreen,
} from "./screens/OnboardingScreens";
import { EffectsTab } from "./screens/EffectsTab";
import { BuilderTab } from "./screens/BuilderTab";
import { MusicTab } from "./screens/MusicTab";
import { SettingsTab } from "./screens/SettingsTab";
import { VehicleStage } from "./components/VehicleStage";
import { CockpitCard, PulsingDot } from "./components/CockpitPrimitives";

const NAV_ITEMS: { id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: MainTab.EFFECTS, label: "افکت‌ها", icon: Sparkles },
  { id: MainTab.BUILDER, label: "شخصی‌سازی", icon: Wrench },
  { id: MainTab.MUSIC, label: "موزیک", icon: Music },
  { id: MainTab.SETTINGS, label: "تنظیمات", icon: Settings },
];

const MainShell: React.FC = () => {
  const {
    activeTab,
    connectionMode,
    demoMode,
    lastLatencyMs,
    settings,
    activeEffectName,
    lampState,
    showroomLight,
    pendingMusicConflict,
    selectTab,
    toggleDemoModeFromMain,
    toggleManualChannel,
    selectCarModel,
    selectBikeModel,
    selectCarBodyColor,
    selectBikePaintId,
    setShowroomHeadlightMode,
    toggleShowroomFogLight,
    toggleShowroomBrakeLight,
    toggleShowroomReverseLight,
    toggleShowroomWheelsSpin,
    toggleShowroomAutoRotate,
    setShowroomEnv,
    setShowroomCamera,
    triggerShowroomFlash,
    triggerShowroomWelcomeShow,
    confirmPendingMusicConflict,
    dismissPendingMusicConflict,
  } = useMahz();

  const [safetyModal, setSafetyModal] = useState<{ title: string; body: string } | null>(null);
  const [rememberAutoStop, setRememberAutoStop] = useState(false);

  const openSafetyMessage = () => {
    const pick = SAFETY_MESSAGES[Math.floor(Math.random() * SAFETY_MESSAGES.length)];
    setSafetyModal(pick);
  };

  const activeEffectLabel =
    activeEffectName === "__composer__"
      ? "افکت ترکیبی"
      : activeEffectName === "__preview__"
      ? "پیش‌نمایش"
      : activeEffectName === "__handshake__"
      ? "خوش‌آمد"
      : activeEffectName;

  const statusColor = demoMode
    ? "#FFB020"
    : connectionMode === ConnectionMode.ONLINE
    ? "#22C55E"
    : connectionMode === ConnectionMode.CHECKING
    ? "#38BDF8"
    : "#EF4444";

  const statusText = demoMode
    ? "آزمایشی"
    : connectionMode === ConnectionMode.ONLINE
    ? lastLatencyMs
      ? `${lastLatencyMs}ms`
      : "متصل"
    : connectionMode === ConnectionMode.CHECKING
    ? "بررسی…"
    : "قطع";

  return (
    <div className="h-full flex cockpit-bg">
      {/* Side rail on wide screens (>= 700px) */}
      <aside className="hidden md:flex flex-col items-center justify-between w-[84px] py-4 px-2 border-l border-[var(--outline)] bg-[var(--dock-surface)] shrink-0">
        <button
          type="button"
          onClick={openSafetyMessage}
          className="font-latin text-xs font-bold tracking-[0.2em] text-[#38BDF8] py-2 cursor-pointer"
          title="پیام ایمنی Mahz"
        >
          MAHZ
        </button>

        <nav className="flex flex-col gap-2.5 w-full">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className="w-full py-2.5 px-1 rounded-2xl flex flex-col items-center gap-1 transition cursor-pointer"
                style={{
                  backgroundColor: active ? "rgba(56,189,248,0.18)" : "transparent",
                  color: active ? "#38BDF8" : "var(--muted)",
                }}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-bold">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={toggleDemoModeFromMain}
          title="تغییر حالت آزمایشی / واقعی"
          className="w-10 h-10 rounded-full flex items-center justify-center border cursor-pointer"
          style={{
            borderColor: `${statusColor}80`,
            backgroundColor: `${statusColor}1A`,
            color: statusColor,
          }}
        >
          {demoMode ? (
            <FlaskConical className="w-4 h-4" />
          ) : connectionMode === ConnectionMode.ONLINE ? (
            <Wifi className="w-4 h-4" />
          ) : (
            <WifiOff className="w-4 h-4" />
          )}
        </button>
      </aside>

      {/* Main content area */}
      <div className="flex-1 min-w-0 flex flex-col h-full">
        {/* Top bar */}
        <header className="shrink-0 px-4 py-2.5 flex items-center justify-between gap-3 border-b border-[var(--outline-subtle)]">
          <button
            type="button"
            onClick={openSafetyMessage}
            className="flex items-center gap-2 cursor-pointer"
          >
            <img
              src="/images/road_hunter_icon.png"
              alt="شکارچی جاده"
              className="w-8 h-8 rounded-xl object-cover border border-white/10"
            />
            <div className="text-right leading-tight">
              <span className="font-latin text-sm font-bold tracking-[0.18em] text-[#38BDF8] block">
                MAHZ
              </span>
              <span className="text-[10px] block" style={{ color: "var(--muted)" }}>
                شکارچی جاده
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={toggleDemoModeFromMain}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-bold cursor-pointer"
            style={{
              backgroundColor: `${statusColor}1F`,
              borderColor: `${statusColor}70`,
              color: statusColor,
            }}
          >
            <PulsingDot color={statusColor} animate={connectionMode === ConnectionMode.CHECKING} size={6} />
            <span className={connectionMode === ConnectionMode.ONLINE && !demoMode ? "font-latin" : ""}>
              {statusText}
            </span>
          </button>
        </header>

        {/* Scrollable body (stage + tab content) */}
        <main className="flex-1 overflow-y-auto px-3.5 pt-3 pb-24 md:pb-6">
          <div className="max-w-3xl mx-auto space-y-3.5">
            <VehicleStage
              vehicleType={settings.vehicleType}
              carModel={settings.carModel}
              bikeModel={settings.bikeModel}
              carBodyColor={settings.carBodyColor}
              bikePaintId={settings.bikePaintId}
              turnSignalColor={settings.turnSignalColor}
              signalPositions={settings.signalPositions}
              showroomLight={showroomLight}
              channel0Name={settings.channel0Name}
              channel1Name={settings.channel1Name}
              lamp0On={lampState.lamp0On}
              lamp1On={lampState.lamp1On}
              activeEffectLabel={activeEffectLabel}
              compact={activeTab === MainTab.MUSIC}
              onSelectCarModel={selectCarModel}
              onSelectBikeModel={selectBikeModel}
              onSelectCarBodyColor={selectCarBodyColor}
              onSelectBikePaintId={selectBikePaintId}
              onToggleChannel={toggleManualChannel}
              onHeadModeChange={setShowroomHeadlightMode}
              onToggleFog={toggleShowroomFogLight}
              onToggleBrake={toggleShowroomBrakeLight}
              onToggleReverse={toggleShowroomReverseLight}
              onToggleDrive={toggleShowroomWheelsSpin}
              onToggleAutoRotate={toggleShowroomAutoRotate}
              onEnvChange={setShowroomEnv}
              onCameraChange={setShowroomCamera}
              onFlash={triggerShowroomFlash}
              onWelcomeShow={triggerShowroomWelcomeShow}
            />

            <div className="animate-mahz-enter" key={activeTab}>
              {activeTab === MainTab.EFFECTS && <EffectsTab />}
              {activeTab === MainTab.BUILDER && <BuilderTab />}
              {activeTab === MainTab.MUSIC && <MusicTab />}
              {activeTab === MainTab.SETTINGS && <SettingsTab />}
            </div>
          </div>
        </main>
      </div>

      {/* Floating Bottom Dock on mobile (< 700px) */}
      <nav className="md:hidden fixed bottom-3 left-3 right-3 z-30 cockpit-dock rounded-[22px] p-1.5 flex items-center justify-around gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTab(item.id)}
              className="flex-1 py-2 rounded-2xl flex flex-col items-center gap-0.5 transition cursor-pointer"
              style={{
                backgroundColor: active ? "rgba(56,189,248,0.2)" : "transparent",
                color: active ? "#38BDF8" : "var(--muted)",
              }}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Safety Message Modal */}
      {safetyModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <CockpitCard className="w-full max-w-sm space-y-3" accentGlow="#38BDF8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#38BDF8]">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="text-sm font-bold">{safetyModal.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSafetyModal(null)}
                className="text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
              {safetyModal.body}
            </p>
            <button
              type="button"
              onClick={() => setSafetyModal(null)}
              className="w-full py-2.5 rounded-xl bg-[#38BDF8] text-[#06151C] text-xs font-bold cursor-pointer"
            >
              باشه، حواسم هست
            </button>
          </CockpitCard>
        </div>
      )}

      {/* Music vs Effect Conflict Modal */}
      {pendingMusicConflict && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <CockpitCard className="w-full max-w-sm space-y-3" accentGlow="#FFB020">
            <div className="flex items-center gap-2 text-[#FFB020]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-sm font-bold">
                {pendingMusicConflict.isEffectRunning
                  ? "توقف افکت فعال؟"
                  : "توقف موزیک در حال پخش؟"}
              </h3>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
              {pendingMusicConflict.isEffectRunning
                ? `هم‌اکنون «${pendingMusicConflict.trackTitle}» فعال است. برای «${pendingMusicConflict.actionLabel}» متوقف شود؟`
                : `موزیک «${pendingMusicConflict.trackTitle || "فعلی"}» در حال پخش است. برای اجرای «${pendingMusicConflict.actionLabel}» متوقف شود؟`}
            </p>
            <label className="flex items-center gap-2 text-[11px] cursor-pointer" style={{ color: "var(--muted)" }}>
              <input
                type="checkbox"
                checked={rememberAutoStop}
                onChange={(e) => setRememberAutoStop(e.target.checked)}
                className="accent-[#FFB020]"
              />
              <span>دفعه بعد بدون سؤال متوقف کن</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  confirmPendingMusicConflict(rememberAutoStop);
                  setRememberAutoStop(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#FFB020] text-[#1A1002] text-xs font-bold cursor-pointer"
              >
                بله، ادامه بده
              </button>
              <button
                type="button"
                onClick={() => {
                  dismissPendingMusicConflict();
                  setRememberAutoStop(false);
                }}
                className="px-4 py-2.5 rounded-xl border border-[var(--outline)] text-xs font-bold cursor-pointer"
                style={{ color: "var(--text)" }}
              >
                انصراف
              </button>
            </div>
          </CockpitCard>
        </div>
      )}
    </div>
  );
};

const MahzRouter: React.FC = () => {
  const { destination, snackbarMessage, clearSnackbar, skipSplash, finishIntro } = useMahz();

  return (
    <div className="h-full w-full relative overflow-hidden">
      {destination === AppDestination.SPLASH && <SplashScreen onSkip={skipSplash} />}
      {destination === AppDestination.CONNECT && <ConnectionScreen />}
      {destination === AppDestination.VEHICLE_PICK && <VehiclePickScreen />}
      {destination === AppDestination.VEHICLE_MODEL && <VehicleModelScreen />}
      {destination === AppDestination.CHANNEL_NAME && <ChannelCalibrationScreen />}
      {destination === AppDestination.INTRO && <IntroAnimationScreen onFinish={finishIntro} />}
      {destination === AppDestination.MAIN && <MainShell />}

      {/* Snackbar Toast */}
      {snackbarMessage && (
        <div
          onClick={clearSnackbar}
          className="fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#101623]/95 border border-[#38BDF8]/50 text-white text-xs font-bold shadow-2xl backdrop-blur-md max-w-[92vw] text-center cursor-pointer animate-mahz-enter"
        >
          {snackbarMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <MahzProvider>
      <MahzRouter />
    </MahzProvider>
  );
}
