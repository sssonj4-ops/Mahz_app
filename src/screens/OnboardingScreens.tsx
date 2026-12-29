import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Car,
  Check,
  Lightbulb,
  Loader2,
  Play,
  RefreshCw,
  Wifi,
  WifiOff,
  ArrowLeftRight,
} from "lucide-react";
import {
  BIKE_MODEL_LIST,
  BIKE_MODEL_META,
  CAR_MODEL_LIST,
  CAR_MODEL_META,
  ConnectionMode,
  VehicleType,
} from "../models/types";
import { useMahz } from "../state/useMahzStore";
import { CockpitCard, PulsingDot } from "../components/CockpitPrimitives";
import { OfflineCarRunnerGame } from "../components/OfflineCarRunnerGame";
import { Showroom3DView } from "../components/Showroom3DView";

const OnboardingStepper: React.FC<{
  activeStep: number;
  onSelectStep: (idx: number) => void;
}> = ({ activeStep, onSelectStep }) => {
  const steps = ["انتخاب وسیله", "انتخاب مدل", "تنظیم کانال‌ها"];
  return (
    <div className="w-full max-w-md mx-auto flex items-center justify-between gap-2 pt-3 pb-1">
      {steps.map((label, idx) => {
        const done = idx < activeStep;
        const current = idx === activeStep;
        return (
          <button
            key={label}
            type="button"
            onClick={() => onSelectStep(idx)}
            className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer"
          >
            <div className="w-full flex items-center gap-1">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 border transition"
                style={{
                  backgroundColor: current
                    ? "#38BDF8"
                    : done
                    ? "rgba(34,197,94,0.22)"
                    : "var(--surface-elevated)",
                  borderColor: current
                    ? "#38BDF8"
                    : done
                    ? "#22C55E"
                    : "var(--outline)",
                  color: current ? "#06151C" : done ? "#22C55E" : "var(--muted)",
                }}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <div
                className="flex-1 h-[2px] rounded-full"
                style={{
                  backgroundColor: done || current ? "#38BDF8" : "var(--outline)",
                  opacity: idx === steps.length - 1 ? 0 : 1,
                }}
              />
            </div>
            <span
              className="text-[11px] truncate w-full text-right"
              style={{
                color: current ? "var(--led-cyan)" : "var(--muted)",
                fontWeight: current ? 700 : 500,
              }}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export const ConnectionScreen: React.FC = () => {
  const {
    connectionMode,
    lastCommandLog,
    settings,
    retryConnection,
    enableDemoMode,
  } = useMahz();

  const isChecking = connectionMode === ConnectionMode.CHECKING;

  return (
    <div className="h-full overflow-y-auto cockpit-bg">
      <div className="min-h-full max-w-lg mx-auto px-4 py-6 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          {/* Header */}
          <div className="text-center space-y-1.5 pt-2">
            <h1 className="font-latin text-3xl font-bold tracking-[0.22em] text-[#38BDF8]">
              MAHZ
            </h1>
            <p className="text-lg font-bold" style={{ color: "var(--text)" }}>
              اتصال به کیت روشنایی
            </p>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              به وای‌فای کیت (<span className="font-latin">{settings.wifiSsid || "MAHZ-KIT"}</span>)
              متصل شوید یا در حالت آزمایشی برنامه را بررسی کنید.
            </p>
          </div>

          {/* Connection status card */}
          <CockpitCard
            accentGlow={isChecking ? "#38BDF8" : "#EF4444"}
            className="space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isChecking
                      ? "rgba(56,189,248,0.16)"
                      : "rgba(239,68,68,0.16)",
                  }}
                >
                  {isChecking ? (
                    <Loader2 className="w-5 h-5 text-[#38BDF8] animate-spin" />
                  ) : (
                    <WifiOff className="w-5 h-5 text-[#EF4444]" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <PulsingDot color={isChecking ? "#38BDF8" : "#EF4444"} animate={isChecking} />
                    <span className="text-sm font-bold" style={{ color: "var(--text)" }}>
                      {isChecking ? "در حال بررسی اتصال…" : "کیت در دسترس نیست"}
                    </span>
                  </div>
                  <p className="text-xs truncate mt-0.5" style={{ color: "var(--muted)" }}>
                    {lastCommandLog}
                  </p>
                </div>
              </div>
              <span className="font-latin text-[11px] px-2.5 py-1 rounded-full bg-[#172033] text-[#94A3B8] shrink-0">
                {settings.deviceIp}
              </span>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={retryConnection}
                disabled={isChecking}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#172033] border border-[#26334A] text-white text-sm font-bold hover:border-[#38BDF8]/60 disabled:opacity-60 transition cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isChecking ? "animate-spin" : ""}`} />
                <span>تلاش مجدد</span>
              </button>
              <button
                type="button"
                onClick={enableDemoMode}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#FFB020] text-[#1A1002] text-sm font-bold hover:brightness-105 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>حالت آزمایشی (Demo)</span>
              </button>
            </div>
          </CockpitCard>

          {/* Mini-note about browser local HTTP */}
          <div className="rounded-xl px-3.5 py-2.5 bg-[#0F172A]/80 border border-[#1E2940] flex items-start gap-2.5">
            <Wifi className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed text-[#94A3B8]">
              در نسخه وب، اتصال مستقیم از صفحات امن (HTTPS) به آدرس محلی <span className="font-latin text-[#CBD5E1]">http://{settings.deviceIp}</span> ممکن است توسط مرورگر محدود شود. برای تست کامل همه افکت‌ها، نمایشگاه سه‌بعدی و ریتم موزیک، روی <strong className="text-[#FFD166]">حالت آزمایشی</strong> بزنید.
            </p>
          </div>

          {/* Offline mini-game */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold" style={{ color: "var(--muted)" }}>
                بازی انتظار · شکارچی جاده
              </span>
              <span className="text-[11px] text-[#64748B]">لمس یا Space برای پرش</span>
            </div>
            <OfflineCarRunnerGame />
          </div>
        </div>
      </div>
    </div>
  );
};

export const VehiclePickScreen: React.FC = () => {
  const { selectVehicle, navigateOnboardingStep } = useMahz();

  return (
    <div className="h-full overflow-y-auto cockpit-bg">
      <div className="min-h-full max-w-lg mx-auto px-4 py-6 flex flex-col justify-between gap-6">
        <div className="space-y-5 pt-4">
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>
              وسیله خود را انتخاب کنید
            </h1>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              نمایشگاه سه‌بعدی و کنترل چراغ‌ها بر اساس نوع وسیله تنظیم می‌شود.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <CockpitCard
              accentGlow="#38BDF8"
              onClick={() => selectVehicle(VehicleType.CAR)}
              className="hover:scale-[1.01] transition flex flex-col items-center text-center gap-3 py-7"
            >
              <div className="w-16 h-16 rounded-2xl bg-[#38BDF8]/18 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8]">
                <Car className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-lg font-bold" style={{ color: "var(--text)" }}>
                  خودرو (ماشین)
                </h2>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  پژو ۴۰۵، پارس، پراید، سمند، دنا پلاس
                </p>
              </div>
            </CockpitCard>

            <CockpitCard
              accentGlow="#FFB020"
              onClick={() => selectVehicle(VehicleType.BIKE)}
              className="hover:scale-[1.01] transition flex flex-col items-center text-center gap-3 py-7"
            >
              <div className="w-16 h-16 rounded-2xl bg-[#FFB020]/18 border border-[#FFB020]/40 flex items-center justify-center text-[#FFB020]">
                <Bike className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-lg font-bold" style={{ color: "var(--text)" }}>
                  موتورسیکلت (موتور)
                </h2>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  هوندا CG125، CBR600F، SH 150i
                </p>
              </div>
            </CockpitCard>
          </div>
        </div>

        <OnboardingStepper activeStep={0} onSelectStep={navigateOnboardingStep} />
      </div>
    </div>
  );
};

export const VehicleModelScreen: React.FC = () => {
  const {
    pendingVehicle,
    pendingCarModel,
    pendingBikeModel,
    settings,
    showroomLight,
    selectPendingCarModel,
    selectPendingBikeModel,
    proceedToCalibration,
    backToVehiclePick,
    navigateOnboardingStep,
  } = useMahz();

  const isBike = pendingVehicle === VehicleType.BIKE;

  return (
    <div className="h-full overflow-y-auto cockpit-bg">
      <div className="min-h-full max-w-lg mx-auto px-4 py-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={backToVehiclePick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-[var(--outline)] cursor-pointer"
              style={{ color: "var(--text)" }}
            >
              <ArrowRight className="w-4 h-4" />
              <span>بازگشت</span>
            </button>
            <h1 className="text-base font-bold" style={{ color: "var(--text)" }}>
              {isBike ? "مدل موتور" : "مدل خودرو"}
            </h1>
            <div className="w-16" />
          </div>

          {/* Live 3D preview */}
          <div className="h-[220px] rounded-[20px] overflow-hidden border border-[#233047]">
            <Showroom3DView
              vehicleType={pendingVehicle}
              carModel={pendingCarModel}
              bikeModel={pendingBikeModel}
              carBodyColor={settings.carBodyColor}
              bikePaintId={settings.bikePaintId}
              turnSignalColor={settings.turnSignalColor}
              signalPositions={settings.signalPositions}
              showroomLight={{ ...showroomLight, autoRotate: true }}
              lamp0On={false}
              lamp1On={false}
              className="w-full h-full"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {isBike
              ? BIKE_MODEL_LIST.map((m) => {
                  const selected = m === pendingBikeModel;
                  const meta = BIKE_MODEL_META[m];
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => selectPendingBikeModel(m)}
                      className="p-3 rounded-2xl border text-center transition cursor-pointer"
                      style={{
                        backgroundColor: selected
                          ? "rgba(255,176,32,0.18)"
                          : "var(--surface)",
                        borderColor: selected ? "#FFB020" : "var(--outline)",
                        color: selected ? "#FFB020" : "var(--text)",
                      }}
                    >
                      <span className="text-sm font-bold block">{meta.labelFa}</span>
                      <span className="text-[10px] opacity-75">مدل سه‌بعدی</span>
                    </button>
                  );
                })
              : CAR_MODEL_LIST.map((m) => {
                  const selected = m === pendingCarModel;
                  const meta = CAR_MODEL_META[m];
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => selectPendingCarModel(m)}
                      className="p-3 rounded-2xl border text-center transition cursor-pointer"
                      style={{
                        backgroundColor: selected
                          ? "rgba(56,189,248,0.18)"
                          : "var(--surface)",
                        borderColor: selected ? "#38BDF8" : "var(--outline)",
                        color: selected ? "#38BDF8" : "var(--text)",
                      }}
                    >
                      <span className="text-sm font-bold block">{meta.labelFa}</span>
                      <span className="text-[10px] opacity-75">
                        {meta.hasFog ? "دارای مه‌شکن" : "بدون مه‌شکن"}
                      </span>
                    </button>
                  );
                })}
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={proceedToCalibration}
            className="w-full py-3 rounded-2xl bg-[#38BDF8] text-[#06151C] font-bold text-sm inline-flex items-center justify-center gap-2 hover:brightness-105 transition cursor-pointer"
          >
            <span>ادامه و تنظیم کانال‌ها</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
          <OnboardingStepper activeStep={1} onSelectStep={navigateOnboardingStep} />
        </div>
      </div>
    </div>
  );
};

export const ChannelCalibrationScreen: React.FC = () => {
  const {
    pendingVehicle,
    pendingCarModel,
    pendingBikeModel,
    pendingCh0Name,
    pendingCh1Name,
    pendingSwapChannels,
    settings,
    showroomLight,
    lampState,
    updatePendingChannelName,
    togglePendingSwapChannels,
    testChannelExclusive,
    saveOnboardingAndEnterMain,
    backToVehicleModel,
    navigateOnboardingStep,
  } = useMahz();

  const renderChannelCard = (
    idx: number,
    label: string,
    placeholder: string,
    value: string,
    active: boolean,
    accent: string
  ) => (
    <CockpitCard
      accentGlow={active ? accent : null}
      className="flex items-center gap-2.5"
      paddingClass="p-3"
    >
      <button
        type="button"
        onClick={() => testChannelExclusive(idx)}
        className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer"
        style={{
          backgroundColor: active ? `${accent}2E` : "var(--surface-elevated)",
          borderColor: active ? accent : "var(--outline)",
          color: active ? accent : "var(--text)",
        }}
      >
        <Lightbulb className="w-4 h-4" />
        <span>{active ? "روشن" : "تست"}</span>
      </button>
      <div className="flex-1 min-w-0">
        <label className="text-[11px] block mb-1" style={{ color: "var(--muted)" }}>
          {label}
        </label>
        <input
          type="text"
          value={value}
          onChange={(e) => updatePendingChannelName(idx, e.target.value)}
          placeholder={placeholder}
          className="w-full px-3 py-2 rounded-xl text-sm border outline-none bg-[var(--bg)] border-[var(--outline)] focus:border-[#38BDF8]"
          style={{ color: "var(--text)" }}
        />
      </div>
    </CockpitCard>
  );

  return (
    <div className="h-full overflow-y-auto cockpit-bg">
      <div className="min-h-full max-w-lg mx-auto px-4 py-5 flex flex-col justify-between gap-4">
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={backToVehicleModel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-[var(--outline)] cursor-pointer"
              style={{ color: "var(--text)" }}
            >
              <ArrowRight className="w-4 h-4" />
              <span>بازگشت</span>
            </button>
            <h1 className="text-base font-bold" style={{ color: "var(--text)" }}>
              نام‌گذاری و تست کانال‌ها
            </h1>
            <div className="w-16" />
          </div>

          <div className="h-[175px] rounded-[18px] overflow-hidden border border-[#233047]">
            <Showroom3DView
              vehicleType={pendingVehicle}
              carModel={pendingCarModel}
              bikeModel={pendingBikeModel}
              carBodyColor={settings.carBodyColor}
              bikePaintId={settings.bikePaintId}
              turnSignalColor={settings.turnSignalColor}
              signalPositions={settings.signalPositions}
              showroomLight={showroomLight}
              lamp0On={lampState.lamp0On}
              lamp1On={lampState.lamp1On}
              compactMode
              className="w-full h-full"
            />
          </div>

          {renderChannelCard(
            0,
            pendingSwapChannels ? "نام کانال چپ (خروجی ۲ · آبی)" : "نام کانال چپ (خروجی ۱ · آبی)",
            "مثلاً: راهنمای چپ",
            pendingCh0Name,
            lampState.lamp0On,
            "#38BDF8"
          )}
          {renderChannelCard(
            1,
            pendingSwapChannels
              ? "نام کانال راست (خروجی ۱ · کهربایی)"
              : "نام کانال راست (خروجی ۲ · کهربایی)",
            "مثلاً: راهنمای راست",
            pendingCh1Name,
            lampState.lamp1On,
            "#FFB020"
          )}

          {/* Swap channels button */}
          <CockpitCard
            accentGlow={pendingSwapChannels ? "#FFB020" : null}
            onClick={togglePendingSwapChannels}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: pendingSwapChannels
                    ? "rgba(255,176,32,0.2)"
                    : "rgba(56,189,248,0.16)",
                  color: pendingSwapChannels ? "#FFB020" : "#38BDF8",
                }}
              >
                <ArrowLeftRight className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-sm font-bold block" style={{ color: "var(--text)" }}>
                  جابه‌جایی چراغ چپ و راست
                </span>
                <span className="text-[11px] block" style={{ color: "var(--muted)" }}>
                  {pendingSwapChannels
                    ? "خروجی ۲ چپ / خروجی ۱ راست"
                    : "اگر تست چپ، چراغ راست را روشن کرد، بزنید"}
                </span>
              </div>
            </div>
            <span
              className="shrink-0 text-[11px] font-bold px-3 py-1 rounded-full"
              style={{
                backgroundColor: pendingSwapChannels
                  ? "rgba(255,176,32,0.24)"
                  : "var(--surface-elevated)",
                color: pendingSwapChannels ? "#FFB020" : "#38BDF8",
              }}
            >
              {pendingSwapChannels ? "جابه‌جا شده" : "جابه‌جا کن"}
            </span>
          </CockpitCard>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={saveOnboardingAndEnterMain}
            className="w-full py-3 rounded-2xl bg-[#FFB020] text-[#1A1002] font-bold text-sm inline-flex items-center justify-center gap-2 hover:brightness-105 transition cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>ذخیره و ورود به کنترلر</span>
          </button>
          <OnboardingStepper activeStep={2} onSelectStep={navigateOnboardingStep} />
        </div>
      </div>
    </div>
  );
};
