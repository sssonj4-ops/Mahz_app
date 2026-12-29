import {
  DEFAULT_APP_SETTINGS,
  DEFAULT_MUSIC_SETTINGS,
  ALL_SIGNAL_POSITIONS,
  LightEffect,
  MusicPlaylist,
  StoredAppSettings,
} from "../models/types";

const SETTINGS_KEY = "mahz_kit_settings_v1";
const CUSTOM_EFFECTS_KEY = "mahz_custom_effects_v1";
const PLAYLISTS_KEY = "mahz_playlists_v1";
const RUNNER_HIGH_SCORE_KEY = "mahz_runner_high_score_v1";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSettings(): StoredAppSettings {
  const parsed = safeParse<Partial<StoredAppSettings>>(localStorage.getItem(SETTINGS_KEY), {});
  const signalPositions =
    Array.isArray(parsed.signalPositions) && parsed.signalPositions.length > 0
      ? parsed.signalPositions
      : [...ALL_SIGNAL_POSITIONS];
  return {
    ...DEFAULT_APP_SETTINGS,
    ...parsed,
    signalPositions,
    effectSpeeds: parsed.effectSpeeds ? { ...parsed.effectSpeeds } : {},
    musicSettings: {
      ...DEFAULT_MUSIC_SETTINGS,
      ...(parsed.musicSettings || {}),
      repeatOne: false, // match Android sessionRepeatOne behavior
    },
  };
}

export function saveSettings(settings: StoredAppSettings): void {
  try {
    const toPersist: StoredAppSettings = {
      ...settings,
      musicSettings: { ...settings.musicSettings, repeatOne: false },
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(toPersist));
  } catch {
    // ignore quota errors
  }
}

export function loadCustomEffects(): LightEffect[] {
  const list = safeParse<LightEffect[]>(localStorage.getItem(CUSTOM_EFFECTS_KEY), []);
  if (!Array.isArray(list)) return [];
  return list.map((fx) => ({ ...fx, isPreset: false }));
}

export function saveCustomEffects(effects: LightEffect[]): void {
  try {
    localStorage.setItem(CUSTOM_EFFECTS_KEY, JSON.stringify(effects));
  } catch {
    // ignore
  }
}

export function loadSavedPlaylists(): MusicPlaylist[] {
  const list = safeParse<MusicPlaylist[]>(localStorage.getItem(PLAYLISTS_KEY), []);
  if (!Array.isArray(list)) return [];
  // Filter out stale blob URLs from previous sessions since browsers invalidate object URLs on reload
  return list
    .filter((p) => p && typeof p.id === "number" && p.id > 0)
    .map((p) => ({
      ...p,
      isDemoPlaylist: false,
      tracks: Array.isArray(p.tracks)
        ? p.tracks.filter((t) => t.url && !t.url.startsWith("blob:"))
        : [],
    }));
}

export function savePlaylists(playlists: MusicPlaylist[]): void {
  try {
    const userOnly = playlists
      .filter((p) => !p.isDemoPlaylist && p.id > 0)
      .map((p) => ({
        ...p,
        // Don't persist ephemeral blob: URLs that break after refresh
        tracks: p.tracks.filter((t) => !t.url.startsWith("blob:")),
      }));
    localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(userOnly));
  } catch {
    // ignore
  }
}

export function loadRunnerHighScore(): number {
  const raw = localStorage.getItem(RUNNER_HIGH_SCORE_KEY);
  const val = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(val) && val > 0 ? val : 0;
}

export function saveRunnerHighScore(score: number): void {
  try {
    localStorage.setItem(RUNNER_HIGH_SCORE_KEY, String(Math.max(0, Math.floor(score))));
  } catch {
    // ignore
  }
}
