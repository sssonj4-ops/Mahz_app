import React, { useMemo, useState } from "react";
import {
  Gauge,
  LayoutGrid,
  List,
  Pencil,
  Play,
  Power,
  RotateCcw,
  Search,
  Square,
  Trash2,
  X,
} from "lucide-react";
import {
  EffectsLayoutStyle,
  LightEffect,
  PRESET_EFFECTS,
  formatSpeedLabel,
  scaledDurationMs,
} from "../models/types";
import { useMahz } from "../state/useMahzStore";
import { CockpitCard, CockpitSectionTitle, PulsingDot } from "../components/CockpitPrimitives";
import { MiniTimelineStrip } from "../components/MiniTimelineStrip";

const CATEGORIES = ["همه", "ساخته شده", "کلاسیک", "سریع", "موجی", "پلیسی", "ویژه"];
const SPEED_PRESETS = [0.5, 0.75, 1.0, 1.5, 2.0, 3.0];

function nextEffectSpeed(current: number): number {
  if (current < 0.625) return 0.75;
  if (current < 0.875) return 1.0;
  if (current < 1.25) return 1.5;
  if (current < 1.75) return 2.0;
  return 0.5;
}

export const EffectsTab: React.FC = () => {
  const {
    settings,
    customEffects,
    activeEffectName,
    lampState,
    toggleOrRunEffect,
    stopAllOutputs,
    toggleManualChannel,
    toggleBothManual,
    setSpeedMultiplier,
    setEffectSpeed,
    loadEffectIntoBuilder,
    deleteCustomEffect,
  } = useMahz();

  const [category, setCategory] = useState("همه");
  const [query, setQuery] = useState("");
  const [showSpeedPanel, setShowSpeedPanel] = useState(false);

  const allEffects = useMemo(() => [...customEffects, ...PRESET_EFFECTS], [customEffects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEffects.filter((fx) => {
      if (category === "ساخته شده" && fx.isPreset) return false;
      if (category !== "همه" && category !== "ساخته شده" && fx.category !== category) return false;
      if (!q) return true;
      return (
        fx.name.toLowerCase().includes(q) ||
        fx.category.toLowerCase().includes(q) ||
        (fx.subtitle?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [allEffects, category, query]);

  const speedCustomized = Math.abs(settings.speedMultiplier - 1.0) >= 0.01;
  const bothOn = lampState.lamp0On && lampState.lamp1On && !activeEffectName;
  const hasAnyOutput = lampState.lamp0On || lampState.lamp1On || activeEffectName !== null;

  const renderQuickToggle = (
    label: string,
    active: boolean,
    accent: string,
    onClick: () => void
  ) => (
    <button
      type="button"
      onClick={onClick}
      className="flex-1 min-w-0 rounded-[14px] border px-2 py-2.5 flex flex-col items-center gap-1.5 transition cursor-pointer"
      style={{
        backgroundColor: active ? `${accent}33` : "var(--surface-elevated)",
        borderColor: active ? accent : "var(--outline)",
      }}
    >
      <span
        className="w-6 h-[3px] rounded-full"
        style={{
          backgroundColor: active ? accent : "rgba(148,163,184,0.3)",
          boxShadow: active ? `0 0 8px ${accent}` : undefined,
        }}
      />
      <span
        className="text-xs truncate w-full text-center"
        style={{
          color: active ? accent : "var(--text)",
          fontWeight: active ? 700 : 500,
        }}
      >
        {label}
      </span>
    </button>
  );

  const renderEffectItem = (fx: LightEffect) => {
    const isActive = activeEffectName === fx.name;
    const perSpeed = settings.effectSpeeds[fx.id] ?? 1.0;
    const isCustomSpeed = Math.abs(perSpeed - 1.0) >= 0.01;
    const totalMs = fx.steps.reduce((acc, st) => acc + scaledDurationMs(st, perSpeed), 0);
    const layout = settings.effectsLayoutStyle;

    if (layout === EffectsLayoutStyle.GRID_3COL) {
      return (
        <div
          key={fx.id}
          onClick={() => toggleOrRunEffect(fx)}
          className="cockpit-card rounded-2xl p-2.5 flex flex-col items-center text-center gap-2 cursor-pointer transition hover:border-[#FFB020]/60"
          style={
            isActive
              ? {
                  borderColor: "#FFB020",
                  background: "linear-gradient(180deg, rgba(255,176,32,0.22), var(--card-glass-bottom))",
                }
              : undefined
          }
        >
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: isActive ? "#FFB020" : "var(--surface-elevated)",
              color: isActive ? "#140E04" : "var(--text)",
            }}
          >
            {isActive ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          </span>
          <span className="text-[11px] font-bold leading-snug line-clamp-2" style={{ color: "var(--text)" }}>
            {fx.name}
          </span>
          <MiniTimelineStrip steps={fx.steps} height={6} />
        </div>
      );
    }

    if (layout === EffectsLayoutStyle.COMPACT_ROWS) {
      return (
        <div
          key={fx.id}
          onClick={() => toggleOrRunEffect(fx)}
          className="cockpit-card rounded-2xl px-3 py-2 flex items-center gap-2.5 cursor-pointer transition hover:border-[#FFB020]/60"
          style={
            isActive
              ? {
                  borderColor: "#FFB020",
                  background: "linear-gradient(90deg, rgba(255,176,32,0.2), var(--card-glass-bottom))",
                }
              : undefined
          }
        >
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{
              backgroundColor: isActive ? "#FFB020" : "var(--surface-elevated)",
              color: isActive ? "#140E04" : "var(--text)",
            }}
          >
            {isActive ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold truncate" style={{ color: "var(--text)" }}>
              {fx.name}
            </div>
            <div className="text-[10px]" style={{ color: "var(--muted)" }}>
              {fx.category} · {totalMs}ms
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setEffectSpeed(fx, nextEffectSpeed(perSpeed));
            }}
            className="font-latin text-[10px] font-bold px-2 py-1 rounded-full border shrink-0 cursor-pointer"
            style={{
              backgroundColor: isCustomSpeed ? "rgba(255,176,32,0.2)" : "var(--surface-elevated)",
              borderColor: isCustomSpeed ? "#FFB020" : "var(--outline)",
              color: isCustomSpeed ? "#FFB020" : "var(--muted)",
            }}
          >
            {formatSpeedLabel(perSpeed)}
          </button>
        </div>
      );
    }

    if (layout === EffectsLayoutStyle.CERAMIC_TILES) {
      return (
        <div
          key={fx.id}
          onClick={() => toggleOrRunEffect(fx)}
          className="cockpit-card rounded-[18px] p-3 flex flex-col gap-2 cursor-pointer transition hover:border-[#FFB020]/60"
          style={
            isActive
              ? {
                  borderColor: "#FFB020",
                  background: "linear-gradient(180deg, rgba(255,176,32,0.2), var(--card-glass-bottom))",
                }
              : undefined
          }
        >
          <div className="flex items-start justify-between gap-2">
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isActive ? "#FFB020" : "var(--surface-elevated)",
                color: isActive ? "#140E04" : "var(--text)",
              }}
            >
              {isActive ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEffectSpeed(fx, nextEffectSpeed(perSpeed));
              }}
              className="font-latin text-[10px] font-bold px-2 py-0.5 rounded-full border cursor-pointer"
              style={{
                backgroundColor: isCustomSpeed ? "rgba(255,176,32,0.2)" : "var(--surface-elevated)",
                borderColor: isCustomSpeed ? "#FFB020" : "var(--outline)",
                color: isCustomSpeed ? "#FFB020" : "var(--muted)",
              }}
            >
              {formatSpeedLabel(perSpeed)}
            </button>
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold truncate" style={{ color: "var(--text)" }}>
              {fx.name}
            </div>
            <div className="text-[11px] truncate" style={{ color: "var(--muted)" }}>
              {fx.steps.length} مرحله · {totalMs}ms
            </div>
          </div>
          <MiniTimelineStrip steps={fx.steps} height={7} />
        </div>
      );
    }

    // DETAILED_LIST (default)
    return (
      <div
        key={fx.id}
        onClick={() => toggleOrRunEffect(fx)}
        className="cockpit-card rounded-[18px] p-3 flex flex-col gap-2 cursor-pointer transition hover:border-[#FFB020]/60"
        style={
          isActive
            ? {
                borderColor: "#FFB020",
                background: "linear-gradient(180deg, rgba(255,176,32,0.2), var(--card-glass-bottom))",
              }
            : undefined
        }
      >
        <div className="flex items-center gap-3">
          <span
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{
              backgroundColor: isActive ? "#FFB020" : "var(--surface-elevated)",
              color: isActive ? "#140E04" : "var(--text)",
            }}
          >
            {isActive ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold truncate" style={{ color: "var(--text)" }}>
                {fx.name}
              </span>
              {isActive && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFB020]/20 border border-[#FFB020]/60 text-[#FFB020] shrink-0">
                  <PulsingDot color="#FFB020" size={5} />
                  در حال اجرا
                </span>
              )}
            </div>
            <div className="text-[11px] truncate" style={{ color: "var(--muted)" }}>
              {fx.subtitle || fx.category}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[11px] truncate"
            style={{ color: isCustomSpeed ? "#FFB020" : "var(--muted)" }}
          >
            {fx.subtitle ? `${fx.category} · ` : ""}
            {fx.steps.length} مرحله · {totalMs}ms
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEffectSpeed(fx, nextEffectSpeed(perSpeed));
              }}
              className="font-latin inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border cursor-pointer"
              style={{
                backgroundColor: isCustomSpeed ? "rgba(255,176,32,0.18)" : "var(--surface-elevated)",
                borderColor: isCustomSpeed ? "#FFB020" : "var(--outline)",
                color: isCustomSpeed ? "#FFB020" : "var(--muted)",
              }}
            >
              <Gauge className="w-3 h-3" />
              {formatSpeedLabel(perSpeed)}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                loadEffectIntoBuilder(fx);
              }}
              title="ویرایش در سازنده"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/5 cursor-pointer"
              style={{ color: isActive ? "rgba(56,189,248,0.35)" : "#38BDF8" }}
            >
              <Pencil className="w-4 h-4" />
            </button>
            {!fx.isPreset && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteCustomEffect(fx);
                }}
                title="حذف افکت"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/5 text-[#EF4444] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <MiniTimelineStrip steps={fx.steps} />
      </div>
    );
  };

  const gridClass =
    settings.effectsLayoutStyle === EffectsLayoutStyle.CERAMIC_TILES
      ? "grid grid-cols-2 gap-2.5"
      : settings.effectsLayoutStyle === EffectsLayoutStyle.GRID_3COL
      ? "grid grid-cols-3 gap-2"
      : "flex flex-col gap-2.5";

  return (
    <div className="space-y-3 pb-4">
      {/* Quick Manual Controls */}
      <div className="flex items-center gap-2">
        {renderQuickToggle(settings.channel0Name, lampState.lamp0On, "#38BDF8", () =>
          toggleManualChannel(0)
        )}
        {renderQuickToggle(settings.channel1Name, lampState.lamp1On, "#FFB020", () =>
          toggleManualChannel(1)
        )}
        {renderQuickToggle("هر دو", bothOn, "#67E8F9", toggleBothManual)}
        <button
          type="button"
          onClick={() => stopAllOutputs(true)}
          title="خاموش کردن همه"
          className="shrink-0 w-12 h-[54px] rounded-[14px] border flex items-center justify-center transition cursor-pointer"
          style={{
            backgroundColor: hasAnyOutput ? "rgba(239,68,68,0.18)" : "var(--surface-elevated)",
            borderColor: hasAnyOutput ? "#EF4444" : "var(--outline)",
            color: hasAnyOutput ? "#EF4444" : "var(--muted)",
          }}
        >
          <Power className="w-5 h-5" />
        </button>
      </div>

      {/* Toolbar: Search + Speed toggle */}
      <div className="flex items-center gap-2">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در افکت‌ها…"
            className="w-full pr-9 pl-8 py-2 rounded-2xl text-xs border outline-none bg-[var(--surface)] border-[var(--outline)] focus:border-[#38BDF8]"
            style={{ color: "var(--text)" }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowSpeedPanel((v) => !v)}
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold cursor-pointer"
          style={{
            backgroundColor:
              showSpeedPanel || speedCustomized ? "rgba(255,176,32,0.18)" : "var(--surface)",
            borderColor:
              showSpeedPanel || speedCustomized ? "#FFB020" : "var(--outline)",
            color: showSpeedPanel || speedCustomized ? "#FFB020" : "var(--text)",
          }}
        >
          <Gauge className="w-4 h-4" />
          <span className="font-latin">{formatSpeedLabel(settings.speedMultiplier)}</span>
        </button>
      </div>

      {/* Global Speed Control Panel */}
      {showSpeedPanel && (
        <CockpitCard accentGlow={speedCustomized ? "#FFB020" : null} className="space-y-2.5">
          <CockpitSectionTitle
            title="سرعت کلی اجرای افکت‌ها"
            icon={<Gauge className="w-4 h-4" />}
            tint="#FFB020"
            trailing={
              <div className="flex items-center gap-1.5">
                {speedCustomized && (
                  <button
                    type="button"
                    onClick={() => setSpeedMultiplier(1.0)}
                    className="p-1 text-[#FFB020] cursor-pointer"
                    title="بازنشانی سرعت"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <span className="font-latin text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FFB020]/20 border border-[#FFB020]/60 text-[#FFB020]">
                  {formatSpeedLabel(settings.speedMultiplier)}
                </span>
              </div>
            }
          />
          <input
            type="range"
            dir="ltr"
            min={0.25}
            max={3.0}
            step={0.25}
            value={settings.speedMultiplier}
            onChange={(e) => setSpeedMultiplier(Number(e.target.value))}
            className="w-full mahz-slider"
            style={{
              backgroundColor: "var(--surface-highest)",
              accentColor: "#FFB020",
            }}
          />
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar" dir="ltr">
            {SPEED_PRESETS.map((p) => {
              const selected = Math.abs(settings.speedMultiplier - p) < 0.01;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSpeedMultiplier(p)}
                  className="font-latin text-[11px] font-bold px-3 py-1 rounded-full border shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: selected ? "rgba(255,176,32,0.22)" : "var(--surface-elevated)",
                    borderColor: selected ? "#FFB020" : "var(--outline)",
                    color: selected ? "#FFB020" : "var(--muted)",
                  }}
                >
                  {formatSpeedLabel(p)}
                </button>
              );
            })}
          </div>
        </CockpitCard>
      )}

      {/* Category Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {CATEGORIES.map((cat) => {
          const active = cat === category;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer"
              style={{
                backgroundColor: active ? "rgba(56,189,248,0.2)" : "var(--surface)",
                borderColor: active ? "#38BDF8" : "var(--outline)",
                color: active ? "#38BDF8" : "var(--muted)",
              }}
            >
              {cat}
              {cat === "ساخته شده" && customEffects.length > 0 && (
                <span className="mr-1 font-latin text-[10px]">({customEffects.length})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Effects List / Grid */}
      {filtered.length === 0 ? (
        <CockpitCard className="py-10 text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#38BDF8]/15 text-[#38BDF8] flex items-center justify-center">
            {category === "ساخته شده" && customEffects.length === 0 ? (
              <List className="w-6 h-6" />
            ) : (
              <LayoutGrid className="w-6 h-6" />
            )}
          </div>
          <p className="text-sm font-bold" style={{ color: "var(--text)" }}>
            {category === "ساخته شده" && customEffects.length === 0
              ? "هنوز افکت شخصی‌سازی‌شده‌ای نساخته‌اید"
              : "افکتی با این مشخصات پیدا نشد"}
          </p>
          <p className="text-xs" style={{ color: "var(--muted)" }}>
            {category === "ساخته شده" && customEffects.length === 0
              ? "از تب «شخصی‌سازی» ریتم دلخواه خود را بسازید و ذخیره کنید."
              : "عبارت جست‌وجو یا دسته‌بندی را تغییر دهید."}
          </p>
          {(query || category !== "همه") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("همه");
              }}
              className="mt-2 px-4 py-1.5 rounded-full bg-[#38BDF8]/20 text-[#38BDF8] text-xs font-bold cursor-pointer"
            >
              پاک کردن فیلتر
            </button>
          )}
        </CockpitCard>
      ) : (
        <div className={gridClass}>{filtered.map(renderEffectItem)}</div>
      )}
    </div>
  );
};
