import React, { useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  FolderPlus,
  Music,
  Pause,
  Play,
  Plus,
  Repeat,
  Repeat1,
  RotateCcw,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Sliders,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  ENERGY_PHASE_LABELS,
  MusicEnergyPhase,
  RHYTHM_ENGINE_LIST,
  RHYTHM_ENGINE_META,
  RHYTHM_PATTERN_LABELS,
  RhythmEngineMode,
} from "../models/types";
import { useMahz } from "../state/useMahzStore";

function formatTime(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export const MusicTab: React.FC = () => {
  const {
    playlists,
    activePlaylistId,
    playlist,
    activeTrackIndex,
    searchQuery,
    settings,
    musicState,
    createPlaylist,
    selectPlaylist,
    deletePlaylist,
    loadPickedAudioFiles,
    removeTrackFromPlaylist,
    clearActivePlaylist,
    restoreDemoPlaylist,
    playTrackAt,
    toggleMusicPlayPause,
    playNextTrack,
    playPrevTrack,
    playAllFromStart,
    playShuffleStart,
    seekMusicTo,
    setSearchQuery,
    updateMusicSettings,
  } = useMahz();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showTuning, setShowTuning] = useState(false);
  const [showNewPlaylist, setShowNewPlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");

  const ms = settings.musicSettings;
  const activeMode = ms.stereoMode ? RhythmEngineMode.STEREO_LR : ms.rhythmMode;
  const activeTrack = playlist[activeTrackIndex] ?? null;
  const activePlaylist = playlists.find((p) => p.id === activePlaylistId) ?? playlists[0];

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return playlist
      .map((track, idx) => ({ track, idx }))
      .filter(({ track }) => !q || track.title.toLowerCase().includes(q));
  }, [playlist, searchQuery]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) loadPickedAudioFiles(files);
    e.target.value = "";
  };

  return (
    <div className="relative space-y-3 pb-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={handleFilePick}
      />

      {/* Unified Music Rhythm Deck with looping video backdrop */}
      <div className="relative rounded-[22px] overflow-hidden border border-[#243147] bg-[#070B12] shadow-2xl">
        <video
          src="/media/music_bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,9,15,0.72) 0%, rgba(10,15,26,0.88) 65%, rgba(7,11,18,0.96) 100%)",
          }}
        />

        <div className="relative z-10 p-4 space-y-3">
          {/* Header: Active track + BPM / Phase badge */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-[#38BDF8] font-bold">
                <Music className="w-3.5 h-3.5" />
                <span>{activePlaylist?.name ?? "موزیک‌سینک هوشمند"}</span>
              </div>
              <h2 className="text-base font-bold text-white truncate mt-0.5">
                {activeTrack?.title ?? "یک آهنگ برای همگام‌سازی انتخاب کنید"}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className="text-[10px] font-bold px-2.5 py-1 rounded-full border"
                style={{
                  backgroundColor:
                    musicState.energyPhase === MusicEnergyPhase.DROP
                      ? "rgba(255,176,32,0.25)"
                      : "rgba(56,189,248,0.18)",
                  borderColor:
                    musicState.energyPhase === MusicEnergyPhase.DROP
                      ? "#FFB020"
                      : "rgba(56,189,248,0.5)",
                  color:
                    musicState.energyPhase === MusicEnergyPhase.DROP ? "#FFD166" : "#67E8F9",
                }}
              >
                {ENERGY_PHASE_LABELS[musicState.energyPhase]}
              </span>
              <span className="font-latin text-xs font-bold px-2.5 py-1 rounded-full bg-[#141C2B]/90 border border-[#283750] text-white">
                {musicState.bpm} BPM
              </span>
            </div>
          </div>

          {/* 24-bar Live FFT Spectrum */}
          <div
            dir="ltr"
            className="h-16 rounded-2xl bg-[#070C15]/80 border border-[#1E2B42] px-2.5 py-2 flex items-end gap-[3px]"
            style={{
              boxShadow:
                musicState.isPlaying && musicState.beatFlashPulse > 0.25
                  ? `0 0 ${Math.round(musicState.beatFlashPulse * 20)}px rgba(255,176,32,0.28)`
                  : undefined,
            }}
          >
            {musicState.spectrumBars.map((val, i) => {
              const hPct = Math.max(8, Math.round((musicState.isPlaying ? val : 0.06) * 100));
              const isPeak = i < 6;
              return (
                <div
                  key={i}
                  className="flex-1 rounded-t-sm transition-[height] duration-75"
                  style={{
                    height: `${hPct}%`,
                    background: isPeak
                      ? "linear-gradient(180deg, #FFD166 0%, #FFB020 100%)"
                      : "linear-gradient(180deg, #67E8F9 0%, #0284C7 100%)",
                    opacity: musicState.isPlaying ? 0.92 : 0.25,
                  }}
                />
              );
            })}
          </div>

          {/* Beat Sequencer Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5" dir="ltr">
              {[0, 1, 2, 3].map((beat) => {
                const current = musicState.isPlaying && musicState.beatInBar === beat;
                const isDrop = musicState.energyPhase === MusicEnergyPhase.DROP;
                return (
                  <span
                    key={beat}
                    className="h-[7px] rounded-full transition-all duration-100"
                    style={{
                      width: current ? 24 : 13,
                      backgroundColor: current
                        ? isDrop
                          ? "#FFB020"
                          : "#38BDF8"
                        : "#1E293B",
                    }}
                  />
                );
              })}
            </div>
            <span className="text-[11px] px-2.5 py-0.5 rounded-lg bg-[#141C2B] border border-[#283750] text-[#E2E8F0]">
              {RHYTHM_PATTERN_LABELS[musicState.activePattern]}
            </span>
          </div>

          {/* Live L / R indicator pills */}
          <div className="flex items-center justify-between gap-2">
            <span
              className="px-3 py-1 rounded-full text-[11px] font-bold border transition"
              style={{
                backgroundColor:
                  musicState.isPlaying && musicState.lamp0Active
                    ? "rgba(56,189,248,0.28)"
                    : "rgba(20,28,43,0.7)",
                borderColor:
                  musicState.isPlaying && musicState.lamp0Active ? "#38BDF8" : "#243147",
                color: musicState.isPlaying && musicState.lamp0Active ? "#67E8F9" : "#64748B",
              }}
            >
              چپ
            </span>
            <span className="text-[11px] font-medium text-[#94A3B8]">
              {musicState.isPlaying
                ? musicState.usingLiveVisualizer
                  ? "تحلیل زنده FFT"
                  : musicState.lamp0Active && musicState.lamp1Active
                  ? "● جفت ●"
                  : musicState.lamp0Active
                  ? "◀ سمت چپ"
                  : musicState.lamp1Active
                  ? "سمت راست ▶"
                  : "—"
                : "آماده همگام‌سازی"}
            </span>
            <span
              className="px-3 py-1 rounded-full text-[11px] font-bold border transition"
              style={{
                backgroundColor:
                  musicState.isPlaying && musicState.lamp1Active
                    ? "rgba(255,176,32,0.28)"
                    : "rgba(20,28,43,0.7)",
                borderColor:
                  musicState.isPlaying && musicState.lamp1Active ? "#FFB020" : "#243147",
                color: musicState.isPlaying && musicState.lamp1Active ? "#FFD166" : "#64748B",
              }}
            >
              راست
            </span>
          </div>

          {/* Seek Bar */}
          <div className="space-y-1" dir="ltr">
            <input
              type="range"
              min={0}
              max={Math.max(1, musicState.durationMs)}
              value={Math.min(musicState.positionMs, Math.max(1, musicState.durationMs))}
              onChange={(e) => seekMusicTo(Number(e.target.value))}
              className="w-full mahz-slider"
              style={{ backgroundColor: "#1E293B" }}
            />
            <div className="flex items-center justify-between font-latin text-[10px] text-[#94A3B8]">
              <span>{formatTime(musicState.positionMs)}</span>
              <span>{formatTime(musicState.durationMs)}</span>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="flex items-center justify-evenly gap-2 pt-1">
            <button
              type="button"
              onClick={() => updateMusicSettings((p) => ({ ...p, shuffle: !p.shuffle }))}
              className="p-2 rounded-full transition cursor-pointer"
              style={{ color: ms.shuffle ? "#38BDF8" : "#94A3B8" }}
              title="پخش تصادفی"
            >
              <Shuffle className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => playNextTrack(false)}
              className="p-2 rounded-full text-white hover:bg-white/10 transition cursor-pointer"
              title="بعدی"
            >
              <SkipForward className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={toggleMusicPlayPause}
              className="w-14 h-14 rounded-full bg-[#FFB020] text-[#1F1200] flex items-center justify-center shadow-[0_0_24px_rgba(255,176,32,0.4)] hover:scale-105 transition cursor-pointer"
              title={musicState.isPlaying ? "توقف" : "پخش"}
            >
              {musicState.isPlaying ? (
                <Pause className="w-7 h-7 fill-current" />
              ) : (
                <Play className="w-7 h-7 fill-current mr-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={playPrevTrack}
              className="p-2 rounded-full text-white hover:bg-white/10 transition cursor-pointer"
              title="قبلی"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => updateMusicSettings((p) => ({ ...p, repeatOne: !p.repeatOne }))}
              className="p-2 rounded-full border transition cursor-pointer"
              style={{
                backgroundColor: ms.repeatOne ? "rgba(255,176,32,0.22)" : "transparent",
                borderColor: ms.repeatOne ? "#FFB020" : "transparent",
                color: ms.repeatOne ? "#FFB020" : "#94A3B8",
              }}
              title="تکرار آهنگ فعلی"
            >
              {ms.repeatOne ? <Repeat1 className="w-5 h-5" /> : <Repeat className="w-5 h-5" />}
            </button>
          </div>

          <div className="h-px bg-white/10" />

          {/* Smart Rhythm Mode Selector */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <Sparkles className="w-4 h-4 text-[#38BDF8]" />
              <span>حالت موتور هوشمند</span>
            </div>
            <button
              type="button"
              onClick={() => setShowTuning((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer"
              style={{
                backgroundColor: showTuning ? "rgba(56,189,248,0.2)" : "#141C2B",
                borderColor: showTuning ? "rgba(56,189,248,0.7)" : "#283750",
                color: showTuning ? "#38BDF8" : "#CBD5E1",
              }}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>تنظیمات</span>
              {showTuning ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {RHYTHM_ENGINE_LIST.map((mode) => {
              const selected = activeMode === mode;
              const accent = mode === RhythmEngineMode.STEREO_LR ? "#38BDF8" : "#FFB020";
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    updateMusicSettings((p) => ({
                      ...p,
                      rhythmMode: mode,
                      stereoMode: mode === RhythmEngineMode.STEREO_LR,
                    }))
                  }
                  className="shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold border transition cursor-pointer"
                  style={{
                    backgroundColor: selected ? `${accent}36` : "#141C2B",
                    borderColor: selected ? `${accent}BF` : "#283750",
                    color: selected ? accent : "#CBD5E1",
                  }}
                >
                  {RHYTHM_ENGINE_META[mode].shortLabelFa}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#94A3B8]">{RHYTHM_ENGINE_META[activeMode].descriptionFa}</p>

          {/* Collapsible Tuning Drawer */}
          {showTuning && (
            <div className="rounded-2xl bg-[#101724] border border-[#243147] p-3 space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-white font-semibold">حساسیت تشخیص ضرب</span>
                  <span className="font-latin px-2 py-0.5 rounded-full bg-[#FFB020]/20 text-[#FFB020] text-[11px] font-bold">
                    {ms.sensitivity}%
                  </span>
                </div>
                <input
                  type="range"
                  dir="ltr"
                  min={10}
                  max={100}
                  value={ms.sensitivity}
                  onChange={(e) =>
                    updateMusicSettings((p) => ({ ...p, sensitivity: Number(e.target.value) }))
                  }
                  className="w-full mahz-slider"
                  style={{ backgroundColor: "#25324A" }}
                />
              </div>

              {activeMode !== RhythmEngineMode.STEREO_LR ? (
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-white font-semibold">پویایی و چگالی ریتم</span>
                    <span className="font-latin px-2 py-0.5 rounded-full bg-[#38BDF8]/20 text-[#38BDF8] text-[11px] font-bold">
                      {ms.energyBias}%
                    </span>
                  </div>
                  <input
                    type="range"
                    dir="ltr"
                    min={10}
                    max={100}
                    value={ms.energyBias}
                    onChange={(e) =>
                      updateMusicSettings((p) => ({ ...p, energyBias: Number(e.target.value) }))
                    }
                    className="w-full mahz-slider"
                    style={{ backgroundColor: "#25324A", accentColor: "#38BDF8" }}
                  />
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-white font-semibold">شدت جداسازی چپ و راست</span>
                    <span className="font-latin px-2 py-0.5 rounded-full bg-[#38BDF8]/20 text-[#38BDF8] text-[11px] font-bold">
                      {ms.separation}%
                    </span>
                  </div>
                  <input
                    type="range"
                    dir="ltr"
                    min={0}
                    max={100}
                    value={ms.separation}
                    onChange={(e) =>
                      updateMusicSettings((p) => ({ ...p, separation: Number(e.target.value) }))
                    }
                    className="w-full mahz-slider"
                    style={{ backgroundColor: "#25324A", accentColor: "#38BDF8" }}
                  />
                </div>
              )}

              <label className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 cursor-pointer">
                <span className="text-xs text-[#E2E8F0]">جابه‌جا کردن خروجی چپ و راست</span>
                <input
                  type="checkbox"
                  checked={ms.swapChannels}
                  onChange={(e) =>
                    updateMusicSettings((p) => ({ ...p, swapChannels: e.target.checked }))
                  }
                  className="w-4 h-4 accent-[#38BDF8]"
                />
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Playlist selector & actions */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {playlists.map((pl) => {
          const active = pl.id === activePlaylistId;
          return (
            <button
              key={pl.id}
              type="button"
              onClick={() => selectPlaylist(pl.id)}
              className="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer"
              style={{
                backgroundColor: active ? "rgba(56,189,248,0.2)" : "var(--surface)",
                borderColor: active ? "#38BDF8" : "var(--outline)",
                color: active ? "#38BDF8" : "var(--muted)",
              }}
            >
              {pl.name} ({pl.tracks.length})
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setShowNewPlaylist((v) => !v)}
          className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border border-dashed border-[#38BDF8]/50 text-[#38BDF8] cursor-pointer"
        >
          <FolderPlus className="w-3.5 h-3.5" />
          <span>پلی‌لیست جدید</span>
        </button>
      </div>

      {showNewPlaylist && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
            placeholder="نام پلی‌لیست جدید…"
            className="flex-1 px-3 py-2 rounded-xl border text-xs bg-[var(--surface)] border-[var(--outline)] outline-none"
            style={{ color: "var(--text)" }}
          />
          <button
            type="button"
            onClick={() => {
              if (newPlaylistName.trim()) {
                createPlaylist(newPlaylistName);
                setNewPlaylistName("");
                setShowNewPlaylist(false);
              }
            }}
            className="px-4 py-2 rounded-xl bg-[#38BDF8] text-[#06151C] text-xs font-bold cursor-pointer"
          >
            ساختن
          </button>
        </div>
      )}

      {/* Search & track actions */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex-1 min-w-[160px] relative">
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جست‌وجوی آهنگ…"
            className="w-full pr-9 pl-3 py-2 rounded-xl border text-xs bg-[var(--surface)] border-[var(--outline)] outline-none"
            style={{ color: "var(--text)" }}
          />
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#38BDF8] text-[#06151C] text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن فایل</span>
        </button>
        <button
          type="button"
          onClick={playAllFromStart}
          disabled={playlist.length === 0}
          className="px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface)] text-xs font-bold disabled:opacity-40 cursor-pointer"
          style={{ color: "var(--text)" }}
        >
          پخش همه
        </button>
        <button
          type="button"
          onClick={playShuffleStart}
          disabled={playlist.length === 0}
          className="px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface)] text-xs font-bold disabled:opacity-40 cursor-pointer"
          style={{ color: "var(--text)" }}
        >
          تصادفی
        </button>
      </div>

      {/* Tracks list */}
      <div className="space-y-1.5">
        {filteredTracks.length === 0 ? (
          <div className="cockpit-card rounded-2xl py-8 px-4 text-center space-y-2">
            <p className="text-xs font-bold" style={{ color: "var(--muted)" }}>
              آهنگی در این پلی‌لیست نیست.
            </p>
            {activePlaylist?.isDemoPlaylist ? (
              <button
                type="button"
                onClick={restoreDemoPlaylist}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFB020]/20 text-[#FFB020] text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>بازگردانی بیت‌های آزمایشی</span>
              </button>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-1.5 rounded-full bg-[#38BDF8] text-[#06151C] text-xs font-bold cursor-pointer"
                >
                  انتخاب فایل صوتی
                </button>
                <button
                  type="button"
                  onClick={() => deletePlaylist(activePlaylistId)}
                  className="px-3.5 py-1.5 rounded-full border border-[#EF4444]/40 text-[#EF4444] text-xs font-bold cursor-pointer"
                >
                  حذف پلی‌لیست
                </button>
              </div>
            )}
          </div>
        ) : (
          filteredTracks.map(({ track, idx }) => {
            const isCurrent = idx === activeTrackIndex;
            return (
              <div
                key={track.id}
                onClick={() => playTrackAt(idx)}
                className="cockpit-card rounded-2xl px-3 py-2.5 flex items-center gap-3 cursor-pointer transition hover:border-[#38BDF8]/60"
                style={
                  isCurrent
                    ? {
                        borderColor: "#FFB020",
                        background:
                          "linear-gradient(90deg, rgba(255,176,32,0.18), var(--card-glass-bottom))",
                      }
                    : undefined
                }
              >
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isCurrent ? "#FFB020" : "var(--surface-elevated)",
                    color: isCurrent ? "#140E04" : "var(--text)",
                  }}
                >
                  {isCurrent && musicState.isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold truncate" style={{ color: "var(--text)" }}>
                    {track.title}
                  </div>
                  <div className="text-[10px]" style={{ color: "var(--muted)" }}>
                    {track.isBuiltInDemo ? "بیت آماده تست" : "فایل محلی (نشست فعلی)"}
                    {track.durationMs ? ` · ${formatTime(track.durationMs)}` : ""}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeTrackFromPlaylist(idx);
                  }}
                  className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#EF4444] cursor-pointer"
                  title="حذف آهنگ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}

        {activePlaylist && !activePlaylist.isDemoPlaylist && playlist.length > 0 && (
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={clearActivePlaylist}
              className="text-[11px] text-[#94A3B8] hover:text-[#EF4444] px-2 py-1 cursor-pointer"
            >
              پاک کردن لیست
            </button>
            <button
              type="button"
              onClick={() => deletePlaylist(activePlaylistId)}
              className="text-[11px] text-[#EF4444] px-2 py-1 cursor-pointer"
            >
              حذف پلی‌لیست
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
