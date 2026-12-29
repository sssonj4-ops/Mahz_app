import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  FileCode2,
  Layers,
  Minus,
  Play,
  Plus,
  Save,
  Square,
  Trash2,
  Wrench,
} from "lucide-react";
import {
  BUILDER_SUB_TAB_LABELS,
  BuilderSubTab,
  PRESET_EFFECTS,
  effectToCsv,
  formatSpeedLabel,
  getScaledSequenceSteps,
} from "../models/types";
import { useMahz } from "../state/useMahzStore";
import { CockpitCard, CockpitSectionTitle } from "../components/CockpitPrimitives";
import { MiniTimelineStrip } from "../components/MiniTimelineStrip";

export const BuilderTab: React.FC = () => {
  const {
    builder,
    settings,
    customEffects,
    composerItems,
    activeEffectName,
    setBuilderSubTab,
    setBuilderName,
    toggleBuilderStepChannel,
    updateBuilderStepDuration,
    addBuilderStep,
    duplicateBuilderStep,
    removeBuilderStep,
    clearBuilderSteps,
    toggleBuilderPreview,
    saveBuilderEffect,
    importCsvIntoBuilder,
    addComposerItem,
    updateComposerItemRepeat,
    cycleComposerItemSpeed,
    moveComposerItem,
    removeComposerItem,
    clearComposer,
    toggleRunComposer,
    saveComposerAsCustomEffect,
  } = useMahz();

  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvDraft, setCsvDraft] = useState("");
  const [selectedPresetId, setSelectedPresetId] = useState<number>(PRESET_EFFECTS[0].id);
  const [repeatInput, setRepeatInput] = useState(2);
  const [comboSaveName, setComboSaveName] = useState("");
  const [comboSaveErr, setComboSaveErr] = useState<string | null>(null);

  const allEffects = useMemo(() => [...customEffects, ...PRESET_EFFECTS], [customEffects]);
  const totalBuilderMs = useMemo(
    () => builder.steps.reduce((acc, s) => acc + s.durationMs, 0),
    [builder.steps]
  );

  const isComposerRunning = activeEffectName === "__composer__";
  const totalComposerMs = useMemo(
    () =>
      composerItems.reduce((acc, item) => {
        const sc = getScaledSequenceSteps(item);
        const dur = sc.reduce((a, s) => a + s.durationMs, 0);
        return acc + dur * item.repeatCount;
      }, 0),
    [composerItems]
  );

  const handleSaveCombo = () => {
    const ok = saveComposerAsCustomEffect(comboSaveName);
    if (ok) {
      setComboSaveName("");
      setComboSaveErr(null);
    } else {
      setComboSaveErr("نام افکت تکراری یا خالی است");
    }
  };

  return (
    <div className="space-y-3 pb-4">
      {/* Sub-tab switch */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[var(--surface)] border border-[var(--outline)]">
        {([BuilderSubTab.STRUCTURE, BuilderSubTab.COMBO] as BuilderSubTab[]).map((tab) => {
          const active = builder.subTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setBuilderSubTab(tab)}
              className="py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              style={{
                backgroundColor: active ? "rgba(56,189,248,0.2)" : "transparent",
                color: active ? "#38BDF8" : "var(--muted)",
              }}
            >
              {tab === BuilderSubTab.STRUCTURE ? (
                <Wrench className="w-3.5 h-3.5" />
              ) : (
                <Layers className="w-3.5 h-3.5" />
              )}
              <span>{BUILDER_SUB_TAB_LABELS[tab]}</span>
            </button>
          );
        })}
      </div>

      {builder.subTab === BuilderSubTab.STRUCTURE ? (
        <>
          <CockpitCard className="space-y-3">
            <CockpitSectionTitle
              title={builder.editingEffectId > 0 ? "ویرایش افکت شخصی" : "ساخت افکت جدید"}
              icon={<Wrench className="w-4 h-4" />}
              tint="#38BDF8"
              trailing={
                <span className="font-latin text-[11px] text-[#94A3B8]">
                  {builder.steps.length} مرحله · {totalBuilderMs}ms
                </span>
              }
            />

            <input
              type="text"
              value={builder.effectName}
              onChange={(e) => setBuilderName(e.target.value)}
              placeholder="نام افکت (مثلاً: چشمک شبانه)"
              className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none bg-[var(--bg)] border-[var(--outline)] focus:border-[#38BDF8]"
              style={{ color: "var(--text)" }}
            />

            {builder.steps.length > 0 && <MiniTimelineStrip steps={builder.steps} height={11} />}

            {builder.statusMessage && (
              <div className="rounded-xl px-3 py-2 text-xs bg-[#38BDF8]/12 border border-[#38BDF8]/35 text-[#67E8F9]">
                {builder.statusMessage}
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleBuilderPreview}
                disabled={builder.steps.length === 0}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer disabled:opacity-40"
                style={{
                  backgroundColor: builder.isPreviewing
                    ? "rgba(255,176,32,0.22)"
                    : "var(--surface-elevated)",
                  borderColor: builder.isPreviewing ? "#FFB020" : "var(--outline)",
                  color: builder.isPreviewing ? "#FFB020" : "var(--text)",
                }}
              >
                {builder.isPreviewing ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>توقف پیش‌نمایش</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>پیش‌نمایش</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={saveBuilderEffect}
                disabled={builder.steps.length === 0}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold bg-[#38BDF8] text-[#06151C] transition cursor-pointer disabled:opacity-40"
              >
                <Save className="w-3.5 h-3.5" />
                <span>ذخیره افکت</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCsvDraft(effectToCsv(builder.steps, 1.0, false));
                  setShowCsvModal(true);
                }}
                title="ورود / خروجی CSV"
                className="w-10 h-10 rounded-xl border border-[var(--outline)] bg-[var(--surface-elevated)] flex items-center justify-center text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <FileCode2 className="w-4 h-4" />
              </button>
            </div>
          </CockpitCard>

          {/* Steps editor */}
          <div className="space-y-2">
            {builder.steps.map((step, idx) => (
              <CockpitCard key={idx} paddingClass="p-3" className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{ color: "var(--muted)" }}>
                    مرحله {idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => duplicateBuilderStep(idx)}
                      title="کپی مرحله"
                      className="p-1.5 rounded-lg hover:bg-white/5 text-[#38BDF8] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBuilderStep(idx)}
                      disabled={builder.steps.length <= 1}
                      title="حذف مرحله"
                      className="p-1.5 rounded-lg hover:bg-white/5 text-[#EF4444] disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBuilderStepChannel(idx, 0)}
                    className="flex-1 py-2 px-2 rounded-xl border text-xs font-bold transition cursor-pointer"
                    style={{
                      backgroundColor: step.ch0
                        ? "rgba(56,189,248,0.22)"
                        : "var(--surface-elevated)",
                      borderColor: step.ch0 ? "#38BDF8" : "var(--outline)",
                      color: step.ch0 ? "#38BDF8" : "var(--muted)",
                    }}
                  >
                    {settings.channel0Name}: {step.ch0 ? "روشن" : "خاموش"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleBuilderStepChannel(idx, 1)}
                    className="flex-1 py-2 px-2 rounded-xl border text-xs font-bold transition cursor-pointer"
                    style={{
                      backgroundColor: step.ch1
                        ? "rgba(255,176,32,0.22)"
                        : "var(--surface-elevated)",
                      borderColor: step.ch1 ? "#FFB020" : "var(--outline)",
                      color: step.ch1 ? "#FFB020" : "var(--muted)",
                    }}
                  >
                    {settings.channel1Name}: {step.ch1 ? "روشن" : "خاموش"}
                  </button>
                </div>

                <div className="flex items-center gap-2.5" dir="ltr">
                  <input
                    type="range"
                    min={20}
                    max={2000}
                    step={10}
                    value={Math.min(2000, step.durationMs)}
                    onChange={(e) => updateBuilderStepDuration(idx, Number(e.target.value))}
                    className="flex-1 mahz-slider"
                    style={{ backgroundColor: "var(--surface-highest)" }}
                  />
                  <input
                    type="number"
                    min={20}
                    max={10000}
                    step={10}
                    value={step.durationMs}
                    onChange={(e) => updateBuilderStepDuration(idx, Number(e.target.value) || 100)}
                    className="font-latin w-20 px-2 py-1 rounded-lg border text-xs text-center bg-[var(--bg)] border-[var(--outline)]"
                    style={{ color: "var(--text)" }}
                  />
                  <span className="font-latin text-[11px] text-[#64748B]">ms</span>
                </div>
              </CockpitCard>
            ))}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={addBuilderStep}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-dashed border-[#38BDF8]/60 bg-[#38BDF8]/10 text-[#38BDF8] text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن مرحله</span>
              </button>
              {builder.steps.length > 0 && (
                <button
                  type="button"
                  onClick={clearBuilderSteps}
                  className="px-4 py-2.5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444] text-xs font-bold cursor-pointer"
                >
                  پاک کردن
                </button>
              )}
            </div>
          </div>
        </>
      ) : (
        /* COMBO EFFECT COMPOSER */
        <div className="space-y-3">
          <CockpitCard className="space-y-3">
            <CockpitSectionTitle
              title="افزودن به زنجیره ترکیبی"
              icon={<Layers className="w-4 h-4" />}
              tint="#FFB020"
            />
            <div className="flex items-center gap-2">
              <select
                value={selectedPresetId}
                onChange={(e) => setSelectedPresetId(Number(e.target.value))}
                className="flex-1 px-3 py-2.5 rounded-xl border text-xs bg-[var(--bg)] border-[var(--outline)] outline-none"
                style={{ color: "var(--text)" }}
              >
                {allEffects.map((fx) => (
                  <option key={fx.id} value={fx.id}>
                    {fx.name}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-1 px-2 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-elevated)]">
                <button
                  type="button"
                  onClick={() => setRepeatInput((r) => Math.max(1, r - 1))}
                  className="p-1 text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-latin text-xs font-bold w-6 text-center">{repeatInput}×</span>
                <button
                  type="button"
                  onClick={() => setRepeatInput((r) => Math.min(20, r + 1))}
                  className="p-1 text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const fx = allEffects.find((e) => e.id === selectedPresetId);
                if (fx) addComposerItem(fx, repeatInput);
              }}
              className="w-full py-2.5 rounded-xl bg-[#FFB020] text-[#1A1002] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن به ترکیب</span>
            </button>
          </CockpitCard>

          <CockpitCard className="space-y-2.5">
            <CockpitSectionTitle
              title={`زنجیره ترکیبی (${composerItems.length})`}
              icon={<Play className="w-4 h-4" />}
              tint="#38BDF8"
              trailing={
                <span className="font-latin text-[11px] text-[#94A3B8]">{totalComposerMs}ms</span>
              }
            />

            {composerItems.length === 0 ? (
              <p className="text-xs text-center py-6" style={{ color: "var(--muted)" }}>
                هنوز افکتی به ترکیب اضافه نکرده‌اید.
              </p>
            ) : (
              <div className="space-y-2">
                {composerItems.map((item, idx) => (
                  <div
                    key={item.uid}
                    className="rounded-xl p-2.5 border border-[var(--outline)] bg-[var(--surface-elevated)] flex items-center gap-2"
                  >
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveComposerItem(idx, -1)}
                        disabled={idx === 0}
                        className="p-0.5 text-[#94A3B8] disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveComposerItem(idx, 1)}
                        disabled={idx === composerItems.length - 1}
                        className="p-0.5 text-[#94A3B8] disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold truncate block" style={{ color: "var(--text)" }}>
                        {item.effect.name}
                      </span>
                      <MiniTimelineStrip steps={item.effect.steps} height={5} className="mt-1" />
                    </div>
                    <button
                      type="button"
                      onClick={() => cycleComposerItemSpeed(item.uid)}
                      className="font-latin text-[10px] font-bold px-2 py-1 rounded-full bg-[#FFB020]/18 border border-[#FFB020]/50 text-[#FFB020] cursor-pointer"
                    >
                      {formatSpeedLabel(item.speedMultiplier)}
                    </button>
                    <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg bg-[var(--bg)] border border-[var(--outline)]">
                      <button
                        type="button"
                        onClick={() => updateComposerItemRepeat(item.uid, -1)}
                        className="p-0.5 text-[#94A3B8] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-latin text-[11px] font-bold w-5 text-center">
                        {item.repeatCount}×
                      </span>
                      <button
                        type="button"
                        onClick={() => updateComposerItemRepeat(item.uid, 1)}
                        className="p-0.5 text-[#94A3B8] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeComposerItem(item.uid)}
                      className="p-1 text-[#EF4444] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={toggleRunComposer}
                    className="flex-1 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: isComposerRunning ? "#EF4444" : "#38BDF8",
                      color: isComposerRunning ? "#FFFFFF" : "#06151C",
                    }}
                  >
                    {isComposerRunning ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>توقف اجرای ترکیبی</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>اجرای ترکیبی</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={clearComposer}
                    className="px-3.5 py-2.5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444] text-xs font-bold cursor-pointer"
                  >
                    پاک کردن
                  </button>
                </div>

                {/* Save combo as custom effect */}
                <div className="pt-2 border-t border-[var(--outline)] space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={comboSaveName}
                      onChange={(e) => {
                        setComboSaveName(e.target.value);
                        setComboSaveErr(null);
                      }}
                      placeholder="نام برای ذخیره ترکیب…"
                      className="flex-1 px-3 py-2 rounded-xl border text-xs bg-[var(--bg)] border-[var(--outline)] outline-none"
                      style={{ color: "var(--text)" }}
                    />
                    <button
                      type="button"
                      onClick={handleSaveCombo}
                      className="px-3.5 py-2 rounded-xl bg-[#22C55E] text-[#052E16] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>ذخیره</span>
                    </button>
                  </div>
                  {comboSaveErr && <p className="text-[11px] text-[#EF4444]">{comboSaveErr}</p>}
                </div>
              </div>
            )}
          </CockpitCard>
        </div>
      )}

      {/* CSV Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <CockpitCard className="w-full max-w-md space-y-3">
            <h3 className="text-sm font-bold" style={{ color: "var(--text)" }}>
              ورود / خروجی CSV
            </h3>
            <p className="text-[11px]" style={{ color: "var(--muted)" }}>
              فرمت هر مرحله: زمان به میلی‌ثانیه در یک خط، سپس وضعیت دو کانال (مثلاً <span className="font-latin">1,0</span>) در خط بعدی.
            </p>
            <textarea
              dir="ltr"
              rows={8}
              value={csvDraft}
              onChange={(e) => setCsvDraft(e.target.value)}
              className="w-full p-3 rounded-xl font-latin text-xs border bg-[var(--bg)] border-[var(--outline)] outline-none"
              style={{ color: "var(--text)" }}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (importCsvIntoBuilder(csvDraft)) setShowCsvModal(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#38BDF8] text-[#06151C] text-xs font-bold cursor-pointer"
              >
                اعمال CSV
              </button>
              <button
                type="button"
                onClick={() => setShowCsvModal(false)}
                className="px-4 py-2.5 rounded-xl border border-[var(--outline)] text-xs font-bold cursor-pointer"
                style={{ color: "var(--text)" }}
              >
                بستن
              </button>
            </div>
          </CockpitCard>
        </div>
      )}
    </div>
  );
};
