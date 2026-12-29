export enum AppDestination {
  SPLASH = "SPLASH",
  CONNECT = "CONNECT",
  VEHICLE_PICK = "VEHICLE_PICK",
  VEHICLE_MODEL = "VEHICLE_MODEL",
  CHANNEL_NAME = "CHANNEL_NAME",
  INTRO = "INTRO",
  MAIN = "MAIN",
}

export enum MainTab {
  EFFECTS = "EFFECTS",
  BUILDER = "BUILDER",
  MUSIC = "MUSIC",
  SETTINGS = "SETTINGS",
}

export enum VehicleType {
  CAR = "CAR",
  BIKE = "BIKE",
}

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  [VehicleType.CAR]: "ماشین",
  [VehicleType.BIKE]: "موتور",
};

export enum CarModel {
  PEUGEOT_405 = "PEUGEOT_405",
  PEUGEOT_PARS = "PEUGEOT_PARS",
  PRIDE_111 = "PRIDE_111",
  SAMAND_LX = "SAMAND_LX",
  PRIDE_131 = "PRIDE_131",
  DENA_PLUS = "DENA_PLUS",
}

export interface CarModelMeta {
  id: string;
  labelFa: string;
  shortLabelFa: string;
  hasFog: boolean;
}

export const CAR_MODEL_META: Record<CarModel, CarModelMeta> = {
  [CarModel.PEUGEOT_405]: { id: "p405", labelFa: "پژو ۴۰۵", shortLabelFa: "پژو ۴۰۵", hasFog: false },
  [CarModel.PEUGEOT_PARS]: { id: "pars", labelFa: "پژو پارس", shortLabelFa: "پارس", hasFog: true },
  [CarModel.PRIDE_111]: { id: "saipa111", labelFa: "پراید ۱۱۱", shortLabelFa: "پراید ۱۱۱", hasFog: true },
  [CarModel.SAMAND_LX]: { id: "samand", labelFa: "سمند LX", shortLabelFa: "سمند", hasFog: true },
  [CarModel.PRIDE_131]: { id: "saipa", labelFa: "پراید ۱۳۱", shortLabelFa: "پراید ۱۳۱", hasFog: false },
  [CarModel.DENA_PLUS]: { id: "dena", labelFa: "دنا پلاس", shortLabelFa: "دنا پلاس", hasFog: true },
};

export const CAR_MODEL_LIST: CarModel[] = [
  CarModel.PEUGEOT_405,
  CarModel.PEUGEOT_PARS,
  CarModel.PRIDE_111,
  CarModel.SAMAND_LX,
  CarModel.PRIDE_131,
  CarModel.DENA_PLUS,
];

export enum BikeModel {
  HONDA_CG125 = "HONDA_CG125",
  HONDA_CBR600F = "HONDA_CBR600F",
  HONDA_SH150I = "HONDA_SH150I",
}

export interface BikePaintOption {
  id: string;
  labelFa: string;
  hex: string;
}

export interface BikeModelMeta {
  id: string;
  labelFa: string;
  shortLabelFa: string;
  is3D: boolean;
  paints: BikePaintOption[];
}

export const BIKE_MODEL_META: Record<BikeModel, BikeModelMeta> = {
  [BikeModel.HONDA_CG125]: {
    id: "cg125",
    labelFa: "هوندا CG125",
    shortLabelFa: "CG125",
    is3D: true,
    paints: [
      { id: "orig", labelFa: "فابریک", hex: "#B91C1C" },
      { id: "black", labelFa: "مشکی", hex: "#171717" },
      { id: "white", labelFa: "سفید", hex: "#F1F5F9" },
      { id: "blue", labelFa: "آبی", hex: "#2563EB" },
      { id: "silver", labelFa: "نقره‌ای", hex: "#94A3B8" },
      { id: "amber", labelFa: "طلایی", hex: "#D97706" },
    ],
  },
  [BikeModel.HONDA_CBR600F]: {
    id: "cbr",
    labelFa: "هوندا CBR600F",
    shortLabelFa: "CBR600F",
    is3D: true,
    paints: [
      { id: "orig", labelFa: "فابریک", hex: "#DC2626" },
      { id: "black", labelFa: "مشکی", hex: "#111827" },
      { id: "white", labelFa: "سفید", hex: "#F8FAFC" },
      { id: "blue", labelFa: "آبی", hex: "#1D4ED8" },
      { id: "emerald", labelFa: "سبز", hex: "#059669" },
      { id: "yellow", labelFa: "زرد", hex: "#EAB308" },
    ],
  },
  [BikeModel.HONDA_SH150I]: {
    id: "sh150",
    labelFa: "هوندا SH 150i",
    shortLabelFa: "SH 150i",
    is3D: true,
    paints: [
      { id: "orig", labelFa: "فابریک", hex: "#E2E8F0" },
      { id: "black", labelFa: "مشکی", hex: "#111827" },
      { id: "crimson", labelFa: "قرمز", hex: "#B91C1C" },
      { id: "navy", labelFa: "سرمه‌ای", hex: "#1E3A8A" },
      { id: "graphite", labelFa: "ذغالی", hex: "#374151" },
      { id: "champagne", labelFa: "شامپاینی", hex: "#B49B7B" },
    ],
  },
};

export const BIKE_MODEL_LIST: BikeModel[] = [
  BikeModel.HONDA_CG125,
  BikeModel.HONDA_CBR600F,
  BikeModel.HONDA_SH150I,
];

export enum CarBodyColor {
  WHITE = "white",
  BLACK = "black",
  SILVER = "silver",
  GRAPHITE = "graphite",
  CRIMSON = "crimson",
  NAVY = "navy",
  EMERALD = "emerald",
  CHAMPAGNE = "champagne",
}

export interface CarBodyColorMeta {
  id: CarBodyColor;
  labelFa: string;
  swatchHex: string;
}

export const CAR_BODY_COLORS: CarBodyColorMeta[] = [
  { id: CarBodyColor.WHITE, labelFa: "سفید", swatchHex: "#F1F5F9" },
  { id: CarBodyColor.BLACK, labelFa: "مشکی", swatchHex: "#111827" },
  { id: CarBodyColor.SILVER, labelFa: "نقره‌ای", swatchHex: "#94A3B8" },
  { id: CarBodyColor.GRAPHITE, labelFa: "نوک‌مدادی", swatchHex: "#374151" },
  { id: CarBodyColor.CRIMSON, labelFa: "آلبالویی", swatchHex: "#8B1D2C" },
  { id: CarBodyColor.NAVY, labelFa: "سرمه‌ای", swatchHex: "#1E3A5F" },
  { id: CarBodyColor.EMERALD, labelFa: "یشمی", swatchHex: "#1B4D3E" },
  { id: CarBodyColor.CHAMPAGNE, labelFa: "بژ متالیک", swatchHex: "#BFA98A" },
];

export enum TurnSignalColor {
  YELLOW = "yellow",
  WHITE = "white",
}

export const TURN_SIGNAL_COLORS: Record<TurnSignalColor, { id: string; labelFa: string; hex: string }> = {
  [TurnSignalColor.YELLOW]: { id: "yellow", labelFa: "زرد", hex: "#FFB020" },
  [TurnSignalColor.WHITE]: { id: "white", labelFa: "سفید", hex: "#F8FAFC" },
};

export enum SignalPosition {
  FRONT = "front",
  FENDER = "fender",
  REAR = "rear",
}

export const SIGNAL_POSITION_LABELS: Record<SignalPosition, string> = {
  [SignalPosition.FRONT]: "جلو",
  [SignalPosition.FENDER]: "گلگیر",
  [SignalPosition.REAR]: "عقب",
};

export const ALL_SIGNAL_POSITIONS: SignalPosition[] = [
  SignalPosition.FRONT,
  SignalPosition.FENDER,
  SignalPosition.REAR,
];

export enum ShowroomEnv {
  NIGHT = "night",
  SUNSET = "sunset",
  DAY = "day",
}

export const SHOWROOM_ENV_LABELS: Record<ShowroomEnv, string> = {
  [ShowroomEnv.NIGHT]: "شب",
  [ShowroomEnv.SUNSET]: "غروب",
  [ShowroomEnv.DAY]: "روز",
};

export enum ShowroomCamera {
  REAR_HERO = "rear_hero",
  HERO = "hero",
  REAR = "rear",
  FRONT = "front",
  SIDE = "side",
  TOP = "top",
}

export const SHOWROOM_CAMERA_LABELS: Record<ShowroomCamera, string> = {
  [ShowroomCamera.REAR_HERO]: "سه‌ربع عقب",
  [ShowroomCamera.HERO]: "سه‌ربع جلو",
  [ShowroomCamera.REAR]: "عقب",
  [ShowroomCamera.FRONT]: "جلو",
  [ShowroomCamera.SIDE]: "بغل",
  [ShowroomCamera.TOP]: "بالا",
};

export interface ShowroomLightState {
  headMode: number; // 0..3
  fogOn: boolean;
  brakeOn: boolean;
  reverseOn: boolean;
  driveOn: boolean;
  autoRotate: boolean;
  env: ShowroomEnv;
  camera: ShowroomCamera;
  flashNonce: number;
  welcomeShowNonce: number;
}

export const DEFAULT_SHOWROOM_LIGHT: ShowroomLightState = {
  headMode: 1,
  fogOn: false,
  brakeOn: false,
  reverseOn: false,
  driveOn: false,
  autoRotate: true,
  env: ShowroomEnv.NIGHT,
  camera: ShowroomCamera.REAR_HERO,
  flashNonce: 0,
  welcomeShowNonce: 0,
};

export enum EffectsLayoutStyle {
  DETAILED_LIST = "detailed",
  CERAMIC_TILES = "tiles",
  COMPACT_ROWS = "compact",
  GRID_3COL = "grid3",
}

export const EFFECTS_LAYOUT_META: Record<EffectsLayoutStyle, { labelFa: string; subtitleFa: string }> = {
  [EffectsLayoutStyle.DETAILED_LIST]: {
    labelFa: "لیست کامل",
    subtitleFa: "کارت‌های کامل با خط زمان، سرعت و توضیحات",
  },
  [EffectsLayoutStyle.CERAMIC_TILES]: {
    labelFa: "کاشی دوتایی",
    subtitleFa: "دو کارت مدرن کنار هم برای دسترسی سریع",
  },
  [EffectsLayoutStyle.COMPACT_ROWS]: {
    labelFa: "ردیف فشرده",
    subtitleFa: "نمایش بیشتر افکت‌ها در یک نگاه",
  },
  [EffectsLayoutStyle.GRID_3COL]: {
    labelFa: "شبکه سه‌تایی",
    subtitleFa: "کاشی‌های کوچک و سریع ۳ در هر ردیف",
  },
};

export enum ThemeMode {
  DARK = "DARK",
  LIGHT = "LIGHT",
  SYSTEM = "SYSTEM",
}

export const THEME_MODE_LABELS: Record<ThemeMode, string> = {
  [ThemeMode.DARK]: "تاریک",
  [ThemeMode.LIGHT]: "روشن",
  [ThemeMode.SYSTEM]: "سیستم",
};

export enum ConnectionMode {
  CHECKING = "CHECKING",
  ONLINE = "ONLINE",
  OFFLINE = "OFFLINE",
  DEMO = "DEMO",
}

export enum RhythmEngineMode {
  SMART_AUTO = "smart_auto",
  SMART_BOTH = "smart_both",
  SMART_ALTERNATE = "smart_alternate",
  SMART_CLUB = "smart_club",
  STEREO_LR = "stereo_lr",
}

export const RHYTHM_ENGINE_META: Record<
  RhythmEngineMode,
  { shortLabelFa: string; descriptionFa: string }
> = {
  [RhythmEngineMode.SMART_AUTO]: {
    shortLabelFa: "هوشمند خودکار",
    descriptionFa: "تطبیق پویا با ضرب، بریک‌داون و دراپ موزیک در هر لحظه",
  },
  [RhythmEngineMode.SMART_BOTH]: {
    shortLabelFa: "جفت ضرب",
    descriptionFa: "ضرب‌های کوبنده و اصلی روی هر دو چراغ به‌صورت همزمان",
  },
  [RhythmEngineMode.SMART_ALTERNATE]: {
    shortLabelFa: "چپ و راست",
    descriptionFa: "پاس‌کاری موزون بین چراغ چپ و راست همگام با BPM",
  },
  [RhythmEngineMode.SMART_CLUB]: {
    shortLabelFa: "کلاب و استروب",
    descriptionFa: "الگوهای پرانرژی، فلش‌های سریع و اوج‌های دراپ",
  },
  [RhythmEngineMode.STEREO_LR]: {
    shortLabelFa: "استریو چپ/راست",
    descriptionFa: "تفکیک انرژی صدای کانال چپ و راست فایل موزیک",
  },
};

export const RHYTHM_ENGINE_LIST: RhythmEngineMode[] = [
  RhythmEngineMode.SMART_AUTO,
  RhythmEngineMode.SMART_BOTH,
  RhythmEngineMode.SMART_ALTERNATE,
  RhythmEngineMode.SMART_CLUB,
  RhythmEngineMode.STEREO_LR,
];

export enum MusicEnergyPhase {
  QUIET = "QUIET",
  BREAKDOWN = "BREAKDOWN",
  GROOVE = "GROOVE",
  BUILDUP = "BUILDUP",
  DROP = "DROP",
}

export const ENERGY_PHASE_LABELS: Record<MusicEnergyPhase, string> = {
  [MusicEnergyPhase.QUIET]: "آرام",
  [MusicEnergyPhase.BREAKDOWN]: "مکث",
  [MusicEnergyPhase.GROOVE]: "ریتم",
  [MusicEnergyPhase.BUILDUP]: "اوج‌گیری",
  [MusicEnergyPhase.DROP]: "دراپ",
};

export enum RhythmPattern {
  IDLE = "IDLE",
  PULSE_BOTH = "PULSE_BOTH",
  ALTERNATE_LR = "ALTERNATE_LR",
  CALL_RESPONSE = "CALL_RESPONSE",
  DOUBLE_HIT = "DOUBLE_HIT",
  STROBE_BURST = "STROBE_BURST",
  BUILDUP_ROLL = "BUILDUP_ROLL",
  STEREO_SPLIT = "STEREO_SPLIT",
}

export const RHYTHM_PATTERN_LABELS: Record<RhythmPattern, string> = {
  [RhythmPattern.IDLE]: "آماده",
  [RhythmPattern.PULSE_BOTH]: "جفت ضرب",
  [RhythmPattern.ALTERNATE_LR]: "چپ / راست",
  [RhythmPattern.CALL_RESPONSE]: "پاس‌کاری",
  [RhythmPattern.DOUBLE_HIT]: "دابل‌هیت",
  [RhythmPattern.STROBE_BURST]: "استروب",
  [RhythmPattern.BUILDUP_ROLL]: "بیلدآپ",
  [RhythmPattern.STEREO_SPLIT]: "تفکیک استریو",
};

export interface EffectStep {
  ch0: boolean;
  ch1: boolean;
  durationMs: number;
}

export interface LightEffect {
  id: number;
  name: string;
  steps: EffectStep[];
  isPreset: boolean;
  category: string;
  subtitle?: string | null;
}

export interface EffectSequenceItem {
  uid: number;
  effect: LightEffect;
  repeatCount: number;
  speedMultiplier: number;
}

export interface AudioTrackItem {
  id: string;
  title: string;
  url: string;
  isBuiltInDemo: boolean;
  demoKey?: "club" | "bass" | "stereo";
  durationMs?: number;
}

export interface MusicPlaylist {
  id: number;
  name: string;
  tracks: AudioTrackItem[];
  isDemoPlaylist?: boolean;
}

export interface MusicSettings {
  sensitivity: number; // 10..100
  energyBias: number; // 10..100
  separation: number; // 0..100
  swapChannels: boolean;
  stereoMode: boolean;
  rhythmMode: RhythmEngineMode;
  shuffle: boolean;
  repeatOne: boolean;
}

export const DEFAULT_MUSIC_SETTINGS: MusicSettings = {
  sensitivity: 55,
  energyBias: 58,
  separation: 45,
  swapChannels: false,
  stereoMode: false,
  rhythmMode: RhythmEngineMode.SMART_AUTO,
  shuffle: false,
  repeatOne: false,
};

export interface StoredAppSettings {
  onboardingDone: boolean;
  introAnimationSeen: boolean;
  vehicleType: VehicleType;
  carModel: CarModel;
  bikeModel: BikeModel;
  carBodyColor: CarBodyColor;
  bikePaintId: string;
  turnSignalColor: TurnSignalColor;
  signalPositions: SignalPosition[];
  channel0Name: string;
  channel1Name: string;
  swapChannels: boolean;
  deviceIp: string;
  bindWifi: boolean;
  wifiSsid: string;
  wifiPassword: string;
  wifiMaxUsers: number;
  themeMode: ThemeMode;
  effectsLayoutStyle: EffectsLayoutStyle;
  showroomAutoRotate: boolean;
  autoStopMusicOnEffect: boolean;
  speedMultiplier: number;
  effectSpeeds: Record<number, number>;
  lastActiveEffectName: string | null;
  musicSettings: MusicSettings;
}

export const DEFAULT_APP_SETTINGS: StoredAppSettings = {
  onboardingDone: false,
  introAnimationSeen: false,
  vehicleType: VehicleType.CAR,
  carModel: CarModel.PEUGEOT_405,
  bikeModel: BikeModel.HONDA_CG125,
  carBodyColor: CarBodyColor.WHITE,
  bikePaintId: "orig",
  turnSignalColor: TurnSignalColor.YELLOW,
  signalPositions: [...ALL_SIGNAL_POSITIONS],
  channel0Name: "چراغ چپ",
  channel1Name: "چراغ راست",
  swapChannels: false,
  deviceIp: "192.168.4.1",
  bindWifi: true,
  wifiSsid: "MAHZ-KIT",
  wifiPassword: "",
  wifiMaxUsers: 4,
  themeMode: ThemeMode.DARK,
  effectsLayoutStyle: EffectsLayoutStyle.DETAILED_LIST,
  showroomAutoRotate: true,
  autoStopMusicOnEffect: false,
  speedMultiplier: 1.0,
  effectSpeeds: {},
  lastActiveEffectName: null,
  musicSettings: { ...DEFAULT_MUSIC_SETTINGS },
};

export enum BuilderSubTab {
  STRUCTURE = "STRUCTURE",
  COMBO = "COMBO",
}

export const BUILDER_SUB_TAB_LABELS: Record<BuilderSubTab, string> = {
  [BuilderSubTab.STRUCTURE]: "ساختار افکت",
  [BuilderSubTab.COMBO]: "ساخت افکت ترکیبی",
};

export interface BuilderState {
  subTab: BuilderSubTab;
  editingEffectId: number;
  effectName: string;
  steps: EffectStep[];
  isPreviewing: boolean;
  statusMessage: string | null;
}

export function clampStepDuration(durationMs: number): number {
  return Math.max(20, Math.min(10000, Math.round(durationMs)));
}

export function scaledDurationMs(step: EffectStep, speedMultiplier: number): number {
  const safeSpeed = Math.max(0.25, Math.min(3.0, speedMultiplier || 1));
  return Math.max(20, Math.round(clampStepDuration(step.durationMs) / safeSpeed));
}

export function formatSpeedLabel(speed: number): string {
  const rounded = Math.round(speed * 100) / 100;
  if (Math.abs(rounded - Math.round(rounded)) < 0.01) return `${Math.round(rounded)}×`;
  if (Math.abs(rounded * 10 - Math.round(rounded * 10)) < 0.01) return `${rounded.toFixed(1)}×`;
  return `${rounded.toFixed(2)}×`;
}

export function nextComposerSpeed(current: number): number {
  if (current < 0.625) return 0.75;
  if (current < 0.875) return 1.0;
  if (current < 1.25) return 1.5;
  if (current < 1.75) return 2.0;
  return 0.5;
}

export function getScaledSequenceSteps(item: EffectSequenceItem): EffectStep[] {
  const spd = Math.max(0.5, Math.min(2.0, item.speedMultiplier || 1.0));
  return item.effect.steps.map((s) => ({
    ...s,
    durationMs: scaledDurationMs(s, spd),
  }));
}

export function effectToCsv(
  steps: EffectStep[],
  speedMultiplier = 1.0,
  swapChannels = false
): string {
  return steps
    .map((s) => {
      const c0 = (swapChannels ? s.ch1 : s.ch0) ? 1 : 0;
      const c1 = (swapChannels ? s.ch0 : s.ch1) ? 1 : 0;
      return `${scaledDurationMs(s, speedMultiplier)}\n${c0},${c1}`;
    })
    .join("\n");
}

export function parseCsvSteps(csvText: string): EffectStep[] {
  const tokens = csvText
    .replace(/\r/g, "\n")
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const steps: EffectStep[] = [];
  for (let i = 0; i + 1 < tokens.length; i += 2) {
    const dur = Number.parseInt(tokens[i], 10);
    const pair = tokens[i + 1].split(",").map((x) => Number.parseInt(x.trim(), 10));
    if (Number.isFinite(dur) && pair.length >= 2 && Number.isFinite(pair[0]) && Number.isFinite(pair[1])) {
      steps.push({
        durationMs: clampStepDuration(dur),
        ch0: pair[0] !== 0,
        ch1: pair[1] !== 0,
      });
    }
  }
  return steps;
}

const s = (ch0: boolean, ch1: boolean, durationMs: number): EffectStep => ({ ch0, ch1, durationMs });
const fx = (
  id: number,
  name: string,
  category: string,
  steps: EffectStep[],
  subtitle?: string
): LightEffect => ({ id, name, category, steps, isPreset: true, subtitle });

/** Exact port of all 39 built-in presets from Models.kt (-1 to -39) */
export const PRESET_EFFECTS: LightEffect[] = [
  fx(-1, "افکت ۱ (ساده)", "کلاسیک", [s(false, true, 200), s(true, false, 1000)], "یک طرف سریع، طرف دیگر آرام"),
  fx(-2, "جفت چشمک ساده", "کلاسیک", [s(true, true, 200), s(false, false, 200)], "فلاشر همزمان استاندارد"),
  fx(-3, "چشمک سریع ۵۰", "سریع", [s(true, true, 50), s(false, false, 50)], "استروب پرسرعت دو طرف"),
  fx(-4, "چشمک متناوب ۵۰", "سریع", [s(true, false, 50), s(false, true, 50)], "چپ و راست خیلی سریع"),
  fx(-5, "استروب ۱۰۰", "سریع", [s(true, true, 100), s(false, false, 100)]),
  fx(-6, "متناوب ۱۰۰", "سریع", [s(true, false, 100), s(false, true, 100)]),
  fx(-7, "موجی ۱۵۰", "موجی", [s(true, false, 150), s(true, true, 150), s(false, true, 150), s(false, false, 150)]),
  fx(-8, "پلیسی کلاسیک", "پلیسی", [
    s(true, false, 80), s(false, false, 80), s(true, false, 80), s(false, false, 120),
    s(false, true, 80), s(false, false, 80), s(false, true, 80), s(false, false, 120),
  ], "سه‌تایی چپ، سه‌تایی راست"),
  fx(-9, "پلیسی تند", "پلیسی", [
    s(true, false, 55), s(false, false, 55), s(true, false, 55), s(false, false, 55),
    s(true, false, 55), s(false, false, 80),
    s(false, true, 55), s(false, false, 55), s(false, true, 55), s(false, false, 55),
    s(false, true, 55), s(false, false, 80),
  ]),
  fx(-10, "آمبولانسی", "پلیسی", [
    s(true, true, 90), s(false, false, 70), s(true, true, 90), s(false, false, 200),
    s(true, false, 120), s(false, true, 120), s(true, false, 120), s(false, true, 120),
  ]),
  fx(-11, "تپش قلب", "موجی", [s(true, true, 90), s(false, false, 110), s(true, true, 120), s(false, false, 580)]),
  fx(-12, "راهنما رفت‌وبرگشت", "کلاسیک", [s(true, false, 350), s(false, false, 100), s(false, true, 350), s(false, false, 100)]),
  fx(-13, "دابل فلاشر", "سریع", [s(true, true, 80), s(false, false, 80), s(true, true, 80), s(false, false, 360)]),
  fx(-14, "تریپل فلاشر", "سریع", [
    s(true, true, 70), s(false, false, 70), s(true, true, 70), s(false, false, 70),
    s(true, true, 70), s(false, false, 380),
  ]),
  fx(-15, "تک‌تک آرام", "کلاسیک", [s(true, false, 500), s(false, true, 500)]),
  fx(-16, "نگه‌داری چپ", "کلاسیک", [s(true, false, 900), s(false, true, 180), s(false, false, 120)]),
  fx(-17, "نگه‌داری راست", "کلاسیک", [s(false, true, 900), s(true, false, 180), s(false, false, 120)]),
  fx(-18, "پلکانی سریع", "موجی", [
    s(true, false, 70), s(false, true, 70), s(true, false, 110), s(false, true, 110),
    s(true, false, 160), s(false, true, 160), s(true, true, 220), s(false, false, 200),
  ]),
  fx(-19, "رقص شهاب", "ویژه", [
    s(true, false, 60), s(true, true, 60), s(false, true, 60), s(false, false, 180),
    s(false, true, 60), s(true, true, 60), s(true, false, 60), s(false, false, 180),
  ]),
  fx(-20, "اسکورت شب", "پلیسی", [
    s(true, true, 70), s(false, false, 60), s(true, false, 120), s(false, true, 120),
    s(true, true, 70), s(false, false, 250),
  ]),
  fx(-21, "زنگ خطر SOS", "ویژه", [
    s(true, true, 90), s(false, false, 90), s(true, true, 90), s(false, false, 90), s(true, true, 90), s(false, false, 220),
    s(true, true, 260), s(false, false, 100), s(true, true, 260), s(false, false, 100), s(true, true, 260), s(false, false, 220),
    s(true, true, 90), s(false, false, 90), s(true, true, 90), s(false, false, 90), s(true, true, 90), s(false, false, 450),
  ], "کد مورس اضطراری"),
  fx(-22, "رقص دیسکو", "ویژه", [
    s(true, false, 110), s(false, true, 110), s(true, true, 70), s(false, false, 70),
    s(true, true, 70), s(false, false, 70), s(false, true, 110), s(true, false, 110),
  ]),
  fx(-23, "جلوه‌نمایی آرام", "موجی", [s(true, false, 600), s(true, true, 400), s(false, true, 600), s(false, false, 400)]),
  fx(-24, "تایم‌پالس ۲۰۰/۴۰۰", "کلاسیک", [s(true, true, 200), s(false, false, 400)]),
  fx(-25, "شلاق چپ به راست", "سریع", [
    s(true, false, 50), s(false, false, 50), s(true, false, 50), s(true, true, 90),
    s(false, true, 50), s(false, false, 50), s(false, true, 50), s(false, false, 200),
  ]),
  fx(-26, "تندرو جاده", "سریع", [s(true, false, 75), s(false, true, 75), s(true, true, 75), s(false, false, 75)]),
  fx(-27, "فلاشر اروپایی", "پلیسی", [
    s(true, false, 100), s(false, false, 60), s(true, false, 100), s(false, false, 60),
    s(true, true, 140), s(false, false, 60),
    s(false, true, 100), s(false, false, 60), s(false, true, 100), s(false, false, 60),
  ]),
  fx(-28, "بیداری صبح", "موجی", [
    s(true, false, 400), s(false, false, 150), s(true, true, 120), s(false, false, 150),
    s(false, true, 400), s(false, false, 150),
  ]),
  fx(-29, "اکو دوطرفه", "موجی", [
    s(true, false, 180), s(false, false, 90), s(false, true, 90), s(false, false, 90),
    s(true, false, 90), s(false, false, 90), s(false, true, 180), s(false, false, 200),
  ]),
  fx(-30, "ضربه کوتاه جفت", "سریع", [s(true, true, 45), s(false, false, 160)]),
  fx(-31, "آتش‌نشانی", "پلیسی", [
    s(true, false, 120), s(true, true, 60), s(false, true, 120), s(true, true, 60),
    s(true, false, 120), s(false, false, 120),
  ]),
  fx(-32, "تغییر فاز تدریجی", "موجی", [
    s(true, false, 260), s(false, true, 260), s(true, false, 190), s(false, true, 190),
    s(true, false, 120), s(false, true, 120), s(true, false, 70), s(false, true, 70),
    s(true, true, 220), s(false, false, 160),
  ]),
  fx(-33, "خط‌کشی ریتمیک", "ویژه", [
    s(true, true, 100), s(false, false, 100), s(true, false, 200), s(false, true, 200),
    s(true, true, 100), s(false, false, 250),
  ]),
  fx(-34, "نئون کلاب", "ویژه", [
    s(true, false, 80), s(false, true, 80), s(true, false, 80), s(false, true, 80),
    s(true, true, 160), s(false, false, 80), s(true, true, 160), s(false, false, 240),
  ]),
  fx(-35, "ثابت جفت روشن", "کلاسیک", [s(true, true, 1000)], "هر دو چراغ همزمان روشن"),
  fx(-36, "چپ ثابت", "کلاسیک", [s(true, false, 1000)]),
  fx(-37, "راست ثابت", "کلاسیک", [s(false, true, 1000)]),
  fx(-38, "کارناوال سریع", "ویژه", [
    s(true, false, 60), s(false, true, 60), s(true, true, 60), s(false, false, 60),
    s(false, true, 60), s(true, false, 60), s(true, true, 120), s(false, false, 120),
  ]),
  fx(-39, "های‌لایت نمایشگاه", "ویژه", [
    s(true, false, 300), s(true, true, 150), s(false, true, 300), s(false, false, 150),
    s(true, true, 80), s(false, false, 80), s(true, true, 80), s(false, false, 350),
  ], "مخصوص پارک و عکاسی"),
];

export const SAFETY_MESSAGES = [
  {
    title: "رانندگی با آرامش",
    body: "در جاده‌های شلوغ، قبل از هر تغییری اول حواست به جاده و مسیر باشه. خاص بودن با امنیت معنا داره!",
  },
  {
    title: "کمربند و ایمنی",
    body: "چه در شهر چه در بزرگراه، استفاده از افکت‌های نمایشی را فقط در حالت پارک یا مسیرهای ایمن انجام بده.",
  },
  {
    title: "احترام به رانندگان دیگر",
    body: "استروب و افکت‌های سریع در شب ممکن است دید راننده مقابل را مختل کند؛ باهوش و حرفه‌ای بران.",
  },
  {
    title: "کنترل کیت",
    body: "قبل از حرکت از ثابت بودن نصب ماژول و سیم‌کشی مطمئن شو تا همیشه بدون دغدغه لذت ببری.",
  },
];
