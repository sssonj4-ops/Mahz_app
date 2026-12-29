import { AudioTrackItem } from "../models/types";

const SAMPLE_RATE = 22050;

function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function encodeStereoWav(left: Float32Array, right: Float32Array, sampleRate: number): Blob {
  const numFrames = left.length;
  const numChannels = 2;
  const bytesPerSample = 2;
  const dataSize = numFrames * numChannels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(offset, l < 0 ? l * 0x8000 : l * 0x7fff, true);
    offset += 2;
    view.setInt16(offset, r < 0 ? r * 0x8000 : r * 0x7fff, true);
    offset += 2;
  }
  return new Blob([buffer], { type: "audio/wav" });
}

function pseudoNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function generateClubTrack(): { url: string; durationMs: number } {
  const durationSec = 20;
  const total = durationSec * SAMPLE_RATE;
  const left = new Float32Array(total);
  const right = new Float32Array(total);
  const bpm = 124;
  const beatDur = 60 / bpm;

  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const beatFloat = t / beatDur;
    const beatIdx = Math.floor(beatFloat);
    const beatPos = beatFloat - beatIdx;
    const beatSec = beatPos * beatDur;
    const barIdx = Math.floor(beatIdx / 4);
    const beatInBar = beatIdx % 4;

    const isBuildup = barIdx >= 4 && barIdx < 6;
    const isDrop = barIdx >= 6;
    const n = pseudoNoise(i);

    let l = 0;
    let r = 0;

    // Kick drum
    const kickTrig = isBuildup
      ? (beatPos * 2) % 1 < 0.35
      : true;
    const kickSec = isBuildup ? (beatSec % (beatDur / 2)) : beatSec;
    if (kickTrig && kickSec < 0.24) {
      const env = Math.exp(-kickSec * (isDrop ? 13 : 16));
      const freq = 150 * Math.exp(-kickSec * 22) + 48;
      const kick = Math.sin(2 * Math.PI * freq * kickSec) * env * (isDrop ? 0.92 : 0.78);
      l += kick;
      r += kick;
    }

    // Snare on beats 1 and 3 (or buildup roll)
    const snareHit =
      (beatInBar === 1 || beatInBar === 3) && beatSec < 0.16;
    if (snareHit || (isBuildup && (beatSec % (beatDur / 4)) < 0.08)) {
      const sSec = isBuildup ? beatSec % (beatDur / 4) : beatSec;
      const env = Math.exp(-sSec * 28);
      const snare = (n * 0.55 + Math.sin(2 * Math.PI * 195 * sSec) * 0.35) * env * (isDrop ? 0.45 : 0.32);
      l += snare * (beatInBar === 1 ? 1.15 : 0.85);
      r += snare * (beatInBar === 3 ? 1.15 : 0.85);
    }

    // Off-beat hat
    const offSec = ((beatPos + 0.5) % 1) * beatDur;
    if (offSec < 0.06) {
      const hat = n * Math.exp(-offSec * 65) * (isDrop ? 0.26 : 0.16);
      l += hat * 0.85;
      r += hat * 1.1;
    }

    // Drop synth stab
    if (isDrop) {
      const noteFreqs = [110, 110, 130.8, 146.8];
      const f = noteFreqs[barIdx % noteFreqs.length];
      const sidechain = Math.min(1, beatSec / 0.14);
      const sawL = ((t * f * 1.004) % 1) * 2 - 1;
      const sawR = ((t * f * 0.996) % 1) * 2 - 1;
      l += sawL * sidechain * 0.14;
      r += sawR * sidechain * 0.14;
    }

    left[i] = l * 0.8;
    right[i] = r * 0.8;
  }

  const blob = encodeStereoWav(left, right, SAMPLE_RATE);
  return { url: URL.createObjectURL(blob), durationMs: durationSec * 1000 };
}

function generateHeavyBassTrack(): { url: string; durationMs: number } {
  const durationSec = 16;
  const total = durationSec * SAMPLE_RATE;
  const left = new Float32Array(total);
  const right = new Float32Array(total);
  const bpm = 105;
  const beatDur = 60 / bpm;

  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const beatFloat = t / beatDur;
    const beatIdx = Math.floor(beatFloat);
    const beatSec = (beatFloat - beatIdx) * beatDur;
    const beatInBar = beatIdx % 4;
    const n = pseudoNoise(i);

    let l = 0;
    let r = 0;

    // Deep sub kick on 0 and 2, plus syncopation
    if (beatInBar === 0 || beatInBar === 2) {
      const env = Math.exp(-beatSec * 8.5);
      const freq = 110 * Math.exp(-beatSec * 16) + 38;
      const sub = Math.sin(2 * Math.PI * freq * beatSec) * env * 0.95;
      l += sub;
      r += sub;
    } else if (beatSec < 0.18) {
      // Heavy clap on 1 and 3
      const clap = n * Math.exp(-beatSec * 22) * 0.42;
      l += clap;
      r += clap;
    }

    // Subtle hi-hat pulse
    const sixteenth = (beatFloat * 4) % 1;
    if (sixteenth < 0.12) {
      const hat = n * Math.exp(-sixteenth * 25) * 0.09;
      l += hat;
      r += hat;
    }

    left[i] = l * 0.85;
    right[i] = r * 0.85;
  }

  const blob = encodeStereoWav(left, right, SAMPLE_RATE);
  return { url: URL.createObjectURL(blob), durationMs: durationSec * 1000 };
}

function generateStereoLRTrack(): { url: string; durationMs: number } {
  const durationSec = 16;
  const total = durationSec * SAMPLE_RATE;
  const left = new Float32Array(total);
  const right = new Float32Array(total);
  const bpm = 128;
  const beatDur = 60 / bpm;

  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const beatFloat = t / beatDur;
    const beatIdx = Math.floor(beatFloat);
    const beatSec = (beatFloat - beatIdx) * beatDur;
    const isLeft = beatIdx % 2 === 0;
    const isBoth = beatIdx % 8 === 7;

    const env = Math.exp(-beatSec * 11);
    const kickFreq = 135 * Math.exp(-beatSec * 18) + 52;
    const tone =
      Math.sin(2 * Math.PI * kickFreq * beatSec) * env * 0.78 +
      Math.sin(2 * Math.PI * (isLeft ? 330 : 440) * t) * Math.exp(-beatSec * 9) * 0.28;

    left[i] = (isLeft || isBoth ? tone : 0) * 0.85;
    right[i] = (!isLeft || isBoth ? tone : 0) * 0.85;
  }

  const blob = encodeStereoWav(left, right, SAMPLE_RATE);
  return { url: URL.createObjectURL(blob), durationMs: durationSec * 1000 };
}

let cachedDemoTracks: AudioTrackItem[] | null = null;

export function getDemoTracks(): AudioTrackItem[] {
  if (cachedDemoTracks) return cachedDemoTracks;
  const club = generateClubTrack();
  const bass = generateHeavyBassTrack();
  const stereo = generateStereoLRTrack();
  cachedDemoTracks = [
    {
      id: "demo_club_124",
      title: "بیت کلاب و دراپ (124 BPM)",
      url: club.url,
      isBuiltInDemo: true,
      demoKey: "club",
      durationMs: club.durationMs,
    },
    {
      id: "demo_bass_105",
      title: "ساب بیس سنگین (105 BPM)",
      url: bass.url,
      isBuiltInDemo: true,
      demoKey: "bass",
      durationMs: bass.durationMs,
    },
    {
      id: "demo_stereo_128",
      title: "تست استریو چپ و راست (128 BPM)",
      url: stereo.url,
      isBuiltInDemo: true,
      demoKey: "stereo",
      durationMs: stereo.durationMs,
    },
  ];
  return cachedDemoTracks;
}
