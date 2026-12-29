import React, { useEffect, useRef } from "react";
import { SkipForward } from "lucide-react";

interface IntroWindow extends Window {
  mahzStopIntro?: () => void;
  mahzPauseIntro?: () => void;
  mahzResumeIntro?: () => void;
}

export const IntroAnimationScreen: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const doneRef = useRef(false);

  const finishOnce = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    try {
      (iframeRef.current?.contentWindow as IntroWindow | null | undefined)?.mahzStopIntro?.();
    } catch {
      // ignore
    }
    onFinish();
  };

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      const data = ev.data as { source?: string; type?: string } | undefined;
      if (data?.source === "mahz-intro" && data.type === "done") {
        finishOnce();
      }
    };
    window.addEventListener("message", onMessage);

    // Safety fallback timeout so user is never stuck if WebGL fails
    const safetyTimer = window.setTimeout(() => {
      finishOnce();
    }, 28000);

    return () => {
      window.removeEventListener("message", onMessage);
      window.clearTimeout(safetyTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#06090F]">
      <iframe
        ref={iframeRef}
        src="/intro/index.html?insetTop=0"
        title="انیمیشن خوش‌آمدگویی Mahz"
        className="w-full h-full border-0 block"
        allow="webgl"
      />
      <button
        type="button"
        onClick={finishOnce}
        className="fixed top-4 left-4 z-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B111C]/80 border border-white/20 text-white text-xs font-bold backdrop-blur-md hover:bg-[#172033] transition cursor-pointer"
      >
        <span>رد کردن</span>
        <SkipForward className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
