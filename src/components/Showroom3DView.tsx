import React, { useEffect, useMemo, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  BIKE_MODEL_META,
  BikeModel,
  CAR_MODEL_META,
  CarBodyColor,
  CarModel,
  ShowroomLightState,
  SignalPosition,
  TurnSignalColor,
  VehicleType,
} from "../models/types";

interface ShowroomWindow extends Window {
  mahzApplyState?: (cfg: Record<string, unknown>) => void;
  mahzSetKitLamps?: (l: boolean, r: boolean) => void;
  mahzSetCompactMode?: (compact: boolean) => void;
  mahzTriggerFlash?: () => void;
  mahzTriggerShow?: () => void;
  mahzSetPaused?: (paused: boolean) => void;
  mahzClearEffectPattern?: () => void;
}

export interface Showroom3DViewProps {
  vehicleType: VehicleType;
  carModel: CarModel;
  bikeModel: BikeModel;
  carBodyColor: CarBodyColor;
  bikePaintId: string;
  turnSignalColor: TurnSignalColor;
  signalPositions: SignalPosition[];
  showroomLight: ShowroomLightState;
  lamp0On: boolean;
  lamp1On: boolean;
  compactMode?: boolean;
  paused?: boolean;
  className?: string;
}

export const Showroom3DView: React.FC<Showroom3DViewProps> = ({
  vehicleType,
  carModel,
  bikeModel,
  carBodyColor,
  bikePaintId,
  turnSignalColor,
  signalPositions,
  showroomLight,
  lamp0On,
  lamp1On,
  compactMode = false,
  paused = false,
  className = "",
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [ready, setReady] = useState(false);
  const [loadingModel, setLoadingModel] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const lastFlashNonceRef = useRef(showroomLight.flashNonce);
  const lastShowNonceRef = useRef(showroomLight.welcomeShowNonce);

  const isBike = vehicleType === VehicleType.BIKE;
  const modelKey = isBike ? BIKE_MODEL_META[bikeModel].id : CAR_MODEL_META[carModel].id;
  const paintKey = isBike ? bikePaintId || "orig" : carBodyColor;
  const sigFront = signalPositions.includes(SignalPosition.FRONT) ? "1" : "0";
  const sigFender = signalPositions.includes(SignalPosition.FENDER) ? "1" : "0";
  const sigRear = signalPositions.includes(SignalPosition.REAR) ? "1" : "0";

  // Keep iframe src stable per vehicle type so switching models updates cleanly via mahzApplyState
  const iframeSrc = useMemo(() => {
    const base = isBike ? "/showroom/bikes.html" : "/showroom/index.html";
    const qs = new URLSearchParams({
      model: modelKey,
      paint: paintKey,
      signalColor: turnSignalColor,
      sigFront,
      sigFender,
      sigRear,
      env: showroomLight.env,
      kitL: lamp0On ? "1" : "0",
      kitR: lamp1On ? "1" : "0",
      autoRotate: showroomLight.autoRotate ? "1" : "0",
    });
    return `${base}?${qs.toString()}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBike]);

  useEffect(() => {
    setReady(false);
    setErrorMsg(null);
    setLoadingModel(modelKey);
  }, [isBike]);

  useEffect(() => {
    const handleMessage = (ev: MessageEvent) => {
      const data = ev.data as
        | { source?: string; type?: string; key?: string; message?: string }
        | undefined;
      if (!data || data.source !== "mahz-showroom") return;
      if (data.type === "engineReady") {
        setReady(true);
        setLoadingModel(null);
      } else if (data.type === "modelLoading") {
        setLoadingModel(data.key ?? "");
        setErrorMsg(null);
      } else if (data.type === "modelLoaded") {
        setReady(true);
        setLoadingModel(null);
        setErrorMsg(null);
      } else if (data.type === "modelError") {
        setLoadingModel(null);
        setErrorMsg(data.message || "خطا در بارگذاری مدل سه‌بعدی");
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const pushState = () => {
    const win = iframeRef.current?.contentWindow as ShowroomWindow | null | undefined;
    if (!win?.mahzApplyState) return;
    try {
      win.mahzApplyState({
        model: modelKey,
        paint: paintKey,
        signalColor: turnSignalColor,
        sigFront: signalPositions.includes(SignalPosition.FRONT),
        sigFender: signalPositions.includes(SignalPosition.FENDER),
        sigRear: signalPositions.includes(SignalPosition.REAR),
        headMode: showroomLight.headMode,
        fogOn: showroomLight.fogOn,
        brakeOn: showroomLight.brakeOn,
        reverseOn: showroomLight.reverseOn,
        driveOn: showroomLight.driveOn,
        autoRotate: showroomLight.autoRotate,
        env: showroomLight.env,
        camera: showroomLight.camera,
        kitL: lamp0On,
        kitR: lamp1On,
      });
    } catch {
      // ignore cross-frame timing errors
    }
  };

  useEffect(() => {
    if (!ready) return;
    pushState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    ready,
    modelKey,
    paintKey,
    turnSignalColor,
    sigFront,
    sigFender,
    sigRear,
    showroomLight.headMode,
    showroomLight.fogOn,
    showroomLight.brakeOn,
    showroomLight.reverseOn,
    showroomLight.driveOn,
    showroomLight.autoRotate,
    showroomLight.env,
    showroomLight.camera,
  ]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow as ShowroomWindow | null | undefined;
    if (!win?.mahzSetKitLamps) return;
    try {
      win.mahzClearEffectPattern?.();
      win.mahzSetKitLamps(lamp0On, lamp1On);
    } catch {
      // ignore
    }
  }, [lamp0On, lamp1On, ready]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow as ShowroomWindow | null | undefined;
    if (!win?.mahzSetCompactMode) return;
    try {
      win.mahzSetCompactMode(compactMode);
    } catch {
      // ignore
    }
  }, [compactMode, ready]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow as ShowroomWindow | null | undefined;
    if (!win?.mahzSetPaused) return;
    try {
      win.mahzSetPaused(paused);
    } catch {
      // ignore
    }
  }, [paused, ready]);

  useEffect(() => {
    if (showroomLight.flashNonce !== lastFlashNonceRef.current) {
      lastFlashNonceRef.current = showroomLight.flashNonce;
      const win = iframeRef.current?.contentWindow as ShowroomWindow | null | undefined;
      try {
        win?.mahzTriggerFlash?.();
      } catch {
        // ignore
      }
    }
  }, [showroomLight.flashNonce]);

  useEffect(() => {
    if (showroomLight.welcomeShowNonce !== lastShowNonceRef.current) {
      lastShowNonceRef.current = showroomLight.welcomeShowNonce;
      const win = iframeRef.current?.contentWindow as ShowroomWindow | null | undefined;
      try {
        win?.mahzTriggerShow?.();
      } catch {
        // ignore
      }
    }
  }, [showroomLight.welcomeShowNonce]);

  return (
    <div className={`relative overflow-hidden bg-[#070B12] ${className}`}>
      <iframe
        key={isBike ? "bike-showroom" : "car-showroom"}
        ref={iframeRef}
        src={iframeSrc}
        title={isBike ? "نمایشگاه سه‌بعدی موتور" : "نمایشگاه سه‌بعدی خودرو"}
        onLoad={() => {
          setReady(true);
          window.setTimeout(() => pushState(), 120);
        }}
        className="w-full h-full border-0 block"
        allow="webgl"
      />
      {(!ready || loadingModel) && !errorMsg && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#070B12]/70 backdrop-blur-[2px]">
          <Loader2 className="w-6 h-6 animate-spin text-[#38BDF8]" />
          <span className="text-xs font-medium text-[#C5D0E0]">
            در حال بارگذاری نمایشگاه سه‌بعدی…
          </span>
        </div>
      )}
      {errorMsg && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#070B12]/85 p-4 text-center">
          <span className="text-xs text-[#EF4444]">{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
