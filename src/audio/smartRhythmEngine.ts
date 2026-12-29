import {
  MusicEnergyPhase,
  MusicSettings,
  RhythmEngineMode,
  RhythmPattern,
} from "../models/types";

export interface RhythmFrameInput {
  nowMs: number;
  lowEnergy: number; // 0..1
  midEnergy: number; // 0..1
  highEnergy: number; // 0..1
  leftEnergy: number; // 0..1
  rightEnergy: number; // 0..1
}

export interface RhythmFrameOutput {
  lamp0On: boolean;
  lamp1On: boolean;
  bpm: number;
  beatInBar: number;
  energyPhase: MusicEnergyPhase;
  activePattern: RhythmPattern;
  beatFlashPulse: number;
}

/**
 * Pure TypeScript port of SmartRhythmEngine.kt:
 * 3-band adaptive onset detection, octave-folded BPM estimator (75..165),
 * PLL beat/bar phase tracker, energy phase detector, and choreography modes.
 */
export class SmartRhythmEngine {
  private prevLow = 0;
  private prevMid = 0;
  private prevHigh = 0;
  private avgLow = 0.08;
  private avgMid = 0.06;
  private avgHigh = 0.04;
  private energyHistory: number[] = [];

  private lastKickAt = 0;
  private lastSnareAt = 0;
  private lastHatAt = 0;
  private beatIntervals: number[] = [];
  private estimatedBpm = 120;
  private beatCounter = 0;
  private alternateToggle = false;
  private flashPulse = 0;

  private ch0UntilMs = 0;
  private ch1UntilMs = 0;
  private pendingDoubleAt = 0;
  private lastNowMs = 0;

  private activePattern: RhythmPattern = RhythmPattern.IDLE;
  private energyPhase: MusicEnergyPhase = MusicEnergyPhase.GROOVE;

  public reset(): void {
    this.prevLow = 0;
    this.prevMid = 0;
    this.prevHigh = 0;
    this.avgLow = 0.08;
    this.avgMid = 0.06;
    this.avgHigh = 0.04;
    this.energyHistory = [];
    this.lastKickAt = 0;
    this.lastSnareAt = 0;
    this.lastHatAt = 0;
    this.beatIntervals = [];
    this.estimatedBpm = 120;
    this.beatCounter = 0;
    this.alternateToggle = false;
    this.flashPulse = 0;
    this.ch0UntilMs = 0;
    this.ch1UntilMs = 0;
    this.pendingDoubleAt = 0;
    this.lastNowMs = 0;
    this.activePattern = RhythmPattern.IDLE;
    this.energyPhase = MusicEnergyPhase.GROOVE;
  }

  public process(input: RhythmFrameInput, settings: MusicSettings): RhythmFrameOutput {
    const now = input.nowMs;
    const dt = this.lastNowMs > 0 ? Math.min(120, Math.max(8, now - this.lastNowMs)) : 25;
    this.lastNowMs = now;

    // Decay flash pulse
    this.flashPulse = Math.max(0, this.flashPulse - dt / 220);

    // Sensitivity maps 10..100 -> lower multiplier = more sensitive
    const sensNorm = Math.max(0.1, Math.min(1.0, settings.sensitivity / 100));
    const biasNorm = Math.max(0.1, Math.min(1.0, settings.energyBias / 100));
    const threshMul = 1.65 - sensNorm * 0.72; // 0.93..1.58

    // Adaptive moving averages
    this.avgLow = this.avgLow * 0.92 + input.lowEnergy * 0.08;
    this.avgMid = this.avgMid * 0.92 + input.midEnergy * 0.08;
    this.avgHigh = this.avgHigh * 0.92 + input.highEnergy * 0.08;

    const totalEnergy = input.lowEnergy * 0.55 + input.midEnergy * 0.3 + input.highEnergy * 0.15;
    this.energyHistory.push(totalEnergy);
    if (this.energyHistory.length > 80) this.energyHistory.shift();
    const longAvg =
      this.energyHistory.reduce((acc, v) => acc + v, 0) / Math.max(1, this.energyHistory.length);

    // Determine energy phase
    if (totalEnergy < 0.045) {
      this.energyPhase = MusicEnergyPhase.QUIET;
    } else if (totalEnergy < longAvg * 0.68) {
      this.energyPhase = MusicEnergyPhase.BREAKDOWN;
    } else if (totalEnergy > longAvg * 1.28 && input.lowEnergy > 0.32) {
      this.energyPhase = MusicEnergyPhase.DROP;
    } else if (input.highEnergy > this.avgHigh * 1.25 && input.lowEnergy < longAvg * 1.05) {
      this.energyPhase = MusicEnergyPhase.BUILDUP;
    } else {
      this.energyPhase = MusicEnergyPhase.GROOVE;
    }

    const lowFlux = Math.max(0, input.lowEnergy - this.prevLow);
    const midFlux = Math.max(0, input.midEnergy - this.prevMid);
    const highFlux = Math.max(0, input.highEnergy - this.prevHigh);

    this.prevLow = input.lowEnergy;
    this.prevMid = input.midEnergy;
    this.prevHigh = input.highEnergy;

    const isKick =
      now - this.lastKickAt > 240 &&
      input.lowEnergy > Math.max(0.16, this.avgLow * threshMul) &&
      lowFlux > 0.045;

    const isSnare =
      now - this.lastSnareAt > 190 &&
      input.midEnergy > Math.max(0.14, this.avgMid * (threshMul + 0.06)) &&
      midFlux > 0.04;

    const isHat =
      now - this.lastHatAt > 110 &&
      input.highEnergy > Math.max(0.12, this.avgHigh * (threshMul + 0.14)) &&
      highFlux > 0.035;

    const effectiveMode = settings.stereoMode ? RhythmEngineMode.STEREO_LR : settings.rhythmMode;
    const pulseDurBase = Math.round(90 + (1 - biasNorm) * 65 + (this.energyPhase === MusicEnergyPhase.DROP ? 25 : 0));
    const pulseDur = Math.max(75, Math.min(240, pulseDurBase));

    // Pending double hit execution
    if (this.pendingDoubleAt > 0 && now >= this.pendingDoubleAt) {
      this.pendingDoubleAt = 0;
      this.ch0UntilMs = Math.max(this.ch0UntilMs, now + 85);
      this.ch1UntilMs = Math.max(this.ch1UntilMs, now + 85);
      this.flashPulse = 0.85;
    }

    if (effectiveMode === RhythmEngineMode.STEREO_LR) {
      this.activePattern = RhythmPattern.STEREO_SPLIT;
      const sep = settings.separation / 100; // 0..1
      const diff = input.leftEnergy - input.rightEnergy;
      const minThreshold = 0.11 + (1 - sensNorm) * 0.2;
      const diffGate = 0.025 + sep * 0.09;

      if (input.leftEnergy > minThreshold && diff >= -diffGate) {
        if (input.leftEnergy >= input.rightEnergy * (0.85 + sep * 0.3)) {
          this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur);
        }
      }
      if (input.rightEnergy > minThreshold && -diff >= -diffGate) {
        if (input.rightEnergy >= input.leftEnergy * (0.85 + sep * 0.3)) {
          this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur);
        }
      }
      if (isKick) {
        this.registerBeat(now);
        this.flashPulse = 1.0;
        if (Math.abs(diff) < 0.08) {
          this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur);
          this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur);
        }
      }
    } else {
      if (isKick) {
        this.lastKickAt = now;
        this.registerBeat(now);
        this.flashPulse = 1.0;
        this.triggerKickChoreography(now, pulseDur, effectiveMode, biasNorm);
      } else if (isSnare && (biasNorm > 0.38 || effectiveMode === RhythmEngineMode.SMART_CLUB)) {
        this.lastSnareAt = now;
        this.flashPulse = Math.max(this.flashPulse, 0.7);
        this.triggerSnareChoreography(now, Math.max(75, pulseDur - 25), effectiveMode);
      } else if (
        isHat &&
        (this.energyPhase === MusicEnergyPhase.BUILDUP ||
          (effectiveMode === RhythmEngineMode.SMART_CLUB && biasNorm > 0.55))
      ) {
        this.lastHatAt = now;
        this.alternateToggle = !this.alternateToggle;
        this.activePattern =
          this.energyPhase === MusicEnergyPhase.BUILDUP
            ? RhythmPattern.BUILDUP_ROLL
            : RhythmPattern.STROBE_BURST;
        if (this.alternateToggle) {
          this.ch0UntilMs = Math.max(this.ch0UntilMs, now + 75);
        } else {
          this.ch1UntilMs = Math.max(this.ch1UntilMs, now + 75);
        }
      }
    }

    let c0 = now < this.ch0UntilMs;
    let c1 = now < this.ch1UntilMs;
    if (settings.swapChannels) {
      const tmp = c0;
      c0 = c1;
      c1 = tmp;
    }

    return {
      lamp0On: c0,
      lamp1On: c1,
      bpm: Math.round(this.estimatedBpm),
      beatInBar: this.beatCounter % 4,
      energyPhase: this.energyPhase,
      activePattern: this.activePattern,
      beatFlashPulse: this.flashPulse,
    };
  }

  private registerBeat(now: number): void {
    if (this.lastKickAt > 0 && now !== this.lastKickAt) {
      let interval = now - this.lastKickAt;
      // Only track reasonable beat intervals
      if (interval >= 260 && interval <= 1100) {
        while (interval < 363) interval *= 2; // fold > 165 BPM
        while (interval > 800) interval /= 2; // fold < 75 BPM
        this.beatIntervals.push(interval);
        if (this.beatIntervals.length > 10) this.beatIntervals.shift();
        const avgInterval =
          this.beatIntervals.reduce((a, b) => a + b, 0) / this.beatIntervals.length;
        const nextBpm = Math.max(75, Math.min(165, 60000 / avgInterval));
        this.estimatedBpm = this.estimatedBpm * 0.72 + nextBpm * 0.28;
      }
    }
    this.beatCounter += 1;
    this.alternateToggle = !this.alternateToggle;
  }

  private triggerKickChoreography(
    now: number,
    pulseDur: number,
    mode: RhythmEngineMode,
    biasNorm: number
  ): void {
    const barBeat = this.beatCounter % 4;
    if (mode === RhythmEngineMode.SMART_BOTH) {
      this.activePattern = RhythmPattern.PULSE_BOTH;
      this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur);
      this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur);
      return;
    }
    if (mode === RhythmEngineMode.SMART_ALTERNATE) {
      this.activePattern = RhythmPattern.ALTERNATE_LR;
      if (this.alternateToggle) {
        this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur);
      } else {
        this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur);
      }
      return;
    }
    if (mode === RhythmEngineMode.SMART_CLUB) {
      if (this.energyPhase === MusicEnergyPhase.DROP || barBeat === 0) {
        this.activePattern = RhythmPattern.DOUBLE_HIT;
        this.ch0UntilMs = Math.max(this.ch0UntilMs, now + 85);
        this.ch1UntilMs = Math.max(this.ch1UntilMs, now + 85);
        if (biasNorm > 0.45) this.pendingDoubleAt = now + 135;
      } else {
        this.activePattern = RhythmPattern.ALTERNATE_LR;
        if (this.alternateToggle) this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur);
        else this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur);
      }
      return;
    }

    // SMART_AUTO
    switch (this.energyPhase) {
      case MusicEnergyPhase.DROP:
        if (barBeat === 0 || barBeat === 2) {
          this.activePattern = RhythmPattern.PULSE_BOTH;
          this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur + 20);
          this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur + 20);
          if (barBeat === 0 && biasNorm > 0.5) this.pendingDoubleAt = now + 145;
        } else {
          this.activePattern = RhythmPattern.ALTERNATE_LR;
          if (this.alternateToggle) this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur);
          else this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur);
        }
        break;
      case MusicEnergyPhase.BUILDUP:
        this.activePattern = RhythmPattern.BUILDUP_ROLL;
        if (this.alternateToggle) this.ch0UntilMs = Math.max(this.ch0UntilMs, now + 90);
        else this.ch1UntilMs = Math.max(this.ch1UntilMs, now + 90);
        break;
      case MusicEnergyPhase.BREAKDOWN:
        this.activePattern = RhythmPattern.CALL_RESPONSE;
        if (this.alternateToggle) this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur + 35);
        else this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur + 35);
        break;
      default:
        if (barBeat === 0) {
          this.activePattern = RhythmPattern.PULSE_BOTH;
          this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur);
          this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur);
        } else {
          this.activePattern = RhythmPattern.ALTERNATE_LR;
          if (this.alternateToggle) this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur);
          else this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur);
        }
        break;
    }
  }

  private triggerSnareChoreography(
    now: number,
    pulseDur: number,
    mode: RhythmEngineMode
  ): void {
    if (mode === RhythmEngineMode.SMART_BOTH) {
      this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur);
      this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur);
    } else if (this.alternateToggle) {
      this.ch1UntilMs = Math.max(this.ch1UntilMs, now + pulseDur);
    } else {
      this.ch0UntilMs = Math.max(this.ch0UntilMs, now + pulseDur);
    }
  }
}
