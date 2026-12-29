import React, { useMemo } from "react";
import { EffectStep, clampStepDuration } from "../models/types";

export const MiniTimelineStrip: React.FC<{
  steps: EffectStep[];
  maxSegments?: number;
  height?: number;
  className?: string;
}> = ({ steps, maxSegments = 24, height = 9, className = "" }) => {
  const segments = useMemo(() => {
    if (steps.length === 0) return [];
    const display =
      steps.length <= maxSegments
        ? steps
        : Array.from({ length: maxSegments }, (_, idx) => {
            const stride = steps.length / maxSegments;
            return steps[Math.min(steps.length - 1, Math.floor(idx * stride))];
          });
    const weights = display.map((st) => clampStepDuration(st.durationMs));
    const total = Math.max(1, weights.reduce((a, b) => a + b, 0));
    const norm = weights.map((w) => Math.max(0.04, w / total));
    const normSum = Math.max(1, norm.reduce((a, b) => a + b, 0));
    return display.map((st, idx) => ({
      widthPct: (norm[idx] / normSum) * 100,
      color:
        st.ch0 && st.ch1
          ? "#93E5FF"
          : st.ch0
          ? "#38BDF8"
          : st.ch1
          ? "#FFB020"
          : "#1F2937",
    }));
  }, [steps, maxSegments]);

  return (
    <div
      dir="ltr"
      className={`w-full rounded-full overflow-hidden flex items-stretch gap-[1.5px] bg-[#0A0E16] p-[1.5px] ${className}`}
      style={{ height }}
    >
      {segments.map((seg, i) => (
        <div
          key={i}
          className="h-full rounded-[2px]"
          style={{
            width: `${seg.widthPct}%`,
            backgroundColor: seg.color,
          }}
        />
      ))}
    </div>
  );
};
