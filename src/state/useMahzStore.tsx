import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getDemoTracks } from "../audio/demoBeatGenerator";
import {
  INITIAL_MUSIC_PLAYBACK_STATE,
  MusicPlaybackState,
  MusicSyncEngine,
} from "../audio/musicSyncEngine";
import { EspKitClient } from "../data/espKitClient";
import { MusicLightQueue } from "../data/musicLightQueue";
import {
  loadCustomEffects,
  loadSavedPlaylists,
  loadSettings,
  saveCustomEffects,
  savePlaylists,
  saveSettings,
} from "../data/storage";
import {
  AppDestination,
  AudioTrackItem,
  BikeModel,
  BuilderState,
  BuilderSubTab,
  CarBodyColor,
  CarModel,
  ConnectionMode,
  DEFAULT_SHOWROOM_LIGHT,
  EffectSequenceItem,
  EffectStep,
  EffectsLayoutStyle,
  LightEffect,
  MainTab,
  MusicPlaylist,
  MusicSettings,
  PRESET_EFFECTS,
  ShowroomCamera,
  ShowroomEnv,
  ShowroomLightState,
  SignalPosition,
  StoredAppSettings,
  ThemeMode,
  TurnSignalColor,
  VehicleType,
  effectToCsv,
  formatSpeedLabel,
  getScaledSequenceSteps,
  nextComposerSpeed,
  parseCsvSteps,
  scaledDurationMs,
} from "../models/types";

export interface LampVisualState {
  lamp0On: boolean;
  lamp1On: boolean;
}

export type MusicConflictAction =
  | { kind: "runEffect"; effect: LightEffect }
  | { kind: "toggleComposer" }
  | { kind: "toggleBuilderPreview" }
  | { kind: "toggleManualChannel"; channel: number }
  | { kind: "toggleBothManual" }
  | { kind: "playTrack"; index: number }
  | { kind: "resumeMusic" }
  | { kind: "playAllFromStart" }
  | { kind: "playShuffleStart" };

export interface PendingMusicConflict {
  actionLabel: string;
  trackTitle: string;
  action: MusicConflictAction;
  isEffectRunning?: boolean;
}

export type WifiSaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "success"; message: string }
  | { kind: "error"; message: string };

const PREVIEW_EDIT_LOCK_MSG = "اول پیش‌نمایش را غیرفعال کنید، بعد ویرایش کنید";

const DEFAULT_BUILDER_STATE: BuilderState = {
  subTab: BuilderSubTab.STRUCTURE,
  editingEffectId: 0,
  effectName: "",
  steps: [
    { ch0: false, ch1: true, durationMs: 200 },
    { ch0: true, ch1: false, durationMs: 1000 },
  ],
  isPreviewing: false,
  statusMessage: null,
};

function buildAllPlaylists(
  demos: AudioTrackItem[],
  saved: MusicPlaylist[]
): MusicPlaylist[] {
  const demoPlaylist: MusicPlaylist = {
    id: -1,
    name: "بیت‌های آماده تست",
    tracks: demos,
    isDemoPlaylist: true,
  };
  return [demoPlaylist, ...saved.filter((p) => !p.isDemoPlaylist && p.id > 0)];
}

export interface MahzContextValue {
  destination: AppDestination;
  activeTab: MainTab;
  connectionMode: ConnectionMode;
  isWifiConnected: boolean;
  demoMode: boolean;
  lastLatencyMs: number | null;
  lastCommandLog: string;
  settings: StoredAppSettings;
  activeEffectName: string | null;
  customEffects: LightEffect[];
  builder: BuilderState;
  playlists: MusicPlaylist[];
  activePlaylistId: number;
  playlist: AudioTrackItem[];
  demoTracks: AudioTrackItem[];
  activeTrackIndex: number;
  searchQuery: string;
  pendingVehicle: VehicleType;
  pendingCarModel: CarModel;
  pendingBikeModel: BikeModel;
  pendingCh0Name: string;
  pendingCh1Name: string;
  pendingSwapChannels: boolean;
  composerItems: EffectSequenceItem[];
  showroomLight: ShowroomLightState;
  pendingMusicConflict: PendingMusicConflict | null;
  wifiSaveState: WifiSaveState;
  snackbarMessage: string | null;
  lampState: LampVisualState;
  musicState: MusicPlaybackState;
  effectiveIsDark: boolean;

  // Actions
  skipSplash: () => void;
  retryConnection: () => void;
  enableDemoMode: () => void;
  toggleDemoModeFromMain: () => void;
  selectVehicle: (vehicle: VehicleType) => void;
  selectPendingCarModel: (model: CarModel) => void;
  selectPendingBikeModel: (model: BikeModel) => void;
  selectCarModel: (model: CarModel) => void;
  selectBikeModel: (model: BikeModel) => void;
  proceedToCalibration: () => void;
  backToVehiclePick: () => void;
  backToVehicleModel: () => void;
  navigateOnboardingStep: (stepIndex: number) => void;
  updatePendingChannelName: (channel: number, value: string) => void;
  togglePendingSwapChannels: () => void;
  testChannelExclusive: (channel: number) => void;
  saveOnboardingAndEnterMain: () => void;
  finishIntro: () => void;
  resetSetup: () => void;
  selectTab: (tab: MainTab) => void;

  // Effects & manual
  toggleOrRunEffect: (effect: LightEffect) => void;
  stopAllOutputs: (sendToDevice?: boolean) => void;
  toggleManualChannel: (channel: number) => void;
  toggleBothManual: () => void;
  setSpeedMultiplier: (speed: number) => void;
  setEffectSpeed: (effect: LightEffect, speed: number) => void;
  confirmPendingMusicConflict: (autoStopNextTime: boolean) => void;
  dismissPendingMusicConflict: () => void;
  setAutoStopMusicOnEffect: (enabled: boolean) => void;

  // Composer
  addComposerItem: (effect: LightEffect, repeatCount: number) => void;
  updateComposerItemRepeat: (uid: number, delta: number) => void;
  cycleComposerItemSpeed: (uid: number) => void;
  moveComposerItem: (index: number, delta: number) => void;
  removeComposerItem: (uid: number) => void;
  clearComposer: () => void;
  toggleRunComposer: () => void;
  saveComposerAsCustomEffect: (name: string) => boolean;

  // Builder
  setBuilderSubTab: (subTab: BuilderSubTab) => void;
  notifyBuilderPreviewLocked: () => void;
  setBuilderName: (name: string) => void;
  toggleBuilderStepChannel: (index: number, channel: number) => void;
  updateBuilderStepDuration: (index: number, durationMs: number) => void;
  addBuilderStep: () => void;
  duplicateBuilderStep: (index: number) => void;
  removeBuilderStep: (index: number) => void;
  clearBuilderSteps: () => void;
  loadEffectIntoBuilder: (effect: LightEffect) => void;
  toggleBuilderPreview: () => void;
  saveBuilderEffect: () => void;
  importCsvIntoBuilder: (csvText: string) => boolean;
  deleteCustomEffect: (effect: LightEffect) => void;

  // Music
  createPlaylist: (name: string) => void;
  selectPlaylist: (playlistId: number) => void;
  renamePlaylist: (playlistId: number, newName: string) => void;
  deletePlaylist: (playlistId: number) => void;
  loadPickedAudioFiles: (files: File[]) => void;
  removeTrackFromPlaylist: (index: number) => void;
  moveTrackInPlaylist: (index: number, delta: number) => void;
  clearActivePlaylist: () => void;
  restoreDemoPlaylist: () => void;
  playTrackAt: (index: number) => void;
  toggleMusicPlayPause: () => void;
  playNextTrack: (autoAdvance?: boolean) => void;
  playPrevTrack: () => void;
  playAllFromStart: () => void;
  playShuffleStart: () => void;
  seekMusicTo: (posMs: number) => void;
  setSearchQuery: (q: string) => void;
  updateMusicSettings: (transform: (prev: MusicSettings) => MusicSettings) => void;

  // Settings & showroom
  saveDeviceIp: (ip: string) => void;
  setBindWifi: (bind: boolean) => void;
  clearWifiSaveState: () => void;
  saveWifiApSettings: (ssid: string, password: string, maxUsers: number) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setEffectsLayoutStyle: (style: EffectsLayoutStyle) => void;
  selectTurnSignalColor: (color: TurnSignalColor) => void;
  setSignalPositions: (positions: SignalPosition[]) => void;
  toggleSignalPosition: (position: SignalPosition) => void;
  selectCarBodyColor: (color: CarBodyColor) => void;
  selectBikePaintId: (paintId: string) => void;
  setShowroomHeadlightMode: (mode: number) => void;
  toggleShowroomFogLight: () => void;
  toggleShowroomBrakeLight: () => void;
  toggleShowroomReverseLight: () => void;
  toggleShowroomWheelsSpin: () => void;
  toggleShowroomAutoRotate: () => void;
  setShowroomEnv: (env: ShowroomEnv) => void;
  setShowroomCamera: (camera: ShowroomCamera) => void;
  triggerShowroomFlash: () => void;
  triggerShowroomWelcomeShow: () => void;
  setSwapChannels: (enabled: boolean) => void;
  updateVehicleAndChannels: (
    vehicle: VehicleType,
    ch0: string,
    ch1: string,
    swapChannels: boolean,
    carModel: CarModel,
    bikeModel: BikeModel
  ) => void;
  clearSnackbar: () => void;
  showSnackbar: (msg: string) => void;
}

const MahzContext = createContext<MahzContextValue | null>(null);

export const MahzProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialSettings = useMemo(() => loadSettings(), []);
  const initialDemos = useMemo(() => getDemoTracks(), []);
  const initialSavedPlaylists = useMemo(() => loadSavedPlaylists(), []);
  const initialMerged = useMemo(
    () => buildAllPlaylists(initialDemos, initialSavedPlaylists),
    [initialDemos, initialSavedPlaylists]
  );

  const [destination, setDestination] = useState<AppDestination>(AppDestination.SPLASH);
  const [activeTab, setActiveTab] = useState<MainTab>(MainTab.EFFECTS);
  const [connectionMode, setConnectionMode] = useState<ConnectionMode>(ConnectionMode.CHECKING);
  const [isWifiConnected, setIsWifiConnected] = useState<boolean>(
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  const [demoMode, setDemoMode] = useState(false);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);
  const [lastCommandLog, setLastCommandLog] = useState("در انتظار برقراری ارتباط…");
  const [settings, setSettings] = useState<StoredAppSettings>(initialSettings);
  const [activeEffectName, setActiveEffectName] = useState<string | null>(
    initialSettings.lastActiveEffectName
  );
  const [customEffects, setCustomEffects] = useState<LightEffect[]>(() => loadCustomEffects());
  const [builder, setBuilder] = useState<BuilderState>(DEFAULT_BUILDER_STATE);
  const [playlists, setPlaylists] = useState<MusicPlaylist[]>(initialMerged);
  const [activePlaylistId, setActivePlaylistId] = useState<number>(-1);
  const [demoTracks, setDemoTracks] = useState<AudioTrackItem[]>(initialDemos);
  const [activeTrackIndex, setActiveTrackIndex] = useState<number>(-1);
  const [searchQuery, setSearchQuery] = useState("");

  const [pendingVehicle, setPendingVehicle] = useState<VehicleType>(initialSettings.vehicleType);
  const [pendingCarModel, setPendingCarModel] = useState<CarModel>(initialSettings.carModel);
  const [pendingBikeModel, setPendingBikeModel] = useState<BikeModel>(initialSettings.bikeModel);
  const [pendingCh0Name, setPendingCh0Name] = useState<string>(initialSettings.channel0Name);
  const [pendingCh1Name, setPendingCh1Name] = useState<string>(initialSettings.channel1Name);
  const [pendingSwapChannels, setPendingSwapChannels] = useState<boolean>(
    initialSettings.swapChannels
  );

  const [composerItems, setComposerItems] = useState<EffectSequenceItem[]>([]);
  const [showroomLight, setShowroomLight] = useState<ShowroomLightState>({
    ...DEFAULT_SHOWROOM_LIGHT,
    autoRotate: initialSettings.showroomAutoRotate,
  });
  const [pendingMusicConflict, setPendingMusicConflict] = useState<PendingMusicConflict | null>(
    null
  );
  const [wifiSaveState, setWifiSaveState] = useState<WifiSaveState>({ kind: "idle" });
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const [lampState, setLampState] = useState<LampVisualState>({ lamp0On: false, lamp1On: false });
  const [musicState, setMusicState] = useState<MusicPlaybackState>(INITIAL_MUSIC_PLAYBACK_STATE);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : true
  );

  const activePlaylist = useMemo(
    () => playlists.find((p) => p.id === activePlaylistId) ?? playlists[0],
    [playlists, activePlaylistId]
  );
  const playlist = useMemo(() => activePlaylist?.tracks ?? [], [activePlaylist]);

  // Refs for latest values inside timers/callbacks
  const settingsRef = useRef(settings);
  const demoModeRef = useRef(demoMode);
  const destinationRef = useRef(destination);
  const activeEffectNameRef = useRef(activeEffectName);
  const customEffectsRef = useRef(customEffects);
  const builderRef = useRef(builder);
  const composerItemsRef = useRef(composerItems);
  const lampStateRef = useRef(lampState);
  const playlistRef = useRef(playlist);
  const activeTrackIndexRef = useRef(activeTrackIndex);
  const musicStateRef = useRef(musicState);

  settingsRef.current = settings;
  demoModeRef.current = demoMode;
  destinationRef.current = destination;
  activeEffectNameRef.current = activeEffectName;
  customEffectsRef.current = customEffects;
  builderRef.current = builder;
  composerItemsRef.current = composerItems;
  lampStateRef.current = lampState;
  playlistRef.current = playlist;
  activeTrackIndexRef.current = activeTrackIndex;
  musicStateRef.current = musicState;

  const espClientRef = useRef<EspKitClient>(new EspKitClient());
  const effectSessionIdRef = useRef(0);
  const effectTimerRef = useRef<number | null>(null);
  const composerSeqIdRef = useRef(1);
  const composerLoopTimerRef = useRef<number | null>(null);
  const composerRestartTimerRef = useRef<number | null>(null);
  const speedSyncTimerRef = useRef<number | null>(null);
  const deviceFxLoopActiveRef = useRef(false);
  const isMusicSessionActiveRef = useRef(false);
  const isDevicePairedOnlineRef = useRef(false);
  const hasPlayedHandshakeRef = useRef(Boolean(initialSettings.lastActiveEffectName));
  const sessionRepeatOneRef = useRef(false);

  const clearEffectTimer = useCallback(() => {
    if (effectTimerRef.current !== null) {
      window.clearTimeout(effectTimerRef.current);
      effectTimerRef.current = null;
    }
  }, []);

  const clearComposerTimers = useCallback(() => {
    if (composerLoopTimerRef.current !== null) {
      window.clearTimeout(composerLoopTimerRef.current);
      composerLoopTimerRef.current = null;
    }
    if (composerRestartTimerRef.current !== null) {
      window.clearTimeout(composerRestartTimerRef.current);
      composerRestartTimerRef.current = null;
    }
  }, []);

  // Persist settings, custom effects, and playlists
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveCustomEffects(customEffects);
  }, [customEffects]);

  useEffect(() => {
    savePlaylists(playlists);
  }, [playlists]);

  // System dark mode listener
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  const effectiveIsDark =
    settings.themeMode === ThemeMode.DARK
      ? true
      : settings.themeMode === ThemeMode.LIGHT
      ? false
      : systemPrefersDark;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", effectiveIsDark ? "dark" : "light");
  }, [effectiveIsDark]);

  // Auto-dismiss snackbar
  useEffect(() => {
    if (!snackbarMessage) return;
    const t = window.setTimeout(() => setSnackbarMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [snackbarMessage]);

  const reportCommandOutcome = useCallback((ok: boolean, latencyMs: number | null = null) => {
    if (demoModeRef.current) return;
    if (ok) {
      isDevicePairedOnlineRef.current = true;
      setConnectionMode(ConnectionMode.ONLINE);
      setIsWifiConnected(true);
      if (latencyMs !== null) setLastLatencyMs(latencyMs);
    } else {
      const wifi = espClientRef.current.isWifiConnected();
      if (!wifi || espClientRef.current.consecutiveFailures >= 5) {
        isDevicePairedOnlineRef.current = false;
        setConnectionMode(ConnectionMode.OFFLINE);
        setIsWifiConnected(wifi);
        setLastLatencyMs(null);
        setLastCommandLog(
          !wifi ? "وای‌فای دستگاه قطع شد" : espClientRef.current.lastErrorReason ?? "عدم پاسخ از برد"
        );
      }
    }
  }, []);

  const musicEngineRef = useRef<MusicSyncEngine | null>(null);
  const musicLightQueueRef = useRef<MusicLightQueue | null>(null);

  if (!musicLightQueueRef.current) {
    musicLightQueueRef.current = new MusicLightQueue({
      transport: {
        sendLampState: async (c0, c1) => {
          const s = settingsRef.current;
          const hw0 = s.swapChannels ? c1 : c0;
          const hw1 = s.swapChannels ? c0 : c1;
          const ok = await espClientRef.current.sendMusicState(
            s.deviceIp,
            hw0,
            hw1,
            demoModeRef.current
          );
          if (ok) deviceFxLoopActiveRef.current = hw0 || hw1;
          return ok;
        },
        ping: async () => {
          const res = await espClientRef.current.pingReconnect(settingsRef.current.deviceIp);
          return { online: res.online, latencyMs: res.latencyMs };
        },
        lastLatencyMs: () => espClientRef.current.lastCommandLatencyMs,
      },
      isDemoMode: () => demoModeRef.current,
      isPlaybackActive: () => musicEngineRef.current?.getState().isPlaying ?? false,
      onConnectionStateChanged: (reconnecting, latencyMs) => {
        if (demoModeRef.current) return;
        if (reconnecting) {
          isDevicePairedOnlineRef.current = false;
          setConnectionMode(ConnectionMode.OFFLINE);
          setLastLatencyMs(null);
          setLastCommandLog("ارتباط قطع شد · تلاش خودکار برای اتصال مجدد…");
        } else {
          isDevicePairedOnlineRef.current = true;
          setConnectionMode(ConnectionMode.ONLINE);
          setIsWifiConnected(true);
          if (latencyMs !== null) setLastLatencyMs(latencyMs);
          setLastCommandLog("ارتباط موزیک با کیت برقرار شد · ادامه ریتم ✓");
        }
      },
      onCommandOutcome: (ok, latencyMs) => {
        if (!demoModeRef.current) reportCommandOutcome(ok, latencyMs);
      },
    });
  }

  const startEffectLoop = useCallback(
    (
      steps: EffectStep[],
      speedMultiplier: number,
      originMs: number,
      anchorToFirstStep = false
    ) => {
      clearEffectTimer();
      if (steps.length === 0) return;
      const durations = steps.map((st) => scaledDurationMs(st, speedMultiplier));
      const cycleMs = Math.max(20, durations.reduce((a, b) => a + b, 0));

      if (steps.length === 1) {
        setLampState({ lamp0On: steps[0].ch0, lamp1On: steps[0].ch1 });
        return;
      }

      if (anchorToFirstStep) {
        setLampState({ lamp0On: steps[0].ch0, lamp1On: steps[0].ch1 });
      }

      const tick = () => {
        const now = performance.now();
        const elapsed = Math.max(0, now - originMs);
        const pos = elapsed % cycleMs;
        let stepEnd = 0;
        let idx = 0;
        for (let i = 0; i < durations.length; i++) {
          stepEnd += durations[i];
          if (pos < stepEnd) {
            idx = i;
            break;
          }
        }
        const st = steps[idx];
        setLampState({ lamp0On: st.ch0, lamp1On: st.ch1 });
        const remaining = Math.max(12, stepEnd - pos);
        effectTimerRef.current = window.setTimeout(tick, remaining);
      };

      if (anchorToFirstStep) {
        effectTimerRef.current = window.setTimeout(tick, Math.max(12, durations[0]));
      } else {
        tick();
      }
    },
    [clearEffectTimer]
  );

  const speedForEffect = useCallback((effect: LightEffect, isPreview = false): number => {
    if (isPreview || effect.name === "__composer__" || effect.name === "__handshake__") {
      return 1.0;
    }
    const g = Math.max(0.25, Math.min(3.0, settingsRef.current.speedMultiplier || 1.0));
    const p = Math.max(0.25, Math.min(3.0, settingsRef.current.effectSpeeds[effect.id] ?? 1.0));
    return Math.max(0.25, Math.min(3.0, g * p));
  }, []);

  const stopAllOutputs = useCallback(
    (sendToDevice = true) => {
      effectSessionIdRef.current += 1;
      clearEffectTimer();
      clearComposerTimers();
      if (speedSyncTimerRef.current !== null) {
        window.clearTimeout(speedSyncTimerRef.current);
        speedSyncTimerRef.current = null;
      }
      isMusicSessionActiveRef.current = false;
      musicLightQueueRef.current?.pauseAndTurnOff(false);
      musicEngineRef.current?.pause();
      deviceFxLoopActiveRef.current = false;
      setLampState({ lamp0On: false, lamp1On: false });
      setActiveEffectName(null);
      setBuilder((prev) => ({
        ...prev,
        isPreviewing: false,
        statusMessage: prev.statusMessage === PREVIEW_EDIT_LOCK_MSG ? null : prev.statusMessage,
      }));
      setPendingMusicConflict(null);
      setSettings((prev) => ({ ...prev, lastActiveEffectName: null }));

      if (sendToDevice) {
        void espClientRef.current
          .stop(settingsRef.current.deviceIp, demoModeRef.current)
          .then((ok) => {
            reportCommandOutcome(ok);
            setLastCommandLog(
              ok ? "توقف کامل خروجی (/stop) ✓" : "خطا در توقف خروجی (/stop) ✗"
            );
          });
      }
    },
    [clearComposerTimers, clearEffectTimer, reportCommandOutcome]
  );

  const performPlayTrackAtRef = useRef<(index: number, settledFromEffect?: boolean) => void>(
    () => {}
  );
  const pickNextTrackIndex = useCallback(
    (forceShuffle = false, wrapAtEnd = false): number | null => {
      const list = playlistRef.current;
      if (list.length === 0) return null;
      const ms = settingsRef.current.musicSettings;
      const currIdx = activeTrackIndexRef.current;
      if ((forceShuffle || ms.shuffle) && list.length > 1) {
        let r = currIdx;
        while (r === currIdx) r = Math.floor(Math.random() * list.length);
        return r;
      }
      const next = currIdx + 1;
      if (next >= list.length) return wrapAtEnd ? 0 : null;
      return next;
    },
    []
  );

  // Initialize MusicSyncEngine once
  useEffect(() => {
    const engine = new MusicSyncEngine({
      onStateChange: (next) => setMusicState(next),
      onLampStateChanged: (c0, c1) => {
        setLampState({ lamp0On: c0, lamp1On: c1 });
        const playing = musicEngineRef.current?.getState().isPlaying ?? false;
        if (!c0 && !c1 && !playing) {
          musicLightQueueRef.current?.pauseAndTurnOff(true);
        } else {
          musicLightQueueRef.current?.submit(c0, c1);
        }
      },
      onTrackEnded: () => {
        const ms = settingsRef.current.musicSettings;
        const currIdx = activeTrackIndexRef.current;
        const list = playlistRef.current;
        if ((ms.repeatOne || sessionRepeatOneRef.current) && currIdx >= 0 && currIdx < list.length) {
          performPlayTrackAtRef.current(currIdx, false);
          return;
        }
        const nextIdx = pickNextTrackIndex(false, false);
        if (nextIdx === null) {
          stopAllOutputs(true);
        } else {
          performPlayTrackAtRef.current(nextIdx, false);
        }
      },
      onError: (msg) => {
        isMusicSessionActiveRef.current = false;
        musicLightQueueRef.current?.pauseAndTurnOff(true);
        setLampState({ lamp0On: false, lamp1On: false });
        setLastCommandLog(msg);
        setSnackbarMessage(msg);
      },
    });
    engine.updateSettings(settingsRef.current.musicSettings);
    musicEngineRef.current = engine;

    return () => {
      musicLightQueueRef.current?.close();
      engine.dispose();
    };
  }, [pickNextTrackIndex, stopAllOutputs]);

  // Keep MusicSyncEngine settings synced
  useEffect(() => {
    musicEngineRef.current?.updateSettings(settings.musicSettings);
  }, [settings.musicSettings]);

  const finishSplash = useCallback(() => {
    setDestination((curr) => {
      if (curr !== AppDestination.SPLASH) return curr;
      if (connectionMode !== ConnectionMode.ONLINE && !demoModeRef.current) {
        return AppDestination.CONNECT;
      }
      return settingsRef.current.onboardingDone
        ? AppDestination.MAIN
        : AppDestination.VEHICLE_PICK;
    });
  }, [connectionMode]);

  const probeDevice = useCallback(async (ip: string) => {
    setConnectionMode(ConnectionMode.CHECKING);
    setIsWifiConnected(espClientRef.current.isWifiConnected());
    const result = await espClientRef.current.ping(ip, 1200);
    isDevicePairedOnlineRef.current = result.online;
    setConnectionMode(
      demoModeRef.current
        ? ConnectionMode.DEMO
        : result.online
        ? ConnectionMode.ONLINE
        : ConnectionMode.OFFLINE
    );
    setIsWifiConnected(result.wifiConnected);
    setLastLatencyMs(result.latencyMs);
    setLastCommandLog(
      result.online
        ? `پاسخ از ${result.endpoint} (${result.latencyMs}ms)`
        : !result.wifiConnected
        ? "وای‌فای دستگاه متصل نیست"
        : `عدم پاسخ از ${result.endpoint}`
    );
    return result;
  }, []);

  // Initial splash probe
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!cancelled) {
        setDestination((curr) => {
          if (curr !== AppDestination.SPLASH) return curr;
          if (!isDevicePairedOnlineRef.current && !demoModeRef.current) {
            return AppDestination.CONNECT;
          }
          return settingsRef.current.onboardingDone
            ? AppDestination.MAIN
            : AppDestination.VEHICLE_PICK;
        });
      }
    }, 2400);

    void probeDevice(settingsRef.current.deviceIp);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [probeDevice]);

  // Auto-polling when not in demo mode
  useEffect(() => {
    const interval = window.setInterval(() => {
      const dest = destinationRef.current;
      if (demoModeRef.current || dest === AppDestination.SPLASH) return;
      if (isMusicSessionActiveRef.current && musicStateRef.current.isPlaying) return;
      if (performance.now() - espClientRef.current.lastRequestAtMs < 4000) return;

      void espClientRef.current.ping(settingsRef.current.deviceIp, 1200).then((res) => {
        if (demoModeRef.current) return;
        isDevicePairedOnlineRef.current = res.online;
        setConnectionMode(res.online ? ConnectionMode.ONLINE : ConnectionMode.OFFLINE);
        setIsWifiConnected(res.wifiConnected);
        setLastLatencyMs(res.latencyMs);
        if (res.online && destinationRef.current === AppDestination.CONNECT) {
          setDestination(
            settingsRef.current.onboardingDone
              ? AppDestination.MAIN
              : AppDestination.VEHICLE_PICK
          );
        }
      });
    }, 5500);
    return () => window.clearInterval(interval);
  }, []);

  // Online/offline browser event listener
  useEffect(() => {
    const onOnline = () => {
      setIsWifiConnected(true);
      if (isMusicSessionActiveRef.current && musicStateRef.current.isPlaying) {
        musicLightQueueRef.current?.notifyNetworkAvailable();
      }
    };
    const onOffline = () => {
      setIsWifiConnected(false);
      if (!demoModeRef.current) setConnectionMode(ConnectionMode.OFFLINE);
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  // --- Effects Execution ---
  const runEffect = useCallback(
    (effect: LightEffect, isPreview = false, settledFromMusic = false) => {
      const hadActiveLoop =
        settledFromMusic || deviceFxLoopActiveRef.current || musicStateRef.current.isPlaying;
      isMusicSessionActiveRef.current = false;
      musicLightQueueRef.current?.pauseAndTurnOff(false);
      musicEngineRef.current?.pause();
      if (speedSyncTimerRef.current !== null) {
        window.clearTimeout(speedSyncTimerRef.current);
        speedSyncTimerRef.current = null;
      }
      clearComposerTimers();
      clearEffectTimer();
      const sessionId = ++effectSessionIdRef.current;

      const steps = effect.steps.length > 0 ? effect.steps : [{ ch0: true, ch1: true, durationMs: 500 }];
      const appliedSpeed = speedForEffect(effect, isPreview);
      const displayLabel =
        effect.name === "__composer__" ? "افکت ترکیبی" : `افکت «${effect.name}»`;

      setLampState({ lamp0On: steps[0].ch0, lamp1On: steps[0].ch1 });
      const nextActiveName = isPreview ? "__preview__" : effect.name;
      setActiveEffectName(nextActiveName);
      setBuilder((prev) => ({ ...prev, isPreviewing: isPreview }));
      setPendingMusicConflict(null);

      if (!isPreview && effect.name !== "__handshake__") {
        hasPlayedHandshakeRef.current = true;
        setSettings((prev) => ({ ...prev, lastActiveEffectName: effect.name }));
      }

      if (demoModeRef.current) {
        deviceFxLoopActiveRef.current = true;
        startEffectLoop(steps, appliedSpeed, performance.now(), true);
        setLastCommandLog(`اجرای ${displayLabel} (${steps.length} مرحله) ✓`);
        return;
      }

      const s = settingsRef.current;
      const csv = effectToCsv(steps, appliedSpeed, s.swapChannels);
      const runSend = async () => {
        if (hadActiveLoop) {
          await new Promise((r) => setTimeout(r, 80));
          if (sessionId !== effectSessionIdRef.current) return;
        }
        const res = await espClientRef.current.sendEffectCsvWithTiming(s.deviceIp, csv, false, 1400);
        if (sessionId !== effectSessionIdRef.current) return;
        if (res.ok) {
          reportCommandOutcome(true, res.latencyMs);
          deviceFxLoopActiveRef.current = true;
          startEffectLoop(steps, appliedSpeed, res.estimatedDeviceStartMs, false);
          setLastCommandLog(`ارسال ${displayLabel} (${steps.length} مرحله) ✓`);
        } else {
          reportCommandOutcome(false);
          deviceFxLoopActiveRef.current = false;
          setLampState({ lamp0On: false, lamp1On: false });
          setActiveEffectName(null);
          setBuilder((prev) => ({ ...prev, isPreviewing: false }));
          setLastCommandLog(`ارسال ${displayLabel} (${steps.length} مرحله) ✗`);
          setSnackbarMessage("خطا در ارسال افکت به کیت");
        }
      };
      void runSend();
    },
    [clearComposerTimers, clearEffectTimer, reportCommandOutcome, speedForEffect, startEffectLoop]
  );

  const restartComposerPlayback = useCallback(
    (settledFromMusic = false) => {
      const items = composerItemsRef.current;
      if (items.length === 0) return;

      const hadActiveLoop =
        settledFromMusic || deviceFxLoopActiveRef.current || musicStateRef.current.isPlaying;
      isMusicSessionActiveRef.current = false;
      musicLightQueueRef.current?.pauseAndTurnOff(false);
      musicEngineRef.current?.pause();
      clearComposerTimers();
      clearEffectTimer();

      const flattened = items.flatMap((item) => {
        const sc = getScaledSequenceSteps(item);
        const rep = Math.max(1, Math.min(20, item.repeatCount || 1));
        const out: EffectStep[] = [];
        for (let i = 0; i < rep; i++) out.push(...sc);
        return out;
      });

      if (flattened.length === 0) return;
      if (flattened.length <= 72) {
        runEffect({ id: -999, name: "__composer__", steps: flattened, isPreset: false, category: "ترکیبی" }, false, hadActiveLoop);
        return;
      }

      // Stream segments for large sequences
      const sessionId = ++effectSessionIdRef.current;
      setActiveEffectName("__composer__");
      setBuilder((prev) => ({ ...prev, isPreviewing: false }));
      setPendingMusicConflict(null);

      let idx = 0;
      const playSegment = async () => {
        if (sessionId !== effectSessionIdRef.current) return;
        const currItems = composerItemsRef.current;
        if (currItems.length === 0) {
          stopAllOutputs(true);
          return;
        }
        const item = currItems[idx % currItems.length];
        const steps = getScaledSequenceSteps(item);
        const rep = Math.max(1, Math.min(20, item.repeatCount || 1));
        const s = settingsRef.current;
        const demo = demoModeRef.current;

        let originMs = performance.now();
        if (!demo) {
          const csv = effectToCsv(steps, 1.0, s.swapChannels);
          const res = await espClientRef.current.sendEffectCsvWithTiming(s.deviceIp, csv, false);
          if (sessionId !== effectSessionIdRef.current) return;
          if (!res.ok) {
            reportCommandOutcome(false);
            setActiveEffectName(null);
            setLampState({ lamp0On: false, lamp1On: false });
            setSnackbarMessage("خطا در ارسال افکت ترکیبی به کیت");
            return;
          }
          originMs = res.estimatedDeviceStartMs;
          reportCommandOutcome(true, res.latencyMs);
        }
        deviceFxLoopActiveRef.current = true;
        startEffectLoop(steps, 1.0, originMs, demo);
        const spdSuffix =
          Math.abs(item.speedMultiplier - 1) < 0.01 ? "" : ` · ${formatSpeedLabel(item.speedMultiplier)}`;
        setLastCommandLog(`اجرای ترکیبی: ${item.effect.name} (${rep}×${spdSuffix}) ✓`);

        const segMs = Math.max(40, steps.reduce((a, st) => a + st.durationMs, 0) * rep);
        idx += 1;
        composerLoopTimerRef.current = window.setTimeout(() => void playSegment(), segMs);
      };
      void playSegment();
    },
    [clearComposerTimers, clearEffectTimer, reportCommandOutcome, runEffect, startEffectLoop, stopAllOutputs]
  );

  const scheduleComposerRestart = useCallback(() => {
    if (composerRestartTimerRef.current !== null) {
      window.clearTimeout(composerRestartTimerRef.current);
    }
    composerRestartTimerRef.current = window.setTimeout(() => {
      if (activeEffectNameRef.current === "__composer__") {
        if (composerItemsRef.current.length === 0) {
          stopAllOutputs(true);
        } else {
          restartComposerPlayback();
        }
      }
    }, 130);
  }, [restartComposerPlayback, stopAllOutputs]);

  // Conflict helpers
  const requestMusicConflictOrRun = useCallback(
    (actionLabel: string, action: MusicConflictAction, runNow: () => void) => {
      if (!musicEngineRef.current?.getState().isPlaying) {
        runNow();
        return;
      }
      if (settingsRef.current.autoStopMusicOnEffect) {
        isMusicSessionActiveRef.current = false;
        musicLightQueueRef.current?.pauseAndTurnOff(false);
        musicEngineRef.current?.pause();
        runNow();
        return;
      }
      const trackTitle =
        playlistRef.current[activeTrackIndexRef.current]?.title?.trim() ?? "";
      setPendingMusicConflict({ actionLabel, trackTitle, action, isEffectRunning: false });
    },
    []
  );

  const activeEffectConflictLabel = useCallback((): string | null => {
    if (musicEngineRef.current?.getState().isPlaying) return null;
    const name = activeEffectNameRef.current;
    if (name === "__handshake__") return null;
    if (name === "__composer__") return "افکت ترکیبی";
    if (name === "__preview__" || builderRef.current.isPreviewing) return "پیش‌نمایش سازنده";
    if (name) return `افکت «${name}»`;
    if (lampStateRef.current.lamp0On || lampStateRef.current.lamp1On) return "چراغ‌های دستی";
    return null;
  }, []);

  const requestEffectConflictOrRun = useCallback(
    (requestedMusicLabel: string, action: MusicConflictAction, runNow: () => void) => {
      const label = activeEffectConflictLabel();
      if (!label || settingsRef.current.autoStopMusicOnEffect) {
        runNow();
        return;
      }
      setPendingMusicConflict({
        actionLabel: requestedMusicLabel,
        trackTitle: label,
        action,
        isEffectRunning: true,
      });
    },
    [activeEffectConflictLabel]
  );

  const performToggleManualChannel = useCallback(
    (channel: number, settledFromMusic = false) => {
      const wasFx =
        settledFromMusic || deviceFxLoopActiveRef.current || activeEffectNameRef.current !== null;
      effectSessionIdRef.current += 1;
      clearEffectTimer();
      clearComposerTimers();
      isMusicSessionActiveRef.current = false;
      musicLightQueueRef.current?.pauseAndTurnOff(false);
      musicEngineRef.current?.pause();

      const curr = lampStateRef.current;
      const new0 = channel === 0 ? !curr.lamp0On : curr.lamp0On;
      const new1 = channel === 1 ? !curr.lamp1On : curr.lamp1On;
      setLampState({ lamp0On: new0, lamp1On: new1 });
      setActiveEffectName(null);
      setBuilder((prev) => ({ ...prev, isPreviewing: false }));
      setPendingMusicConflict(null);

      const s = settingsRef.current;
      const demo = demoModeRef.current;
      const swap = s.swapChannels;
      const mapHw = (ch: number) => (swap ? 1 - ch : ch);

      void (async () => {
        if (wasFx && settledFromMusic && !demo) {
          await new Promise((r) => setTimeout(r, 70));
        }
        let ok = true;
        if (!new0 && !new1) {
          deviceFxLoopActiveRef.current = false;
          ok = await espClientRef.current.stop(s.deviceIp, demo);
        } else if (new0 && new1) {
          deviceFxLoopActiveRef.current = true;
          ok = await espClientRef.current.setBothChannels(s.deviceIp, true, demo, wasFx);
        } else if (wasFx) {
          const c0 = (swap ? new1 : new0) ? 1 : 0;
          const c1 = (swap ? new0 : new1) ? 1 : 0;
          ok = await espClientRef.current.sendEffectCsv(s.deviceIp, `1000\n${c0},${c1}`, demo);
          deviceFxLoopActiveRef.current = ok;
        } else {
          const targetOn = channel === 0 ? new0 : new1;
          ok = await espClientRef.current.setChannel(s.deviceIp, mapHw(channel), targetOn, demo);
        }
        reportCommandOutcome(ok, ok ? espClientRef.current.lastCommandLatencyMs : null);
        const targetOn = channel === 0 ? new0 : new1;
        setLastCommandLog(
          `کانال ${channel + 1}: ${targetOn ? "روشن" : "خاموش"}${ok ? " ✓" : " ✗"}`
        );
      })();
    },
    [clearComposerTimers, clearEffectTimer, reportCommandOutcome]
  );

  const performToggleBothManual = useCallback(
    (settledFromMusic = false) => {
      const wasFx =
        settledFromMusic || deviceFxLoopActiveRef.current || activeEffectNameRef.current !== null;
      effectSessionIdRef.current += 1;
      clearEffectTimer();
      clearComposerTimers();
      isMusicSessionActiveRef.current = false;
      musicLightQueueRef.current?.pauseAndTurnOff(false);
      musicEngineRef.current?.pause();

      const curr = lampStateRef.current;
      const bothOn = !(curr.lamp0On && curr.lamp1On);
      deviceFxLoopActiveRef.current = bothOn;
      setLampState({ lamp0On: bothOn, lamp1On: bothOn });
      setActiveEffectName(null);
      setBuilder((prev) => ({ ...prev, isPreviewing: false }));
      setPendingMusicConflict(null);

      const s = settingsRef.current;
      const demo = demoModeRef.current;
      void espClientRef.current
        .setBothChannels(s.deviceIp, bothOn, demo, wasFx)
        .then((ok) => {
          reportCommandOutcome(ok, ok ? espClientRef.current.lastCommandLatencyMs : null);
          setLastCommandLog(`هر دو کانال: ${bothOn ? "روشن" : "خاموش"}${ok ? " ✓" : " ✗"}`);
        });
    },
    [clearComposerTimers, clearEffectTimer, reportCommandOutcome]
  );

  const performPlayTrackAt = useCallback(
    (index: number, settledFromEffect = false) => {
      const list = playlistRef.current;
      if (index < 0 || index >= list.length) return;
      const hadActive =
        settledFromEffect ||
        deviceFxLoopActiveRef.current ||
        lampStateRef.current.lamp0On ||
        lampStateRef.current.lamp1On;

      effectSessionIdRef.current += 1;
      clearComposerTimers();
      clearEffectTimer();
      musicLightQueueRef.current?.resetSentCache();
      musicLightQueueRef.current?.startSession();
      if (hadActive) {
        deviceFxLoopActiveRef.current = false;
        musicLightQueueRef.current?.submit(false, false, true);
      }

      setActiveTrackIndex(index);
      setActiveEffectName(null);
      setBuilder((prev) => ({ ...prev, isPreviewing: false }));
      setPendingMusicConflict(null);
      isMusicSessionActiveRef.current = true;
      musicEngineRef.current?.playTrack(list[index]);
    },
    [clearComposerTimers, clearEffectTimer]
  );
  performPlayTrackAtRef.current = performPlayTrackAt;

  const performToggleMusicPlayPause = useCallback(
    (settledFromEffect = false) => {
      const currIdx = activeTrackIndexRef.current;
      if (currIdx < 0 || currIdx >= playlistRef.current.length) {
        if (playlistRef.current.length > 0) performPlayTrackAt(0, settledFromEffect);
        return;
      }
      const playing = musicEngineRef.current?.getState().isPlaying ?? false;
      if (!playing) {
        effectSessionIdRef.current += 1;
        clearComposerTimers();
        clearEffectTimer();
        musicLightQueueRef.current?.resetSentCache();
        musicLightQueueRef.current?.startSession();
        if (settledFromEffect || deviceFxLoopActiveRef.current) {
          deviceFxLoopActiveRef.current = false;
          musicLightQueueRef.current?.submit(false, false, true);
        }
        setActiveEffectName(null);
        setBuilder((prev) => ({ ...prev, isPreviewing: false }));
        setPendingMusicConflict(null);
        isMusicSessionActiveRef.current = true;
      } else {
        isMusicSessionActiveRef.current = false;
        musicLightQueueRef.current?.pauseAndTurnOff(true);
        setPendingMusicConflict(null);
      }
      musicEngineRef.current?.togglePlayPause();
    },
    [clearComposerTimers, clearEffectTimer, performPlayTrackAt]
  );

  const confirmPendingMusicConflict = useCallback(
    (autoStopNextTime: boolean) => {
      const pending = pendingMusicConflict;
      if (!pending) return;
      setPendingMusicConflict(null);
      if (autoStopNextTime) {
        setSettings((prev) => ({ ...prev, autoStopMusicOnEffect: true }));
      }
      if (!pending.isEffectRunning) {
        isMusicSessionActiveRef.current = false;
        musicLightQueueRef.current?.pauseAndTurnOff(false);
        musicEngineRef.current?.pause();
      }
      const act = pending.action;
      switch (act.kind) {
        case "runEffect":
          runEffect(act.effect, false, true);
          break;
        case "toggleComposer":
          restartComposerPlayback(true);
          break;
        case "toggleBuilderPreview":
          runEffect(
            {
              id: -998,
              name: "__preview__",
              steps: builderRef.current.steps,
              isPreset: false,
              category: "پیش‌نمایش",
            },
            true,
            true
          );
          break;
        case "toggleManualChannel":
          performToggleManualChannel(act.channel, true);
          break;
        case "toggleBothManual":
          performToggleBothManual(true);
          break;
        case "playTrack":
          performPlayTrackAt(act.index, true);
          break;
        case "resumeMusic":
          performToggleMusicPlayPause(true);
          break;
        case "playAllFromStart":
          setSettings((prev) => ({
            ...prev,
            musicSettings: { ...prev.musicSettings, shuffle: false },
          }));
          if (playlistRef.current.length > 0) performPlayTrackAt(0, true);
          break;
        case "playShuffleStart": {
          setSettings((prev) => ({
            ...prev,
            musicSettings: { ...prev.musicSettings, shuffle: true },
          }));
          const idx = pickNextTrackIndex(true, true);
          if (idx !== null) performPlayTrackAt(idx, true);
          break;
        }
      }
    },
    [
      pendingMusicConflict,
      performPlayTrackAt,
      performToggleBothManual,
      performToggleManualChannel,
      performToggleMusicPlayPause,
      pickNextTrackIndex,
      restartComposerPlayback,
      runEffect,
    ]
  );

  // Speed sync helper
  const syncActiveEffectSpeed = useCallback(
    (effect: LightEffect, nextGlobalSpeed?: number, nextEffectSpeeds?: Record<number, number>) => {
      if (speedSyncTimerRef.current !== null) {
        window.clearTimeout(speedSyncTimerRef.current);
      }
      speedSyncTimerRef.current = window.setTimeout(() => {
        const activeName = activeEffectNameRef.current;
        if (
          !activeName ||
          activeName === "__preview__" ||
          activeName === "__handshake__" ||
          activeName === "__composer__" ||
          builderRef.current.isPreviewing ||
          activeName !== effect.name
        ) {
          return;
        }
        const g = nextGlobalSpeed ?? settingsRef.current.speedMultiplier;
        const map = nextEffectSpeeds ?? settingsRef.current.effectSpeeds;
        const p = map[effect.id] ?? 1.0;
        const effective = Math.max(0.25, Math.min(3.0, g * p));
        if (demoModeRef.current) {
          startEffectLoop(effect.steps, effective, performance.now(), false);
          setLastCommandLog(`سرعت «${effect.name}» روی ${formatSpeedLabel(effective)} تنظیم شد ✓`);
        } else {
          const s = settingsRef.current;
          const csv = effectToCsv(effect.steps, effective, s.swapChannels);
          void espClientRef.current
            .sendEffectCsvWithTiming(s.deviceIp, csv, false, 1200)
            .then((res) => {
              reportCommandOutcome(res.ok, res.latencyMs);
              if (res.ok) {
                startEffectLoop(effect.steps, effective, res.estimatedDeviceStartMs, false);
                setLastCommandLog(
                  `سرعت «${effect.name}» روی کیت به‌روز شد (${formatSpeedLabel(effective)}) ✓`
                );
              } else {
                setLastCommandLog("خطا در ارسال سرعت جدید به کیت ✗");
              }
            });
        }
      }, 90);
    },
    [reportCommandOutcome, startEffectLoop]
  );

  // Public API callbacks
  const retryConnection = useCallback(() => {
    void probeDevice(settingsRef.current.deviceIp).then((res) => {
      if (res.online && destinationRef.current === AppDestination.CONNECT) {
        setDestination(
          settingsRef.current.onboardingDone
            ? AppDestination.MAIN
            : AppDestination.VEHICLE_PICK
        );
      }
    });
  }, [probeDevice]);

  const enableDemoMode = useCallback(() => {
    isDevicePairedOnlineRef.current = false;
    setDemoMode(true);
    setConnectionMode(ConnectionMode.DEMO);
    setLastCommandLog("حالت آزمایشی (شبیه‌سازی بدون سخت‌افزار)");
    setDestination((curr) =>
      curr === AppDestination.CONNECT
        ? settingsRef.current.onboardingDone
          ? AppDestination.MAIN
          : AppDestination.VEHICLE_PICK
        : curr
    );
  }, []);

  const toggleDemoModeFromMain = useCallback(() => {
    if (demoModeRef.current) {
      setDemoMode(false);
      setConnectionMode(ConnectionMode.CHECKING);
      setLastCommandLog("در حال بررسی اتصال واقعی به کیت…");
      retryConnection();
    } else {
      enableDemoMode();
    }
  }, [enableDemoMode, retryConnection]);

  const selectVehicle = useCallback(
    (vehicle: VehicleType) => {
      setPendingVehicle(vehicle);
      setPendingCarModel(settingsRef.current.carModel);
      setPendingBikeModel(settingsRef.current.bikeModel);
      setPendingCh0Name(settingsRef.current.channel0Name);
      setPendingCh1Name(settingsRef.current.channel1Name);
      setPendingSwapChannels(settingsRef.current.swapChannels);
      setDestination(AppDestination.VEHICLE_MODEL);
      stopAllOutputs(true);
    },
    [stopAllOutputs]
  );

  const testChannelExclusive = useCallback((channel: number) => {
    const curr = lampStateRef.current;
    const was0 = curr.lamp0On;
    const was1 = curr.lamp1On;
    const targetOn = channel === 0 ? !was0 : !was1;
    const new0 = channel === 0 ? targetOn : false;
    const new1 = channel === 1 ? targetOn : false;
    setLampState({ lamp0On: new0, lamp1On: new1 });

    const s = settingsRef.current;
    const hwTarget = s.swapChannels ? 1 - channel : channel;
    const hwOther = s.swapChannels ? channel : 1 - channel;
    const label = channel === 0 ? "چپ" : "راست";

    void (async () => {
      if (targetOn && ((channel === 0 && was1) || (channel === 1 && was0))) {
        await espClientRef.current.setChannel(s.deviceIp, hwOther, false, demoModeRef.current);
      }
      const ok = await espClientRef.current.setChannel(
        s.deviceIp,
        hwTarget,
        targetOn,
        demoModeRef.current
      );
      setLastCommandLog(
        `تست کانال ${label} (خروجی ${hwTarget + 1}): ${targetOn ? "روشن" : "خاموش"}${
          ok ? " ✓" : " (خطا)"
        }`
      );
    })();
  }, []);

  const saveOnboardingAndEnterMain = useCallback(() => {
    const c0 = pendingCh0Name.trim() || "چراغ چپ";
    const c1 = pendingCh1Name.trim() || "چراغ راست";
    const alreadySeen = settingsRef.current.introAnimationSeen;
    setSettings((prev) => ({
      ...prev,
      onboardingDone: true,
      introAnimationSeen: true,
      vehicleType: pendingVehicle,
      carModel: pendingCarModel,
      bikeModel: pendingBikeModel,
      channel0Name: c0,
      channel1Name: c1,
      swapChannels: pendingSwapChannels,
    }));
    stopAllOutputs(true);
    setDestination(alreadySeen ? AppDestination.MAIN : AppDestination.INTRO);
  }, [
    pendingBikeModel,
    pendingCarModel,
    pendingCh0Name,
    pendingCh1Name,
    pendingSwapChannels,
    pendingVehicle,
    stopAllOutputs,
  ]);

  const value: MahzContextValue = {
    destination,
    activeTab,
    connectionMode,
    isWifiConnected,
    demoMode,
    lastLatencyMs,
    lastCommandLog,
    settings,
    activeEffectName,
    customEffects,
    builder,
    playlists,
    activePlaylistId,
    playlist,
    demoTracks,
    activeTrackIndex,
    searchQuery,
    pendingVehicle,
    pendingCarModel,
    pendingBikeModel,
    pendingCh0Name,
    pendingCh1Name,
    pendingSwapChannels,
    composerItems,
    showroomLight,
    pendingMusicConflict,
    wifiSaveState,
    snackbarMessage,
    lampState,
    musicState,
    effectiveIsDark,

    skipSplash: finishSplash,
    retryConnection,
    enableDemoMode,
    toggleDemoModeFromMain,
    selectVehicle,
    selectPendingCarModel: setPendingCarModel,
    selectPendingBikeModel: setPendingBikeModel,
    selectCarModel: (model) => setSettings((p) => ({ ...p, carModel: model })),
    selectBikeModel: (model) => setSettings((p) => ({ ...p, bikeModel: model })),
    proceedToCalibration: () => {
      stopAllOutputs(true);
      setDestination(AppDestination.CHANNEL_NAME);
    },
    backToVehiclePick: () => {
      stopAllOutputs(true);
      setDestination(AppDestination.VEHICLE_PICK);
    },
    backToVehicleModel: () => {
      stopAllOutputs(true);
      setDestination(AppDestination.VEHICLE_MODEL);
    },
    navigateOnboardingStep: (stepIndex) => {
      const target =
        stepIndex === 0
          ? AppDestination.VEHICLE_PICK
          : stepIndex === 1
          ? AppDestination.VEHICLE_MODEL
          : stepIndex === 2
          ? AppDestination.CHANNEL_NAME
          : null;
      if (!target || target === destinationRef.current) return;
      stopAllOutputs(true);
      setDestination(target);
    },
    updatePendingChannelName: (ch, val) => {
      if (ch === 0) setPendingCh0Name(val);
      else setPendingCh1Name(val);
    },
    togglePendingSwapChannels: () => setPendingSwapChannels((p) => !p),
    testChannelExclusive,
    saveOnboardingAndEnterMain,
    finishIntro: () => {
      setDestination((curr) => (curr === AppDestination.INTRO ? AppDestination.MAIN : curr));
    },
    resetSetup: () => {
      stopAllOutputs(true);
      musicEngineRef.current?.stop();
      setSettings((p) => ({ ...p, onboardingDone: false }));
      setActiveTab(MainTab.EFFECTS);
      setDestination(AppDestination.VEHICLE_PICK);
    },
    selectTab: setActiveTab,

    toggleOrRunEffect: (effect) => {
      if (activeEffectNameRef.current === effect.name && !builderRef.current.isPreviewing) {
        stopAllOutputs(true);
        return;
      }
      requestMusicConflictOrRun(
        `افکت «${effect.name}»`,
        { kind: "runEffect", effect },
        () => runEffect(effect, false)
      );
    },
    stopAllOutputs,
    toggleManualChannel: (ch) => {
      const lbl = ch === 0 ? settingsRef.current.channel0Name : settingsRef.current.channel1Name;
      requestMusicConflictOrRun(
        `کنترل دستی ${lbl}`,
        { kind: "toggleManualChannel", channel: ch },
        () => performToggleManualChannel(ch)
      );
    },
    toggleBothManual: () => {
      requestMusicConflictOrRun(
        "روشن کردن هر دو کانال",
        { kind: "toggleBothManual" },
        () => performToggleBothManual()
      );
    },
    setSpeedMultiplier: (speed) => {
      const clamped = Math.max(0.25, Math.min(3.0, speed));
      setSettings((p) => ({ ...p, speedMultiplier: clamped }));
      const activeName = activeEffectNameRef.current;
      if (activeName) {
        const fx = [...PRESET_EFFECTS, ...customEffectsRef.current].find(
          (e) => e.name === activeName
        );
        if (fx) syncActiveEffectSpeed(fx, clamped);
      }
    },
    setEffectSpeed: (effect, speed) => {
      const clamped = Math.max(0.25, Math.min(3.0, speed));
      const nextMap = { ...settingsRef.current.effectSpeeds };
      if (Math.abs(clamped - 1.0) < 0.01) delete nextMap[effect.id];
      else nextMap[effect.id] = clamped;
      setSettings((p) => ({ ...p, effectSpeeds: nextMap }));
      syncActiveEffectSpeed(effect, undefined, nextMap);
    },
    confirmPendingMusicConflict,
    dismissPendingMusicConflict: () => setPendingMusicConflict(null),
    setAutoStopMusicOnEffect: (enabled) =>
      setSettings((p) => ({ ...p, autoStopMusicOnEffect: enabled })),

    addComposerItem: (effect, repeatCount) => {
      const uid = composerSeqIdRef.current++;
      const spd = Math.max(
        0.5,
        Math.min(2.0, settingsRef.current.effectSpeeds[effect.id] ?? 1.0)
      );
      setComposerItems((prev) => [
        ...prev,
        {
          uid,
          effect,
          repeatCount: Math.max(1, Math.min(20, repeatCount)),
          speedMultiplier: spd,
        },
      ]);
      if (activeEffectNameRef.current === "__composer__") scheduleComposerRestart();
    },
    updateComposerItemRepeat: (uid, delta) => {
      setComposerItems((prev) =>
        prev.map((item) =>
          item.uid === uid
            ? { ...item, repeatCount: Math.max(1, Math.min(20, item.repeatCount + delta)) }
            : item
        )
      );
      if (activeEffectNameRef.current === "__composer__") scheduleComposerRestart();
    },
    cycleComposerItemSpeed: (uid) => {
      setComposerItems((prev) =>
        prev.map((item) =>
          item.uid === uid
            ? { ...item, speedMultiplier: nextComposerSpeed(item.speedMultiplier) }
            : item
        )
      );
      if (activeEffectNameRef.current === "__composer__") scheduleComposerRestart();
    },
    moveComposerItem: (index, delta) => {
      setComposerItems((prev) => {
        const target = index + delta;
        if (index < 0 || index >= prev.length || target < 0 || target >= prev.length) return prev;
        const copy = [...prev];
        const [item] = copy.splice(index, 1);
        copy.splice(target, 0, item);
        return copy;
      });
      if (activeEffectNameRef.current === "__composer__") scheduleComposerRestart();
    },
    removeComposerItem: (uid) => {
      setComposerItems((prev) => {
        const next = prev.filter((item) => item.uid !== uid);
        if (activeEffectNameRef.current === "__composer__") {
          if (next.length === 0) window.setTimeout(() => stopAllOutputs(true), 0);
          else window.setTimeout(() => scheduleComposerRestart(), 0);
        }
        return next;
      });
    },
    clearComposer: () => {
      setComposerItems([]);
      if (activeEffectNameRef.current === "__composer__") stopAllOutputs(true);
    },
    toggleRunComposer: () => {
      if (activeEffectNameRef.current === "__composer__") {
        stopAllOutputs(true);
        return;
      }
      if (composerItemsRef.current.length === 0) return;
      requestMusicConflictOrRun("افکت ترکیبی", { kind: "toggleComposer" }, () =>
        restartComposerPlayback()
      );
    },
    saveComposerAsCustomEffect: (name) => {
      const clean = name.trim();
      if (!clean || composerItemsRef.current.length === 0) return false;
      const dup = [...PRESET_EFFECTS, ...customEffectsRef.current].some((e) => e.name === clean);
      if (dup) return false;
      const combinedSteps = composerItemsRef.current.flatMap((item) => {
        const sc = getScaledSequenceSteps(item);
        const rep = Math.max(1, Math.min(20, item.repeatCount));
        const out: EffectStep[] = [];
        for (let i = 0; i < rep; i++) out.push(...sc);
        return out;
      });
      const newFx: LightEffect = {
        id: Date.now(),
        name: clean,
        steps: combinedSteps,
        isPreset: false,
        category: "ساخته شده",
      };
      setCustomEffects((prev) => [newFx, ...prev]);
      setSnackbarMessage(`افکت ترکیبی «${clean}» ذخیره شد`);
      return true;
    },

    setBuilderSubTab: (subTab) => setBuilder((p) => ({ ...p, subTab })),
    notifyBuilderPreviewLocked: () => {
      setBuilder((p) => ({ ...p, statusMessage: PREVIEW_EDIT_LOCK_MSG }));
      setSnackbarMessage(PREVIEW_EDIT_LOCK_MSG);
    },
    setBuilderName: (name) => {
      if (builderRef.current.isPreviewing) {
        setSnackbarMessage(PREVIEW_EDIT_LOCK_MSG);
        return;
      }
      setBuilder((p) => ({ ...p, effectName: name, statusMessage: null }));
    },
    toggleBuilderStepChannel: (idx, ch) => {
      if (builderRef.current.isPreviewing) {
        setSnackbarMessage(PREVIEW_EDIT_LOCK_MSG);
        return;
      }
      setBuilder((p) => {
        const steps = [...p.steps];
        if (steps[idx]) {
          steps[idx] =
            ch === 0
              ? { ...steps[idx], ch0: !steps[idx].ch0 }
              : { ...steps[idx], ch1: !steps[idx].ch1 };
        }
        return { ...p, steps, statusMessage: null };
      });
    },
    updateBuilderStepDuration: (idx, dur) => {
      if (builderRef.current.isPreviewing) {
        setSnackbarMessage(PREVIEW_EDIT_LOCK_MSG);
        return;
      }
      setBuilder((p) => {
        const steps = [...p.steps];
        if (steps[idx]) {
          steps[idx] = { ...steps[idx], durationMs: Math.max(20, Math.min(10000, Math.round(dur))) };
        }
        return { ...p, steps };
      });
    },
    addBuilderStep: () => {
      if (builderRef.current.isPreviewing) {
        setSnackbarMessage(PREVIEW_EDIT_LOCK_MSG);
        return;
      }
      setBuilder((p) => {
        const last = p.steps[p.steps.length - 1] ?? { ch0: true, ch1: false, durationMs: 300 };
        return {
          ...p,
          steps: [...p.steps, { ch0: !last.ch0, ch1: !last.ch1, durationMs: 400 }],
        };
      });
    },
    duplicateBuilderStep: (idx) => {
      if (builderRef.current.isPreviewing) {
        setSnackbarMessage(PREVIEW_EDIT_LOCK_MSG);
        return;
      }
      setBuilder((p) => {
        if (!p.steps[idx] || p.steps.length >= 40) return p;
        const steps = [...p.steps];
        steps.splice(idx + 1, 0, { ...steps[idx] });
        return { ...p, steps };
      });
    },
    removeBuilderStep: (idx) => {
      if (builderRef.current.isPreviewing) {
        setSnackbarMessage(PREVIEW_EDIT_LOCK_MSG);
        return;
      }
      setBuilder((p) => {
        if (p.steps.length <= 1) return p;
        return { ...p, steps: p.steps.filter((_, i) => i !== idx) };
      });
    },
    clearBuilderSteps: () => {
      if (builderRef.current.isPreviewing) {
        setSnackbarMessage(PREVIEW_EDIT_LOCK_MSG);
        return;
      }
      setBuilder((p) => ({ ...p, steps: [], isPreviewing: false, statusMessage: null }));
    },
    loadEffectIntoBuilder: (effect) => {
      if (builderRef.current.isPreviewing) {
        setSnackbarMessage(PREVIEW_EDIT_LOCK_MSG);
        return;
      }
      if (activeEffectNameRef.current === effect.name) {
        setSnackbarMessage("اول افکت را متوقف کنید");
        return;
      }
      setActiveTab(MainTab.BUILDER);
      setBuilder({
        subTab: BuilderSubTab.STRUCTURE,
        editingEffectId: effect.isPreset ? 0 : effect.id,
        effectName: effect.isPreset ? `${effect.name} (کپی)` : effect.name,
        steps: effect.steps.map((s) => ({ ...s })),
        isPreviewing: false,
        statusMessage: "افکت در ویرایشگر بارگذاری شد",
      });
    },
    toggleBuilderPreview: () => {
      if (builderRef.current.isPreviewing) {
        stopAllOutputs(true);
        return;
      }
      if (builderRef.current.steps.length === 0) return;
      requestMusicConflictOrRun("پیش‌نمایش سازنده", { kind: "toggleBuilderPreview" }, () =>
        runEffect(
          {
            id: -998,
            name: "__preview__",
            steps: builderRef.current.steps,
            isPreset: false,
            category: "پیش‌نمایش",
          },
          true
        )
      );
    },
    saveBuilderEffect: () => {
      const b = builderRef.current;
      if (b.steps.length === 0) return;
      const name = b.effectName.trim();
      if (!name) {
        setBuilder((p) => ({ ...p, statusMessage: "لطفاً یک نام برای افکت وارد کنید." }));
        return;
      }
      const dupPreset = PRESET_EFFECTS.some((e) => e.name === name);
      const dupCustom = customEffectsRef.current.some(
        (e) => e.name === name && e.id !== b.editingEffectId
      );
      if (dupPreset || dupCustom) {
        setBuilder((p) => ({ ...p, statusMessage: "این نام قبلاً استفاده شده است." }));
        return;
      }
      const savedFx: LightEffect = {
        id: b.editingEffectId > 0 ? b.editingEffectId : Date.now(),
        name,
        steps: b.steps.map((s) => ({ ...s })),
        isPreset: false,
        category: "ساخته شده",
      };
      setCustomEffects((prev) => {
        const exists = prev.some((e) => e.id === savedFx.id);
        return exists ? prev.map((e) => (e.id === savedFx.id ? savedFx : e)) : [savedFx, ...prev];
      });
      setBuilder({
        ...DEFAULT_BUILDER_STATE,
        statusMessage: `افکت «${name}» ذخیره شد و در لیست آماده‌هاست.`,
      });
      setSnackbarMessage(`افکت «${name}» ذخیره شد`);
    },
    importCsvIntoBuilder: (csvText) => {
      const parsed = parseCsvSteps(csvText);
      if (parsed.length === 0) {
        setBuilder((p) => ({ ...p, statusMessage: "فرمت CSV معتبر نیست." }));
        return false;
      }
      setBuilder((p) => ({
        ...p,
        steps: parsed,
        statusMessage: `${parsed.length} مرحله از CSV وارد شد.`,
      }));
      return true;
    },
    deleteCustomEffect: (effect) => {
      if (activeEffectNameRef.current === effect.name) stopAllOutputs(true);
      setCustomEffects((prev) => prev.filter((e) => e.id !== effect.id));
      setSettings((p) => {
        const next = { ...p.effectSpeeds };
        delete next[effect.id];
        return { ...p, effectSpeeds: next };
      });
      setSnackbarMessage(`افکت «${effect.name}» حذف شد`);
    },

    createPlaylist: (name) => {
      const clean = name.trim();
      if (!clean) return;
      const newId = Date.now();
      isMusicSessionActiveRef.current = false;
      musicLightQueueRef.current?.pauseAndTurnOff(false);
      musicEngineRef.current?.stop();
      setPlaylists((prev) => [...prev, { id: newId, name: clean, tracks: [], isDemoPlaylist: false }]);
      setActivePlaylistId(newId);
      setActiveTrackIndex(-1);
      setSearchQuery("");
      setSnackbarMessage(`پلی‌لیست «${clean}» ساخته شد`);
    },
    selectPlaylist: (playlistId) => {
      if (activePlaylistId === playlistId) return;
      isMusicSessionActiveRef.current = false;
      musicLightQueueRef.current?.pauseAndTurnOff(false);
      musicEngineRef.current?.stop();
      setActivePlaylistId(playlistId);
      setActiveTrackIndex(-1);
      setSearchQuery("");
    },
    renamePlaylist: (playlistId, newName) => {
      const clean = newName.trim();
      if (!clean || playlistId <= 0) return;
      setPlaylists((prev) => prev.map((p) => (p.id === playlistId ? { ...p, name: clean } : p)));
      setSnackbarMessage(`نام پلی‌لیست به «${clean}» تغییر یافت`);
    },
    deletePlaylist: (playlistId) => {
      if (playlistId <= 0) return;
      if (activePlaylistId === playlistId) {
        isMusicSessionActiveRef.current = false;
        musicLightQueueRef.current?.pauseAndTurnOff(false);
        musicEngineRef.current?.stop();
        setActivePlaylistId(-1);
        setActiveTrackIndex(-1);
      }
      setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
      setSnackbarMessage("پلی‌لیست حذف شد");
    },
    loadPickedAudioFiles: (files) => {
      if (files.length === 0) return;
      const added: AudioTrackItem[] = files
        .map((file, idx) => ({
          id: `file_${Date.now()}_${idx}`,
          title: file.name.replace(/\.[^.]+$/, "") || `آهنگ ${idx + 1}`,
          url: URL.createObjectURL(file),
          isBuiltInDemo: false,
        }))
        .sort((a, b) => a.title.localeCompare(b.title));

      let targetId = activePlaylistId;
      if (targetId <= 0) {
        const existingUser = playlists.find((p) => !p.isDemoPlaylist && p.id > 0);
        if (existingUser) {
          targetId = existingUser.id;
        } else {
          targetId = Date.now();
          setPlaylists((prev) => [
            ...prev,
            { id: targetId, name: "پلی‌لیست من", tracks: added, isDemoPlaylist: false },
          ]);
          setActivePlaylistId(targetId);
          setSearchQuery("");
          setSnackbarMessage(`${added.length} آهنگ اضافه شد — آماده تحلیل زنده FFT`);
          return;
        }
      }

      setPlaylists((prev) =>
        prev.map((p) => (p.id === targetId ? { ...p, tracks: [...p.tracks, ...added] } : p))
      );
      setActivePlaylistId(targetId);
      setSearchQuery("");
      setSnackbarMessage(`${added.length} آهنگ اضافه شد — آماده تحلیل زنده FFT`);
    },
    removeTrackFromPlaylist: (index) => {
      const targetList = activePlaylist;
      const track = targetList?.tracks[index];
      if (!track || !targetList) return;
      if (activeTrackIndex === index) {
        isMusicSessionActiveRef.current = false;
        musicLightQueueRef.current?.pauseAndTurnOff(false);
        musicEngineRef.current?.stop();
        setActiveTrackIndex(-1);
      } else if (activeTrackIndex > index) {
        setActiveTrackIndex(activeTrackIndex - 1);
      }
      if (targetList.isDemoPlaylist) {
        setDemoTracks((prev) => prev.filter((t) => t.id !== track.id));
      }
      setPlaylists((prev) =>
        prev.map((p) =>
          p.id === targetList.id ? { ...p, tracks: p.tracks.filter((_, i) => i !== index) } : p
        )
      );
      setSnackbarMessage(`آهنگ «${track.title}» حذف شد`);
    },
    moveTrackInPlaylist: (index, delta) => {
      if (!activePlaylist || activePlaylist.isDemoPlaylist) return;
      const target = index + delta;
      if (target < 0 || target >= activePlaylist.tracks.length) return;
      setPlaylists((prev) =>
        prev.map((p) => {
          if (p.id !== activePlaylist.id) return p;
          const copy = [...p.tracks];
          const [item] = copy.splice(index, 1);
          copy.splice(target, 0, item);
          return { ...p, tracks: copy };
        })
      );
      if (activeTrackIndex === index) setActiveTrackIndex(target);
      else if (activeTrackIndex === target) setActiveTrackIndex(index);
    },
    clearActivePlaylist: () => {
      if (!activePlaylist || activePlaylist.isDemoPlaylist) return;
      isMusicSessionActiveRef.current = false;
      musicLightQueueRef.current?.pauseAndTurnOff(false);
      musicEngineRef.current?.stop();
      setActiveTrackIndex(-1);
      setPlaylists((prev) =>
        prev.map((p) => (p.id === activePlaylist.id ? { ...p, tracks: [] } : p))
      );
      setSnackbarMessage("آهنگ‌های پلی‌لیست پاک شدند");
    },
    restoreDemoPlaylist: () => {
      const demos = getDemoTracks();
      isMusicSessionActiveRef.current = false;
      musicLightQueueRef.current?.pauseAndTurnOff(false);
      musicEngineRef.current?.stop();
      setDemoTracks(demos);
      setPlaylists((prev) => buildAllPlaylists(demos, prev));
      setActivePlaylistId(-1);
      setActiveTrackIndex(-1);
      setSearchQuery("");
      setSnackbarMessage("بیت‌های آزمایشی ریتم بازگردانی شد");
    },
    playTrackAt: (index) => {
      const t = playlistRef.current[index];
      if (!t) return;
      requestEffectConflictOrRun(
        `پخش آهنگ «${t.title}»`,
        { kind: "playTrack", index },
        () => performPlayTrackAt(index)
      );
    },
    toggleMusicPlayPause: () => {
      const currIdx = activeTrackIndexRef.current;
      if (currIdx < 0 || currIdx >= playlistRef.current.length) {
        if (playlistRef.current.length > 0) {
          const t = playlistRef.current[0];
          requestEffectConflictOrRun(
            `پخش آهنگ «${t.title}»`,
            { kind: "playTrack", index: 0 },
            () => performPlayTrackAt(0)
          );
        }
        return;
      }
      if (!musicEngineRef.current?.getState().isPlaying) {
        const title = playlistRef.current[currIdx]?.title ?? "";
        requestEffectConflictOrRun(
          title ? `پخش آهنگ «${title}»` : "ادامه پخش موزیک",
          { kind: "resumeMusic" },
          () => performToggleMusicPlayPause()
        );
      } else {
        performToggleMusicPlayPause();
      }
    },
    playNextTrack: (autoAdvance = false) => {
      const ms = settingsRef.current.musicSettings;
      const currIdx = activeTrackIndexRef.current;
      if (autoAdvance && (ms.repeatOne || sessionRepeatOneRef.current) && currIdx >= 0) {
        performPlayTrackAt(currIdx);
        return;
      }
      const next = pickNextTrackIndex(false, !autoAdvance);
      if (next === null) {
        if (autoAdvance) stopAllOutputs(true);
        return;
      }
      if (autoAdvance) performPlayTrackAt(next);
      else {
        const t = playlistRef.current[next];
        requestEffectConflictOrRun(
          t ? `پخش آهنگ «${t.title}»` : "آهنگ بعدی",
          { kind: "playTrack", index: next },
          () => performPlayTrackAt(next)
        );
      }
    },
    playPrevTrack: () => {
      const list = playlistRef.current;
      if (list.length === 0) return;
      if (activeTrackIndexRef.current < 0) {
        performPlayTrackAt(0);
        return;
      }
      if ((musicEngineRef.current?.getCurrentPosition() ?? 0) > 3000) {
        musicEngineRef.current?.seekTo(0);
        return;
      }
      const prevIdx =
        activeTrackIndexRef.current > 0 ? activeTrackIndexRef.current - 1 : list.length - 1;
      performPlayTrackAt(prevIdx);
    },
    playAllFromStart: () => {
      if (playlistRef.current.length === 0) return;
      requestEffectConflictOrRun("پخش همه‌ی آهنگ‌ها", { kind: "playAllFromStart" }, () => {
        setSettings((p) => ({ ...p, musicSettings: { ...p.musicSettings, shuffle: false } }));
        performPlayTrackAt(0);
      });
    },
    playShuffleStart: () => {
      if (playlistRef.current.length === 0) return;
      requestEffectConflictOrRun("پخش تصادفی آهنگ‌ها", { kind: "playShuffleStart" }, () => {
        setSettings((p) => ({ ...p, musicSettings: { ...p.musicSettings, shuffle: true } }));
        const idx = pickNextTrackIndex(true, true);
        if (idx !== null) performPlayTrackAt(idx);
      });
    },
    seekMusicTo: (posMs) => musicEngineRef.current?.seekTo(posMs),
    setSearchQuery,
    updateMusicSettings: (transform) => {
      setSettings((prev) => {
        const updated = transform(prev.musicSettings);
        sessionRepeatOneRef.current = updated.repeatOne;
        musicEngineRef.current?.updateSettings(updated);
        return { ...prev, musicSettings: updated };
      });
    },

    saveDeviceIp: (ip) => {
      const clean = ip.trim() || "192.168.4.1";
      isDevicePairedOnlineRef.current = false;
      setSettings((p) => ({ ...p, deviceIp: clean }));
      void probeDevice(clean);
    },
    setBindWifi: (bind) => setSettings((p) => ({ ...p, bindWifi: bind })),
    clearWifiSaveState: () => setWifiSaveState({ kind: "idle" }),
    saveWifiApSettings: (ssid, password, maxUsers) => {
      const cleanSsid = ssid.trim();
      const clampedMax = Math.max(1, Math.min(8, maxUsers));
      const enc = new TextEncoder();
      const err =
        !cleanSsid
          ? "نام وای‌فای نمی‌تواند خالی باشد"
          : enc.encode(cleanSsid).length > 32
          ? "نام وای‌فای نباید بیشتر از ۳۲ بایت باشد"
          : password.length > 0 && password.length < 8
          ? "رمز عبور باید حداقل ۸ کاراکتر باشد یا کاملاً خالی بماند"
          : enc.encode(password).length > 63
          ? "رمز عبور نباید بیشتر از ۶۳ بایت باشد"
          : null;
      if (err) {
        setWifiSaveState({ kind: "error", message: err });
        setSnackbarMessage(err);
        return;
      }
      setWifiSaveState({ kind: "saving" });
      setSettings((p) => ({ ...p, wifiSsid: cleanSsid, wifiPassword: password, wifiMaxUsers: clampedMax }));
      void espClientRef.current
        .setWifiConfig(settingsRef.current.deviceIp, cleanSsid, password, clampedMax, demoModeRef.current)
        .then((res) => {
          const ok = demoModeRef.current || res.ok;
          const msg = demoModeRef.current
            ? "تنظیمات وای‌فای ذخیره شد (حالت آزمایشی)"
            : res.ok
            ? "تنظیمات وای‌فای ذخیره و روی کیت اعمال شد ✓"
            : `در برنامه ذخیره شد، اما ارسال به کیت ناموفق بود: ${res.errorMessage ?? "عدم پاسخ از کیت"}`;
          setWifiSaveState(ok ? { kind: "success", message: msg } : { kind: "error", message: msg });
          setLastCommandLog(msg);
          setSnackbarMessage(msg);
        });
    },
    setThemeMode: (mode) => setSettings((p) => ({ ...p, themeMode: mode })),
    setEffectsLayoutStyle: (style) => setSettings((p) => ({ ...p, effectsLayoutStyle: style })),
    selectTurnSignalColor: (color) => setSettings((p) => ({ ...p, turnSignalColor: color })),
    setSignalPositions: (positions) => {
      if (positions.length === 0) {
        setSnackbarMessage("حداقل یک محل پخش راهنما باید فعال بماند");
        return;
      }
      setSettings((p) => ({ ...p, signalPositions: positions }));
    },
    toggleSignalPosition: (pos) => {
      const curr = settingsRef.current.signalPositions;
      const next = curr.includes(pos) ? curr.filter((x) => x !== pos) : [...curr, pos];
      if (next.length === 0) {
        setSnackbarMessage("حداقل یک محل پخش راهنما باید فعال بماند");
        return;
      }
      setSettings((p) => ({ ...p, signalPositions: next }));
    },
    selectCarBodyColor: (color) => setSettings((p) => ({ ...p, carBodyColor: color })),
    selectBikePaintId: (paintId) => setSettings((p) => ({ ...p, bikePaintId: paintId || "orig" })),
    setShowroomHeadlightMode: (mode) =>
      setShowroomLight((p) => ({ ...p, headMode: Math.max(0, Math.min(3, mode)) })),
    toggleShowroomFogLight: () => setShowroomLight((p) => ({ ...p, fogOn: !p.fogOn })),
    toggleShowroomBrakeLight: () => setShowroomLight((p) => ({ ...p, brakeOn: !p.brakeOn })),
    toggleShowroomReverseLight: () => setShowroomLight((p) => ({ ...p, reverseOn: !p.reverseOn })),
    toggleShowroomWheelsSpin: () => setShowroomLight((p) => ({ ...p, driveOn: !p.driveOn })),
    toggleShowroomAutoRotate: () => {
      setShowroomLight((p) => {
        const next = !p.autoRotate;
        setSettings((s) => ({ ...s, showroomAutoRotate: next }));
        return { ...p, autoRotate: next };
      });
    },
    setShowroomEnv: (env) => setShowroomLight((p) => ({ ...p, env })),
    setShowroomCamera: (camera) => setShowroomLight((p) => ({ ...p, camera })),
    triggerShowroomFlash: () => setShowroomLight((p) => ({ ...p, flashNonce: p.flashNonce + 1 })),
    triggerShowroomWelcomeShow: () =>
      setShowroomLight((p) => ({ ...p, welcomeShowNonce: p.welcomeShowNonce + 1 })),
    setSwapChannels: (enabled) => {
      setSettings((p) => ({ ...p, swapChannels: enabled }));
      setPendingSwapChannels(enabled);
      setSnackbarMessage(
        enabled
          ? "جابه‌جایی فعال شد: خروجی ۲ چپ / خروجی ۱ راست"
          : "حالت عادی فعال شد: خروجی ۱ چپ / خروجی ۲ راست"
      );
    },
    updateVehicleAndChannels: (vehicle, ch0, ch1, swapChannels, carModel, bikeModel) => {
      const clean0 = ch0.trim() || "کانال ۱";
      const clean1 = ch1.trim() || "کانال ۲";
      setSettings((p) => ({
        ...p,
        vehicleType: vehicle,
        carModel,
        bikeModel,
        channel0Name: clean0,
        channel1Name: clean1,
        swapChannels,
      }));
      setPendingVehicle(vehicle);
      setPendingCarModel(carModel);
      setPendingBikeModel(bikeModel);
      setPendingCh0Name(clean0);
      setPendingCh1Name(clean1);
      setPendingSwapChannels(swapChannels);
      setSnackbarMessage("مشخصات وسیله و کانال‌ها تأیید و ذخیره شد ✓");
    },
    clearSnackbar: () => setSnackbarMessage(null),
    showSnackbar: (msg) => setSnackbarMessage(msg),
  };

  return <MahzContext.Provider value={value}>{children}</MahzContext.Provider>;
};

export function useMahz(): MahzContextValue {
  const ctx = useContext(MahzContext);
  if (!ctx) throw new Error("useMahz must be used inside MahzProvider");
  return ctx;
}
