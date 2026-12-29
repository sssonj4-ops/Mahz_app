import React, { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Bike,
  Car,
  Check,
  Grid,
  Lightbulb,
  Monitor,
  Moon,
  Music,
  Palette,
  RotateCcw,
  Save,
  Sun,
  Wifi,
} from "lucide-react";
import {
  ALL_SIGNAL_POSITIONS,
  BIKE_MODEL_LIST,
  BIKE_MODEL_META,
  CAR_MODEL_LIST,
  CAR_MODEL_META,
  EFFECTS_LAYOUT_META,
  EffectsLayoutStyle,
  SIGNAL_POSITION_LABELS,
  SignalPosition,
  THEME_MODE_LABELS,
  TURN_SIGNAL_COLORS,
  ThemeMode,
  TurnSignalColor,
  VehicleType,
} from "../models/types";
import { useMahz } from "../state/useMahzStore";
import { CockpitCard, CockpitSectionTitle } from "../components/CockpitPrimitives";
import { ShowroomLightAndCameraPanel } from "../components/VehicleStage";

export const SettingsTab: React.FC = () => {
  const {
    settings,
    demoMode,
    wifiSaveState,
    showroomLight,
    saveDeviceIp,
    saveWifiApSettings,
    toggleDemoModeFromMain,
    setAutoStopMusicOnEffect,
    setEffectsLayoutStyle,
    setThemeMode,
    selectTurnSignalColor,
    setSignalPositions,
    toggleSignalPosition,
    setSwapChannels,
    updateVehicleAndChannels,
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
    resetSetup,
  } = useMahz();

  const [ipField, setIpField] = useState(settings.deviceIp);
  const [ssidField, setSsidField] = useState(settings.wifiSsid);
  const [passField, setPassField] = useState(settings.wifiPassword);
  const [maxUsersField, setMaxUsersField] = useState(settings.wifiMaxUsers);

  const [vehicleChoice, setVehicleChoice] = useState(settings.vehicleType);
  const [carChoice, setCarChoice] = useState(settings.carModel);
  const [bikeChoice, setBikeChoice] = useState(settings.bikeModel);
  const [ch0Field, setCh0Field] = useState(settings.channel0Name);
  const [ch1Field, setCh1Field] = useState(settings.channel1Name);
  const [showResetModal, setShowResetModal] = useState(false);

  useEffect(() => {
    setVehicleChoice(settings.vehicleType);
    setCarChoice(settings.carModel);
    setBikeChoice(settings.bikeModel);
    setCh0Field(settings.channel0Name);
    setCh1Field(settings.channel1Name);
  }, [
    settings.vehicleType,
    settings.carModel,
    settings.bikeModel,
    settings.channel0Name,
    settings.channel1Name,
  ]);

  const hasPendingVehicleChanges =
    vehicleChoice !== settings.vehicleType ||
    carChoice !== settings.carModel ||
    bikeChoice !== settings.bikeModel ||
    ch0Field.trim() !== settings.channel0Name ||
    ch1Field.trim() !== settings.channel1Name;

  return (
    <div className="space-y-3 pb-6">
      {/* Connection & ESP-07 IP */}
      <CockpitCard className="space-y-3">
        <CockpitSectionTitle
          title="اتصال و کیت ESP-07"
          icon={<Wifi className="w-4 h-4" />}
          tint="#38BDF8"
        />

        <div className="flex items-center justify-between gap-2 rounded-xl p-2.5 bg-[var(--surface-elevated)] border border-[var(--outline)]">
          <div className="min-w-0">
            <span className="text-xs font-bold block" style={{ color: "var(--text)" }}>
              حالت آزمایشی (Demo)
            </span>
            <span className="text-[11px] block" style={{ color: "var(--muted)" }}>
              {demoMode
                ? "شبیه‌سازی بدون سخت‌افزار فعال است"
                : "ارتباط واقعی با کیت برقرار است"}
            </span>
          </div>
          <input
            type="checkbox"
            checked={demoMode}
            onChange={toggleDemoModeFromMain}
            className="w-4 h-4 accent-[#FFB020] cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            dir="ltr"
            value={ipField}
            onChange={(e) => setIpField(e.target.value)}
            placeholder="192.168.4.1"
            className="font-latin flex-1 px-3 py-2 rounded-xl border text-xs bg-[var(--bg)] border-[var(--outline)] outline-none"
            style={{ color: "var(--text)" }}
          />
          <button
            type="button"
            onClick={() => saveDeviceIp(ipField)}
            className="px-4 py-2 rounded-xl bg-[#38BDF8] text-[#06151C] text-xs font-bold cursor-pointer"
          >
            بررسی IP
          </button>
        </div>

        {/* Wi-Fi AP Settings */}
        <div className="pt-2 border-t border-[var(--outline)] space-y-2">
          <span className="text-xs font-bold block" style={{ color: "var(--muted)" }}>
            تنظیمات وای‌فای داخلی کیت (AP)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              dir="ltr"
              value={ssidField}
              onChange={(e) => setSsidField(e.target.value)}
              placeholder="SSID (مثلاً MAHZ-KIT)"
              className="font-latin px-3 py-2 rounded-xl border text-xs bg-[var(--bg)] border-[var(--outline)] outline-none"
              style={{ color: "var(--text)" }}
            />
            <input
              type="password"
              dir="ltr"
              value={passField}
              onChange={(e) => setPassField(e.target.value)}
              placeholder="رمز عبور (اختیاری / حداقل ۸)"
              className="font-latin px-3 py-2 rounded-xl border text-xs bg-[var(--bg)] border-[var(--outline)] outline-none"
              style={{ color: "var(--text)" }}
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs flex items-center gap-2" style={{ color: "var(--muted)" }}>
              <span>حداکثر کاربر:</span>
              <select
                value={maxUsersField}
                onChange={(e) => setMaxUsersField(Number(e.target.value))}
                className="font-latin px-2 py-1 rounded-lg border bg-[var(--bg)] border-[var(--outline)] text-xs"
                style={{ color: "var(--text)" }}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              disabled={wifiSaveState.kind === "saving"}
              onClick={() => saveWifiApSettings(ssidField, passField, maxUsersField)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFB020] text-[#1A1002] text-xs font-bold disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{wifiSaveState.kind === "saving" ? "در حال ارسال…" : "ذخیره روی کیت"}</span>
            </button>
          </div>
          {wifiSaveState.kind === "success" && (
            <p className="text-[11px] text-[#22C55E]">{wifiSaveState.message}</p>
          )}
          {wifiSaveState.kind === "error" && (
            <p className="text-[11px] text-[#EF4444]">{wifiSaveState.message}</p>
          )}
        </div>
      </CockpitCard>

      {/* Vehicle, Model, Signal color/positions & Channels */}
      <CockpitCard className="space-y-3">
        <CockpitSectionTitle
          title="وسیله نقلیه و کانال‌ها"
          icon={vehicleChoice === VehicleType.BIKE ? <Bike className="w-4 h-4" /> : <Car className="w-4 h-4" />}
          tint="#FFB020"
        />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setVehicleChoice(VehicleType.CAR)}
            className="py-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor:
                vehicleChoice === VehicleType.CAR ? "rgba(56,189,248,0.18)" : "var(--surface-elevated)",
              borderColor: vehicleChoice === VehicleType.CAR ? "#38BDF8" : "var(--outline)",
              color: vehicleChoice === VehicleType.CAR ? "#38BDF8" : "var(--muted)",
            }}
          >
            <Car className="w-4 h-4" />
            <span>ماشین</span>
          </button>
          <button
            type="button"
            onClick={() => setVehicleChoice(VehicleType.BIKE)}
            className="py-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor:
                vehicleChoice === VehicleType.BIKE ? "rgba(255,176,32,0.18)" : "var(--surface-elevated)",
              borderColor: vehicleChoice === VehicleType.BIKE ? "#FFB020" : "var(--outline)",
              color: vehicleChoice === VehicleType.BIKE ? "#FFB020" : "var(--muted)",
            }}
          >
            <Bike className="w-4 h-4" />
            <span>موتور</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {vehicleChoice === VehicleType.CAR
            ? CAR_MODEL_LIST.map((m) => {
                const selected = m === carChoice;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCarChoice(m)}
                    className="px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer"
                    style={{
                      backgroundColor: selected ? "rgba(56,189,248,0.18)" : "var(--surface-elevated)",
                      borderColor: selected ? "#38BDF8" : "var(--outline)",
                      color: selected ? "#38BDF8" : "var(--muted)",
                    }}
                  >
                    {CAR_MODEL_META[m].shortLabelFa}
                  </button>
                );
              })
            : BIKE_MODEL_LIST.map((m) => {
                const selected = m === bikeChoice;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setBikeChoice(m)}
                    className="px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer"
                    style={{
                      backgroundColor: selected ? "rgba(255,176,32,0.18)" : "var(--surface-elevated)",
                      borderColor: selected ? "#FFB020" : "var(--outline)",
                      color: selected ? "#FFB020" : "var(--muted)",
                    }}
                  >
                    {BIKE_MODEL_META[m].shortLabelFa}
                  </button>
                );
              })}
        </div>

        {/* Turn signal color */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold block" style={{ color: "var(--muted)" }}>
            رنگ راهنما در نمایشگاه سه‌بعدی
          </span>
          <div className="grid grid-cols-2 gap-2">
            {([TurnSignalColor.YELLOW, TurnSignalColor.WHITE] as TurnSignalColor[]).map((col) => {
              const meta = TURN_SIGNAL_COLORS[col];
              const selected = settings.turnSignalColor === col;
              return (
                <button
                  key={col}
                  type="button"
                  onClick={() => selectTurnSignalColor(col)}
                  className="py-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: selected ? "rgba(255,176,32,0.16)" : "var(--surface-elevated)",
                    borderColor: selected ? "#FFB020" : "var(--outline)",
                    color: "var(--text)",
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/25"
                    style={{ backgroundColor: meta.hex }}
                  />
                  <span>{meta.labelFa}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Signal positions */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold block" style={{ color: "var(--muted)" }}>
            محل پخش افکت راهنما
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {ALL_SIGNAL_POSITIONS.map((pos) => {
              const selected = settings.signalPositions.includes(pos);
              return (
                <button
                  key={pos}
                  type="button"
                  onClick={() => toggleSignalPosition(pos)}
                  className="px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: selected ? "rgba(255,176,32,0.18)" : "var(--surface-elevated)",
                    borderColor: selected ? "#FFB020" : "var(--outline)",
                    color: selected ? "#FFB020" : "var(--muted)",
                  }}
                >
                  {selected && <Check className="w-3.5 h-3.5" />}
                  <span>{SIGNAL_POSITION_LABELS[pos]}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSignalPositions([...ALL_SIGNAL_POSITIONS])}
              className="px-2.5 py-1.5 rounded-xl border border-[var(--outline)] text-[11px] cursor-pointer"
              style={{ color: "var(--muted)" }}
            >
              همه
            </button>
            <button
              type="button"
              onClick={() => setSignalPositions([SignalPosition.REAR])}
              className="px-2.5 py-1.5 rounded-xl border border-[var(--outline)] text-[11px] cursor-pointer"
              style={{ color: "var(--muted)" }}
            >
              فقط عقب
            </button>
          </div>
        </div>

        {/* Channel names */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] block mb-1" style={{ color: "var(--muted)" }}>
              {settings.swapChannels ? "کانال چپ (خروجی ۲)" : "کانال چپ (خروجی ۱)"}
            </label>
            <input
              type="text"
              value={ch0Field}
              onChange={(e) => setCh0Field(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-xs bg-[var(--bg)] border-[var(--outline)] outline-none"
              style={{ color: "var(--text)" }}
            />
          </div>
          <div>
            <label className="text-[10px] block mb-1" style={{ color: "var(--muted)" }}>
              {settings.swapChannels ? "کانال راست (خروجی ۱)" : "کانال راست (خروجی ۲)"}
            </label>
            <input
              type="text"
              value={ch1Field}
              onChange={(e) => setCh1Field(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-xs bg-[var(--bg)] border-[var(--outline)] outline-none"
              style={{ color: "var(--text)" }}
            />
          </div>
        </div>

        <label className="flex items-center justify-between gap-2 py-1 cursor-pointer">
          <div className="flex items-center gap-2 min-w-0">
            <ArrowLeftRight
              className="w-4 h-4 shrink-0"
              style={{ color: settings.swapChannels ? "#FFB020" : "#38BDF8" }}
            />
            <div className="min-w-0">
              <span className="text-xs font-bold block" style={{ color: "var(--text)" }}>
                جابه‌جایی چراغ چپ و راست
              </span>
              <span className="text-[10px] block" style={{ color: "var(--muted)" }}>
                اگر خروجی‌ها برعکس سیم‌کشی شده‌اند فعال کنید
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.swapChannels}
            onChange={(e) => setSwapChannels(e.target.checked)}
            className="w-4 h-4 accent-[#FFB020]"
          />
        </label>

        {hasPendingVehicleChanges && (
          <div className="rounded-xl p-2.5 bg-[#FFB020]/12 border border-[#FFB020]/45 text-[11px] text-[#FFD166]">
            تغییرات ذخیره نشده‌اند؛ برای اعمال روی نمایشگاه و کل برنامه دکمه «تأیید و ذخیره» را بزنید.
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              updateVehicleAndChannels(
                vehicleChoice,
                ch0Field,
                ch1Field,
                settings.swapChannels,
                carChoice,
                bikeChoice
              )
            }
            className="flex-1 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: hasPendingVehicleChanges ? "#FFB020" : "#38BDF8",
              color: hasPendingVehicleChanges ? "#1A1002" : "#06151C",
            }}
          >
            <Check className="w-4 h-4" />
            <span>{hasPendingVehicleChanges ? "تأیید و ذخیره تغییرات" : "ذخیره مشخصات"}</span>
          </button>
          {hasPendingVehicleChanges && (
            <button
              type="button"
              onClick={() => {
                setVehicleChoice(settings.vehicleType);
                setCarChoice(settings.carModel);
                setBikeChoice(settings.bikeModel);
                setCh0Field(settings.channel0Name);
                setCh1Field(settings.channel1Name);
              }}
              className="px-3.5 py-2.5 rounded-xl border border-[var(--outline)] text-xs font-bold cursor-pointer"
              style={{ color: "var(--text)" }}
            >
              انصراف
            </button>
          )}
        </div>
      </CockpitCard>

      {/* Showroom lights & camera panel */}
      <CockpitCard className="space-y-3">
        <CockpitSectionTitle
          title="چراغ‌ها و دوربین نمایشگاه"
          icon={<Lightbulb className="w-4 h-4" />}
          tint="#38BDF8"
        />
        <div className="rounded-2xl p-2.5 bg-[#070B12] border border-[#233047]">
          <ShowroomLightAndCameraPanel
            carModel={settings.carModel}
            showroomLight={showroomLight}
            isBikeMode={settings.vehicleType === VehicleType.BIKE}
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
        </div>
      </CockpitCard>

      {/* Music conflict behavior */}
      <CockpitCard>
        <CockpitSectionTitle
          title="رفتار موزیک و افکت‌ها"
          icon={<Music className="w-4 h-4" />}
          tint="#FFB020"
        />
        <label className="flex items-center justify-between gap-2 pt-3 cursor-pointer">
          <div className="min-w-0">
            <span className="text-xs font-bold block" style={{ color: "var(--text)" }}>
              توقف خودکار موزیک یا افکت قبلی
            </span>
            <span className="text-[11px] block" style={{ color: "var(--muted)" }}>
              {settings.autoStopMusicOnEffect
                ? "حالت قبلی بدون سؤال متوقف و حالت جدید اجرا می‌شود"
                : "هنگام جابه‌جایی بین موزیک و افکت پیام تأیید نمایش داده می‌شود"}
            </span>
          </div>
          <input
            type="checkbox"
            checked={settings.autoStopMusicOnEffect}
            onChange={(e) => setAutoStopMusicOnEffect(e.target.checked)}
            className="w-4 h-4 accent-[#FFB020] shrink-0"
          />
        </label>
      </CockpitCard>

      {/* Effects Layout Style */}
      <CockpitCard className="space-y-3">
        <CockpitSectionTitle
          title="سبک چیدمان افکت‌ها"
          icon={<Grid className="w-4 h-4" />}
          tint="#FFB020"
        />
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              EffectsLayoutStyle.DETAILED_LIST,
              EffectsLayoutStyle.CERAMIC_TILES,
              EffectsLayoutStyle.COMPACT_ROWS,
              EffectsLayoutStyle.GRID_3COL,
            ] as EffectsLayoutStyle[]
          ).map((style) => {
            const selected = settings.effectsLayoutStyle === style;
            const meta = EFFECTS_LAYOUT_META[style];
            return (
              <button
                key={style}
                type="button"
                onClick={() => setEffectsLayoutStyle(style)}
                className="p-3 rounded-2xl border text-right space-y-1 transition cursor-pointer"
                style={{
                  backgroundColor: selected
                    ? "rgba(56,189,248,0.14)"
                    : "var(--surface-elevated)",
                  borderColor: selected ? "#38BDF8" : "var(--outline)",
                }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="text-xs font-bold"
                    style={{ color: selected ? "#38BDF8" : "var(--text)" }}
                  >
                    {meta.labelFa}
                  </span>
                  {selected && <Check className="w-3.5 h-3.5 text-[#38BDF8]" />}
                </div>
                <p className="text-[10px] leading-relaxed" style={{ color: "var(--muted)" }}>
                  {meta.subtitleFa}
                </p>
              </button>
            );
          })}
        </div>
      </CockpitCard>

      {/* Theme Selector */}
      <CockpitCard className="space-y-3">
        <CockpitSectionTitle
          title="ظاهر برنامه"
          icon={<Palette className="w-4 h-4" />}
          tint="#38BDF8"
        />
        <div className="grid grid-cols-3 gap-2">
          {([ThemeMode.DARK, ThemeMode.LIGHT, ThemeMode.SYSTEM] as ThemeMode[]).map((mode) => {
            const selected = settings.themeMode === mode;
            const Icon =
              mode === ThemeMode.DARK ? Moon : mode === ThemeMode.LIGHT ? Sun : Monitor;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setThemeMode(mode)}
                className="py-2.5 px-2 rounded-xl border flex flex-col items-center gap-1 text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: selected
                    ? "rgba(56,189,248,0.16)"
                    : "var(--surface-elevated)",
                  borderColor: selected ? "#38BDF8" : "var(--outline)",
                  color: selected ? "#38BDF8" : "var(--muted)",
                }}
              >
                <Icon className="w-4 h-4" />
                <span>{THEME_MODE_LABELS[mode]}</span>
              </button>
            );
          })}
        </div>
      </CockpitCard>

      {/* Reset onboarding */}
      <button
        type="button"
        onClick={() => setShowResetModal(true)}
        className="w-full py-3 rounded-2xl border border-[#EF4444]/50 bg-[#EF4444]/10 text-[#EF4444] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" />
        <span>تنظیم مجدد کانال‌ها و وسیله</span>
      </button>

      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <CockpitCard className="w-full max-w-sm space-y-3">
            <h3 className="text-base font-bold" style={{ color: "var(--text)" }}>
              تنظیم مجدد
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
              آیا مطمئن هستید که می‌خواهید به صفحه انتخاب وسیله و نام‌گذاری کانال‌ها برگردید؟ افکت‌های ذخیره شده شما حفظ خواهند شد.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowResetModal(false);
                  resetSetup();
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#EF4444] text-white text-xs font-bold cursor-pointer"
              >
                بله، تنظیم مجدد
              </button>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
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
