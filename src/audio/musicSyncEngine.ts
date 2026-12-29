import {
  AudioTrackItem,
  DEFAULT_MUSIC_SETTINGS,
  MusicEnergyPhase,
  MusicSettings,
  RhythmPattern,
} from "../models/types";
import { SmartRhythmEngine } from "./smartRhythmEngine";

export interface MusicPlaybackState {
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
  currentTrackId: string | null;
  bpm: number;
  beatInBar: number;
  energyPhase: MusicEnergyPhase;
  activePattern: RhythmPattern;
  beatFlashPulse: number;
  lamp0Active: boolean;
  lamp1Active: boolean;
  spectrumBars: number[];
  usingLiveVisualizer: boolean;
}

export const INITIAL_MUSIC_PLAYBACK_STATE: MusicPlaybackState = {
  isPlaying: false,
  positionMs: 0,
  durationMs: 0,
  currentTrackId: null,
  bpm: 120,
  beatInBar: 0,
  energyPhase: MusicEnergyPhase.GROOVE,
  activePattern: RhythmPattern.IDLE,
  beatFlashPulse: 0,
  lamp0Active: false,
  lamp1Active: false,
  spectrumBars: Array(24).fill(0),
  usingLiveVisualizer: false,
};

export interface MusicSyncEngineCallbacks {
  onStateChange: (state: MusicPlaybackState) => void;
  onLampStateChanged: (ch0: boolean, ch1: boolean) => void;
  onTrackEnded: () => void;
  onError: (msg: string) => void;
}

export class MusicSyncEngine {
  private audioEl: HTMLAudioElement;
  private ctx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private mainAnalyser: AnalyserNode | null = null;
  private leftAnalyser: AnalyserNode | null = null;
  private rightAnalyser: AnalyserNode | null = null;
  private splitter: ChannelSplitterNode | null = null;

  private mainBins: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(128));
  private leftBins: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(64));
  private rightBins: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(64));

  private rhythm = new SmartRhythmEngine();
  private settings: MusicSettings = { ...DEFAULT_MUSIC_SETTINGS };
  private callbacks: MusicSyncEngineCallbacks;
  private rafId: number | null = null;
  private state: MusicPlaybackState = { ...INITIAL_MUSIC_PLAYBACK_STATE };
  private lastUiEmitMs = 0;
  private lastLamp0 = false;
  private lastLamp1 = false;
  private currentTrack: AudioTrackItem | null = null;
  private graphReady = false;

  constructor(callbacks: MusicSyncEngineCallbacks) {
    this.callbacks = callbacks;
    this.audioEl = new Audio();
    this.audioEl.preload = "auto";
    this.audioEl.crossOrigin = "anonymous";

    this.audioEl.addEventListener("loadedmetadata", () => {
      const durMs = Number.isFinite(this.audioEl.duration)
        ? Math.round(this.audioEl.duration * 1000)
        : this.currentTrack?.durationMs ?? 0;
      this.patchState({ durationMs: durMs });
    });

    this.audioEl.addEventListener("ended", () => {
      this.stopLoop();
      this.lastLamp0 = false;
      this.lastLamp1 = false;
      this.patchState({
        isPlaying: false,
        lamp0Active: false,
        lamp1Active: false,
        beatFlashPulse: 0,
      });
      this.callbacks.onLampStateChanged(false, false);
      this.callbacks.onTrackEnded();
    });

    this.audioEl.addEventListener("error", () => {
      this.stopLoop();
      this.patchState({ isPlaying: false, lamp0Active: false, lamp1Active: false });
      this.callbacks.onError("خطا در پخش فایل صوتی");
    });
  }

  public getState(): MusicPlaybackState {
    return this.state;
  }

  public getCurrentPosition(): number {
    return Math.round((this.audioEl.currentTime || 0) * 1000);
  }

  public updateSettings(next: MusicSettings): void {
    this.settings = { ...next };
  }

  private ensureAudioGraph(): void {
    if (this.graphReady) {
      if (this.ctx && this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(this.audioEl);

      const main = ctx.createAnalyser();
      main.fftSize = 256;
      main.smoothingTimeConstant = 0.65;

      const splitter = ctx.createChannelSplitter(2);
      const left = ctx.createAnalyser();
      left.fftSize = 128;
      left.smoothingTimeConstant = 0.6;
      const right = ctx.createAnalyser();
      right.fftSize = 128;
      right.smoothingTimeConstant = 0.6;

      source.connect(main);
      main.connect(ctx.destination);

      source.connect(splitter);
      splitter.connect(left, 0);
      splitter.connect(right, 1);

      this.ctx = ctx;
      this.sourceNode = source;
      this.mainAnalyser = main;
      this.splitter = splitter;
      this.leftAnalyser = left;
      this.rightAnalyser = right;
      this.mainBins = new Uint8Array(new ArrayBuffer(main.frequencyBinCount));
      this.leftBins = new Uint8Array(new ArrayBuffer(left.frequencyBinCount));
      this.rightBins = new Uint8Array(new ArrayBuffer(right.frequencyBinCount));
      this.graphReady = true;

      if (ctx.state === "suspended") {
        void ctx.resume();
      }
    } catch {
      // Fallback safely if Web Audio graph creation fails
      this.graphReady = false;
    }
  }

  public playTrack(track: AudioTrackItem): void {
    this.ensureAudioGraph();
    this.rhythm.reset();
    this.currentTrack = track;
    this.audioEl.src = track.url;
    this.audioEl.currentTime = 0;

    this.patchState({
      currentTrackId: track.id,
      positionMs: 0,
      durationMs: track.durationMs ?? 0,
      usingLiveVisualizer: this.graphReady,
    });

    this.audioEl
      .play()
      .then(() => {
        if (this.ctx && this.ctx.state === "suspended") {
          void this.ctx.resume();
        }
        this.patchState({ isPlaying: true, usingLiveVisualizer: this.graphReady });
        this.startLoop();
      })
      .catch(() => {
        this.callbacks.onError("مرورگر اجازه پخش خودکار را نداد؛ دوباره دکمه پخش را بزنید");
      });
  }

  public togglePlayPause(): void {
    if (!this.currentTrack) return;
    if (!this.audioEl.paused) {
      this.pause();
    } else {
      this.ensureAudioGraph();
      this.audioEl
        .play()
        .then(() => {
          if (this.ctx && this.ctx.state === "suspended") {
            void this.ctx.resume();
          }
          this.patchState({ isPlaying: true, usingLiveVisualizer: this.graphReady });
          this.startLoop();
        })
        .catch(() => {
          this.callbacks.onError("خطا در ادامه پخش");
        });
    }
  }

  public pause(): void {
    this.audioEl.pause();
    this.stopLoop();
    if (this.lastLamp0 || this.lastLamp1) {
      this.lastLamp0 = false;
      this.lastLamp1 = false;
      this.callbacks.onLampStateChanged(false, false);
    }
    if (this.state.isPlaying || this.state.lamp0Active || this.state.lamp1Active) {
      this.patchState({
        isPlaying: false,
        lamp0Active: false,
        lamp1Active: false,
        beatFlashPulse: 0,
      });
    }
  }

  public stop(): void {
    this.audioEl.pause();
    this.audioEl.currentTime = 0;
    this.stopLoop();
    this.rhythm.reset();
    this.lastLamp0 = false;
    this.lastLamp1 = false;
    this.callbacks.onLampStateChanged(false, false);
    this.patchState({
      ...INITIAL_MUSIC_PLAYBACK_STATE,
      currentTrackId: this.currentTrack?.id ?? null,
      durationMs: this.state.durationMs,
      usingLiveVisualizer: this.graphReady,
    });
  }

  public seekTo(posMs: number): void {
    if (!Number.isFinite(this.audioEl.duration) || this.audioEl.duration <= 0) return;
    const clampedSec = Math.max(0, Math.min(this.audioEl.duration, posMs / 1000));
    this.audioEl.currentTime = clampedSec;
    this.patchState({ positionMs: Math.round(clampedSec * 1000) });
  }

  public dispose(): void {
    this.stopLoop();
    this.audioEl.pause();
    this.audioEl.src = "";
    try {
      this.sourceNode?.disconnect();
      this.splitter?.disconnect();
      this.mainAnalyser?.disconnect();
      this.leftAnalyser?.disconnect();
      this.rightAnalyser?.disconnect();
      void this.ctx?.close();
    } catch {
      // ignore
    }
  }

  private startLoop(): void {
    this.stopLoop();
    const tick = (nowMs: number) => {
      if (this.audioEl.paused || this.audioEl.ended) return;
      this.processFrame(nowMs);
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private averageRange(arr: Uint8Array, start: number, end: number): number {
    const safeEnd = Math.min(arr.length, end);
    if (safeEnd <= start) return 0;
    let sum = 0;
    for (let i = start; i < safeEnd; i++) sum += arr[i];
    return sum / ((safeEnd - start) * 255);
  }

  private processFrame(nowMs: number): void {
    let lowEnergy = 0;
    let midEnergy = 0;
    let highEnergy = 0;
    let leftEnergy = 0;
    let rightEnergy = 0;
    const bars: number[] = new Array(24);

    if (this.mainAnalyser && this.leftAnalyser && this.rightAnalyser) {
      this.mainAnalyser.getByteFrequencyData(this.mainBins);
      this.leftAnalyser.getByteFrequencyData(this.leftBins);
      this.rightAnalyser.getByteFrequencyData(this.rightBins);

      // 128 bins @ 22.05-44.1kHz -> ~172-344Hz/bin
      lowEnergy = this.averageRange(this.mainBins, 0, 5);
      midEnergy = this.averageRange(this.mainBins, 5, 24);
      highEnergy = this.averageRange(this.mainBins, 24, 68);

      leftEnergy = this.averageRange(this.leftBins, 0, 18);
      rightEnergy = this.averageRange(this.rightBins, 0, 18);

      for (let i = 0; i < 24; i++) {
        // Log-ish mapping across lower 72 bins for lively spectrum
        const b0 = Math.floor((i / 24) ** 1.45 * 72);
        const b1 = Math.max(b0 + 1, Math.floor(((i + 1) / 24) ** 1.45 * 72));
        bars[i] = Math.min(1, this.averageRange(this.mainBins, b0, b1) * 1.18);
      }
    } else {
      bars.fill(0);
    }

    const out = this.rhythm.process(
      { nowMs, lowEnergy, midEnergy, highEnergy, leftEnergy, rightEnergy },
      this.settings
    );

    if (out.lamp0On !== this.lastLamp0 || out.lamp1On !== this.lastLamp1) {
      this.lastLamp0 = out.lamp0On;
      this.lastLamp1 = out.lamp1On;
      this.callbacks.onLampStateChanged(out.lamp0On, out.lamp1On);
    }

    // Throttle UI state updates to ~25Hz for smooth 60fps UI
    if (nowMs - this.lastUiEmitMs >= 38) {
      this.lastUiEmitMs = nowMs;
      const posMs = Math.round((this.audioEl.currentTime || 0) * 1000);
      const durMs = Number.isFinite(this.audioEl.duration)
        ? Math.round(this.audioEl.duration * 1000)
        : this.state.durationMs;

      this.patchState({
        isPlaying: true,
        positionMs: posMs,
        durationMs: durMs,
        bpm: out.bpm,
        beatInBar: out.beatInBar,
        energyPhase: out.energyPhase,
        activePattern: out.activePattern,
        beatFlashPulse: out.beatFlashPulse,
        lamp0Active: out.lamp0On,
        lamp1Active: out.lamp1On,
        spectrumBars: bars,
        usingLiveVisualizer: this.graphReady,
      });
    }
  }

  private patchState(partial: Partial<MusicPlaybackState>): void {
    this.state = { ...this.state, ...partial };
    this.callbacks.onStateChange(this.state);
  }
}
