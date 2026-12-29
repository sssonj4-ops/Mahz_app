import React, { useState } from "react";
import {
  Bike,
  Car,
  Maximize2,
  Minimize2,
  Palette,
  RefreshCw,
  Sparkles,
  Sun,
  Moon,
  Sunset,
  Zap,
  X,
} from "lucide-react";
import {
  BIKE_MODEL_LIST,
  BIKE_MODEL_META,
  BikeModel,
  CAR_BODY_COLORS,
  CAR_MODEL_LIST,
  CAR_MODEL_META,
  CarBodyColor,
  CarModel,
  SHOWROOM_CAMERA_LABELS,
  SHOWROOM_ENV_LABELS,
  ShowroomCamera,
  ShowroomEnv,
  ShowroomLightState,
  SignalPosition,
  TurnSignalColor,
  VehicleType,
} from "../models/types";
import { Showroom3DView } from "./Showroom3DView";

export interface ShowroomControlsProps {
  carModel: CarModel;
  showroomLight: ShowroomLightState;
  isBikeMode: boolean;
  onHeadModeChange: (m: number) => void;
  onToggleFog: () => void;
  onToggleBrake: () => void;
  onToggleReverse: () => void;
  onToggleDrive: () => void;
  onToggleAutoRotate: () => void;
  onEnvChange: (env: ShowroomEnv) => void;
  onCameraChange: (cam: ShowroomCamera) => void;
  onFlash: () => void;
  onWelcomeShow: () => void;
}

const HEAD_MODES = [
  { id: 0, label: "خاموش" },
  { id: 1, label: "پارک" },
  { id: 2, label: "نور پایین" },
  { id: 3, label: "نور بالا" },
];

export const ShowroomLightAndCameraPanel: React.FC<ShowroomControlsProps> = ({
  carModel,
  showroomLight,
  isBikeMode,
  onHeadModeChange,
  onToggleFog,
  onToggleBrake,
  onToggleReverse,
  onToggleDrive,
  onToggleAutoRotate,
  onEnvChange,
  onCameraChange,
  onFlash,
  onWelcomeShow,
}) => {
  const hasFog = !isBikeMode && CAR_MODEL_META[carModel].hasFog;
  const chipClass = (active: boolean, accent = "#38BDF8") =>
    `px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition whitespace-nowrap cursor-pointer ${
      active
        ? "text-white"
        : "bg-[#111826] border-[#233047] text-[#9BA8BE] hover:border-[#38BDF8]/40"
    }`;

  return (
    <div className="space-y-2.5">
      {/* Headlight Modes */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <span className="text-[11px] text-[#8E9AAF] ml-1 shrink-0">چراغ جلو:</span>
        {HEAD_MODES.map((m) => {
          const active = showroomLight.headMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onHeadModeChange(m.id)}
              className={chipClass(active)}
              style={
                active
                  ? {
                      backgroundColor: "rgba(56,189,248,0.22)",
                      borderColor: "#38BDF8",
                      color: "#67E8F9",
                    }
                  : undefined
              }
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Extra Lights & Actions */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {hasFog && (
          <button
            type="button"
            onClick={onToggleFog}
            className={chipClass(showroomLight.fogOn)}
            style={
              showroomLight.fogOn
                ? { backgroundColor: "rgba(255,176,32,0.2)", borderColor: "#FFB020", color: "#FFD166" }
                : undefined
            }
          >
            مه‌شکن
          </button>
        )}
        <button
          type="button"
          onClick={onToggleBrake}
          className={chipClass(showroomLight.brakeOn)}
          style={
            showroomLight.brakeOn
              ? { backgroundColor: "rgba(239,68,68,0.22)", borderColor: "#EF4444", color: "#FCA5A5" }
              : undefined
          }
        >
          ترمز
        </button>
        {!isBikeMode && (
          <button
            type="button"
            onClick={onToggleReverse}
            className={chipClass(showroomLight.reverseOn)}
            style={
              showroomLight.reverseOn
                ? { backgroundColor: "rgba(241,245,249,0.2)", borderColor: "#E2E8F0", color: "#FFFFFF" }
                : undefined
            }
          >
            دنده عقب
          </button>
        )}
        <button
          type="button"
          onClick={onToggleDrive}
          className={chipClass(showroomLight.driveOn)}
          style={
            showroomLight.driveOn
              ? { backgroundColor: "rgba(34,197,94,0.2)", borderColor: "#22C55E", color: "#86EFAC" }
              : undefined
          }
        >
          چرخش چرخ
        </button>
        <button
          type="button"
          onClick={onToggleAutoRotate}
          className={chipClass(showroomLight.autoRotate)}
          style={
            showroomLight.autoRotate
              ? { backgroundColor: "rgba(56,189,248,0.2)", borderColor: "#38BDF8", color: "#67E8F9" }
              : undefined
          }
        >
          <span className="inline-flex items-center gap-1">
            <RefreshCw className="w-3 h-3" />
            چرخش خودکار
          </span>
        </button>
        <button
          type="button"
          onClick={onFlash}
          className={chipClass(false)}
        >
          <span className="inline-flex items-center gap-1 text-[#FFD166]">
            <Zap className="w-3 h-3" />
            فلش
          </span>
        </button>
        <button
          type="button"
          onClick={onWelcomeShow}
          className={chipClass(false)}
        >
          <span className="inline-flex items-center gap-1 text-[#67E8F9]">
            <Sparkles className="w-3 h-3" />
            خوش‌آمد
          </span>
        </button>
      </div>

      {/* Environment & Camera */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1.5">
          {([ShowroomEnv.NIGHT, ShowroomEnv.SUNSET, ShowroomEnv.DAY] as ShowroomEnv[]).map((env) => {
            const active = showroomLight.env === env;
            const Icon =
              env === ShowroomEnv.NIGHT ? Moon : env === ShowroomEnv.SUNSET ? Sunset : Sun;
            return (
              <button
                key={env}
                type="button"
                onClick={() => onEnvChange(env)}
                className={chipClass(active)}
                style={
                  active
                    ? { backgroundColor: "rgba(255,176,32,0.22)", borderColor: "#FFB020", color: "#FFD166" }
                    : undefined
                }
              >
                <span className="inline-flex items-center gap-1">
                  <Icon className="w-3 h-3" />
                  {SHOWROOM_ENV_LABELS[env]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {(
            [
              ShowroomCamera.REAR_HERO,
              ShowroomCamera.HERO,
              ShowroomCamera.REAR,
              ShowroomCamera.FRONT,
              ShowroomCamera.SIDE,
              ShowroomCamera.TOP,
            ] as ShowroomCamera[]
          ).map((cam) => {
            const active = showroomLight.camera === cam;
            return (
              <button
                key={cam}
                type="button"
                onClick={() => onCameraChange(cam)}
                className={chipClass(active)}
                style={
                  active
                    ? { backgroundColor: "rgba(56,189,248,0.22)", borderColor: "#38BDF8", color: "#67E8F9" }
                    : undefined
                }
              >
                {SHOWROOM_CAMERA_LABELS[cam]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export interface VehicleStageProps {
  vehicleType: VehicleType;
  carModel: CarModel;
  bikeModel: BikeModel;
  carBodyColor: CarBodyColor;
  bikePaintId: string;
  turnSignalColor: TurnSignalColor;
  signalPositions: SignalPosition[];
  showroomLight: ShowroomLightState;
  channel0Name: string;
  channel1Name: string;
  lamp0On: boolean;
  lamp1On: boolean;
  activeEffectLabel?: string | null;
  compact?: boolean;
  onSelectCarModel: (m: CarModel) => void;
  onSelectBikeModel: (m: BikeModel) => void;
  onSelectCarBodyColor: (c: CarBodyColor) => void;
  onSelectBikePaintId: (id: string) => void;
  onToggleChannel?: (ch: number) => void;
  onHeadModeChange: (m: number) => void;
  onToggleFog: () => void;
  onToggleBrake: () => void;
  onToggleReverse: () => void;
  onToggleDrive: () => void;
  onToggleAutoRotate: () => void;
  onEnvChange: (env: ShowroomEnv) => void;
  onCameraChange: (cam: ShowroomCamera) => void;
  onFlash: () => void;
  onWelcomeShow: () => void;
}

export const VehicleStage: React.FC<VehicleStageProps> = ({
  vehicleType,
  carModel,
  bikeModel,
  carBodyColor,
  bikePaintId,
  turnSignalColor,
  signalPositions,
  showroomLight,
  channel0Name,
  channel1Name,
  lamp0On,
  lamp1On,
  activeEffectLabel,
  compact = false,
  onSelectCarModel,
  onSelectBikeModel,
  onSelectCarBodyColor,
  onSelectBikePaintId,
  onToggleChannel,
  onHeadModeChange,
  onToggleFog,
  onToggleBrake,
  onToggleReverse,
  onToggleDrive,
  onToggleAutoRotate,
  onEnvChange,
  onCameraChange,
  onFlash,
  onWelcomeShow,
}) => {
  const [fullscreen, setFullscreen] = useState(false);
  const [showColors, setShowColors] = useState(false);
  const isBike = vehicleType === VehicleType.BIKE;
  const stageHeight = compact ? "h-[168px]" : "h-[215px]";

  const renderChannelPill = (
    name: string,
    isOn: boolean,
    accent: string,
    ch: number
  ) => (
    <button
      type="button"
      onClick={onToggleChannel ? () => onToggleChannel(ch) : undefined}
      className="flex-1 min-w-0 flex items-center justify-between gap-2 px-3 py-2 rounded-[14px] border transition cursor-pointer"
      style={{
        backgroundColor: isOn ? `${accent}2E` : "#111826",
        borderColor: isOn ? accent : "#233047",
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{
            backgroundColor: isOn ? accent : "#3E4B63",
            boxShadow: isOn ? `0 0 10px ${accent}` : undefined,
          }}
        />
        <span
          className="text-xs font-semibold truncate"
          style={{ color: isOn ? "#FFFFFF" : "#A0ACC0" }}
        >
          {name}
        </span>
      </div>
      <span
        className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
        style={{
          backgroundColor: isOn ? `${accent}38` : "#1A2233",
          color: isOn ? accent : "#6B7890",
        }}
      >
        {isOn ? "روشن" : "خاموش"}
      </span>
    </button>
  );

  const stageContent = (isFull: boolean) => (
    <div className={`relative w-full ${isFull ? "flex-1 min-h-0" : stageHeight}`}>
      <Showroom3DView
        vehicleType={vehicleType}
        carModel={carModel}
        bikeModel={bikeModel}
        carBodyColor={carBodyColor}
        bikePaintId={bikePaintId}
        turnSignalColor={turnSignalColor}
        signalPositions={signalPositions}
        showroomLight={showroomLight}
        lamp0On={lamp0On}
        lamp1On={lamp1On}
        compactMode={!isFull && compact}
        className="w-full h-full"
      />

      {/* Top overlay actions */}
      <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-1.5">
          {activeEffectLabel && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#06090F]/80 border border-[#FFB020]/60 text-[#FFD166] backdrop-blur-sm">
              {activeEffectLabel}
            </span>
          )}
        </div>
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowColors((v) => !v)}
            title="رنگ بدنه"
            className="w-8 h-8 rounded-full bg-[#06090F]/75 border border-[#26334A] text-[#C5D0E0] hover:text-white flex items-center justify-center backdrop-blur-sm cursor-pointer"
          >
            <Palette className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            title={isFull ? "خروج از تمام‌صفحه" : "تمام‌صفحه"}
            className="w-8 h-8 rounded-full bg-[#06090F]/75 border border-[#26334A] text-[#C5D0E0] hover:text-white flex items-center justify-center backdrop-blur-sm cursor-pointer"
          >
            {isFull ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Paint color picker popover */}
      {showColors && (
        <div className="absolute top-12 left-2.5 z-20 p-2 rounded-2xl bg-[#0B111C]/95 border border-[#26334A] backdrop-blur-md flex items-center gap-1.5 flex-wrap max-w-[260px]">
          {isBike
            ? BIKE_MODEL_META[bikeModel].paints.map((p) => {
                const selected = bikePaintId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectBikePaintId(p.id);
                      setShowColors(false);
                    }}
                    title={p.labelFa}
                    className="w-7 h-7 rounded-full border-2 transition cursor-pointer"
                    style={{
                      backgroundColor: p.hex,
                      borderColor: selected ? "#38BDF8" : "#334155",
                      transform: selected ? "scale(1.12)" : "scale(1)",
                    }}
                  />
                );
              })
            : CAR_BODY_COLORS.map((c) => {
                const selected = carBodyColor === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onSelectCarBodyColor(c.id);
                      setShowColors(false);
                    }}
                    title={c.labelFa}
                    className="w-7 h-7 rounded-full border-2 transition cursor-pointer"
                    style={{
                      backgroundColor: c.swatchHex,
                      borderColor: selected ? "#38BDF8" : "#334155",
                      transform: selected ? "scale(1.12)" : "scale(1)",
                    }}
                  />
                );
              })}
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="rounded-[20px] overflow-hidden border border-[#233047] bg-[#070B12] shadow-xl">
        {!fullscreen && stageContent(false)}

        {/* Model Selector Strip */}
        <div className="px-2.5 pt-2 pb-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-[#172235]">
          {isBike
            ? BIKE_MODEL_LIST.map((m) => {
                const selected = m === bikeModel;
                const meta = BIKE_MODEL_META[m];
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onSelectBikeModel(m)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border transition cursor-pointer"
                    style={{
                      backgroundColor: selected ? "#281E12" : "#0E1420",
                      borderColor: selected ? "rgba(255,176,32,0.85)" : "#233047",
                      color: selected ? "#FFB020" : "#9BA8BE",
                      fontWeight: selected ? 700 : 500,
                    }}
                  >
                    {selected && <Bike className="w-3 h-3" />}
                    <span>{meta.shortLabelFa}</span>
                    {meta.is3D && (
                      <span
                        className="text-[9px] font-bold px-1 rounded"
                        style={{
                          backgroundColor: selected
                            ? "rgba(255,176,32,0.24)"
                            : "rgba(56,189,248,0.16)",
                          color: selected ? "#FFB020" : "#38BDF8",
                        }}
                      >
                        3D
                      </span>
                    )}
                  </button>
                );
              })
            : CAR_MODEL_LIST.map((m) => {
                const selected = m === carModel;
                const meta = CAR_MODEL_META[m];
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onSelectCarModel(m)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border transition cursor-pointer"
                    style={{
                      backgroundColor: selected ? "#0F2536" : "#0E1420",
                      borderColor: selected ? "rgba(56,189,248,0.85)" : "#233047",
                      color: selected ? "#38BDF8" : "#9BA8BE",
                      fontWeight: selected ? 700 : 500,
                    }}
                  >
                    {selected && <Car className="w-3 h-3" />}
                    <span>{meta.shortLabelFa}</span>
                  </button>
                );
              })}
        </div>

        {/* Channel Status Pills */}
        <div className="px-2.5 pb-2.5 flex items-center gap-2">
          {renderChannelPill(channel0Name, lamp0On, "#38BDF8", 0)}
          {renderChannelPill(channel1Name, lamp1On, "#FFB020", 1)}
        </div>
      </div>

      {/* Fullscreen Showroom Modal */}
      {fullscreen && (
        <div className="fixed inset-0 z-50 bg-[#06090F] flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#1E2940]">
            <span className="text-sm font-bold text-white">
              {isBike ? BIKE_MODEL_META[bikeModel].labelFa : CAR_MODEL_META[carModel].labelFa} · نمایشگاه سه‌بعدی
            </span>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="w-9 h-9 rounded-full bg-[#172033] text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          {stageContent(true)}
          <div className="p-3 border-t border-[#1E2940] bg-[#0B111C] space-y-2.5 max-h-[42vh] overflow-y-auto">
            <div className="flex items-center gap-2">
              {renderChannelPill(channel0Name, lamp0On, "#38BDF8", 0)}
              {renderChannelPill(channel1Name, lamp1On, "#FFB020", 1)}
            </div>
            <ShowroomLightAndCameraPanel
              carModel={carModel}
              showroomLight={showroomLight}
              isBikeMode={isBike}
              onHeadModeChange={onHeadModeChange}
              onToggleFog={onToggleFog}
              onToggleBrake={onToggleBrake}
              onToggleReverse={onToggleReverse}
              onToggleDrive={onToggleDrive}
              onToggleAutoRotate={onToggleAutoRotate}
              onEnvChange={onEnvChange}
              onCameraChange={onCameraChange}
              onFlash={onFlash}
              onWelcomeShow={onWelcomeShow}
            />
          </div>
        </div>
      )}
    </>
  );
};
