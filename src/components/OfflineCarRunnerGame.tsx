import React, { useEffect, useRef, useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";
import { loadRunnerHighScore, saveRunnerHighScore } from "../data/storage";

interface Obstacle {
  x: number;
  w: number;
  h: number;
  yOffset: number;
  kind: 0 | 1 | 2 | 3; // cone, barrier, pothole, drone
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const CAR_X = 0.14;
const CAR_W = 0.155;
const CAR_H = 0.185;
const JUMP_V = 2.55;
const GRAVITY = 8.4;
const BASE_SPEED = 0.56;
const MAX_SPEED = 1.08;

export const OfflineCarRunnerGame: React.FC<{ className?: string }> = ({ className = "" }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<"ready" | "playing" | "gameover">("ready");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => loadRunnerHighScore());

  const stateRef = useRef({
    status: "ready" as "ready" | "playing" | "gameover",
    carY: 0,
    carVy: 0,
    distance: 0,
    speed: BASE_SPEED,
    spawnTimer: 1.1,
    obstacles: [] as Obstacle[],
    sparks: [] as Spark[],
    stars: Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 37) % 100) / 100,
      y: ((i * 19) % 58) / 100,
      r: (i % 3) + 0.8,
    })),
    score: 0,
    highScore: loadRunnerHighScore(),
    wheelPhase: 0,
    bgScroll: 0,
  });

  const triggerAction = () => {
    const st = stateRef.current;
    if (st.status === "ready" || st.status === "gameover") {
      st.status = "playing";
      st.carY = 0;
      st.carVy = 0;
      st.distance = 0;
      st.speed = BASE_SPEED;
      st.spawnTimer = 0.9;
      st.obstacles = [];
      st.sparks = [];
      st.score = 0;
      setScore(0);
      setStatus("playing");
      return;
    }
    if (st.carY <= 0.015) {
      st.carVy = JUMP_V;
      for (let i = 0; i < 8; i++) {
        st.sparks.push({
          x: CAR_X + 0.03,
          y: 0.02,
          vx: -0.25 - Math.random() * 0.4,
          vy: 0.1 + Math.random() * 0.45,
          life: 0.45,
          color: i % 2 === 0 ? "#38BDF8" : "#FFB020",
        });
      }
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        triggerAction();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      const st = stateRef.current;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = canvas.clientWidth || 320;
      const ch = canvas.clientHeight || 190;
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Update simulation
      if (st.status === "playing") {
        st.distance += st.speed * dt;
        st.speed = Math.min(MAX_SPEED, BASE_SPEED + st.distance * 0.015);
        st.bgScroll = (st.bgScroll + st.speed * dt * 0.5) % 1;
        st.wheelPhase += dt * st.speed * 20;

        st.carVy -= GRAVITY * dt;
        st.carY += st.carVy * dt;
        if (st.carY < 0) {
          st.carY = 0;
          st.carVy = 0;
        }

        const newScore = Math.floor(st.distance * 18);
        if (newScore !== st.score) {
          st.score = newScore;
          setScore(newScore);
        }

        st.spawnTimer -= dt;
        if (st.spawnTimer <= 0) {
          const kind = Math.floor(Math.random() * 4) as 0 | 1 | 2 | 3;
          const obs: Obstacle =
            kind === 0
              ? { x: 1.08, w: 0.05, h: 0.14, yOffset: 0, kind }
              : kind === 1
              ? { x: 1.08, w: 0.065, h: 0.21, yOffset: 0, kind }
              : kind === 2
              ? { x: 1.08, w: 0.095, h: 0.055, yOffset: 0, kind }
              : { x: 1.08, w: 0.075, h: 0.09, yOffset: 0.16, kind };
          st.obstacles.push(obs);
          const minGap = Math.max(0.75, 1.45 - (st.speed - BASE_SPEED) * 0.9);
          st.spawnTimer = minGap + Math.random() * 0.7;
        }

        for (const obs of st.obstacles) obs.x -= st.speed * dt;
        st.obstacles = st.obstacles.filter((o) => o.x + o.w > -0.1);

        // Collision check (generous hitbox)
        const px0 = CAR_X + 0.025;
        const px1 = CAR_X + CAR_W - 0.025;
        const py0 = st.carY;
        const py1 = st.carY + CAR_H * 0.75;
        for (const o of st.obstacles) {
          const ox0 = o.x + 0.008;
          const ox1 = o.x + o.w - 0.008;
          const oy0 = o.yOffset;
          const oy1 = o.yOffset + o.h * 0.85;
          if (px1 > ox0 && px0 < ox1 && py1 > oy0 && py0 < oy1) {
            st.status = "gameover";
            setStatus("gameover");
            if (st.score > st.highScore) {
              st.highScore = st.score;
              setHighScore(st.score);
              saveRunnerHighScore(st.score);
            }
            for (let i = 0; i < 16; i++) {
              const ang = (Math.PI * 2 * i) / 16;
              st.sparks.push({
                x: CAR_X + CAR_W * 0.7,
                y: st.carY + CAR_H * 0.4,
                vx: Math.cos(ang) * (0.2 + Math.random() * 0.55),
                vy: Math.sin(ang) * (0.2 + Math.random() * 0.55),
                life: 0.75,
                color: i % 2 === 0 ? "#EF4444" : "#FFB020",
              });
            }
            break;
          }
        }
      } else if (st.status === "ready") {
        st.bgScroll = (st.bgScroll + dt * 0.14) % 1;
        st.wheelPhase += dt * 7;
      }

      for (const sp of st.sparks) {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy -= 1.2 * dt;
        sp.life -= dt;
      }
      st.sparks = st.sparks.filter((sp) => sp.life > 0);

      // Draw sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, ch);
      skyGrad.addColorStop(0, "#050912");
      skyGrad.addColorStop(0.62, "#0E172A");
      skyGrad.addColorStop(1, "#162038");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, cw, ch);

      const groundY = ch * 0.78;

      // Stars
      for (const star of st.stars) {
        ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
        ctx.beginPath();
        ctx.arc(star.x * cw, star.y * ch, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Horizon glow
      const glow = ctx.createRadialGradient(cw * 0.55, groundY, 10, cw * 0.55, groundY, cw * 0.5);
      glow.addColorStop(0, "rgba(56, 189, 248, 0.18)");
      glow.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, cw, ch);

      // City skyline parallax
      ctx.fillStyle = "#0A1120";
      const bCount = 12;
      const bw = cw / (bCount - 2);
      for (let i = 0; i < bCount; i++) {
        const bx = ((i * bw - st.bgScroll * cw * 0.45) % (cw + bw * 2) + (cw + bw * 2)) % (cw + bw * 2) - bw;
        const bh = 24 + ((i * 29) % 44);
        ctx.fillRect(bx, groundY - bh, bw - 3, bh);
      }

      // Road
      ctx.fillStyle = "#0B101B";
      ctx.fillRect(0, groundY, cw, ch - groundY);
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(cw, groundY);
      ctx.stroke();

      // Road dashes
      ctx.fillStyle = "rgba(255, 176, 32, 0.55)";
      for (let i = 0; i < 8; i++) {
        const dx = ((i * (cw / 6) - st.bgScroll * cw * 1.4) % (cw + 80) + (cw + 80)) % (cw + 80) - 40;
        ctx.fillRect(dx, groundY + (ch - groundY) * 0.45, 34, 3);
      }

      // Obstacles
      for (const o of st.obstacles) {
        const ox = o.x * cw;
        const ow = o.w * cw;
        const oh = o.h * ch;
        const oy = groundY - o.yOffset * ch - oh;
        if (o.kind === 0) {
          ctx.fillStyle = "#FFB020";
          ctx.beginPath();
          ctx.moveTo(ox + ow * 0.5, oy);
          ctx.lineTo(ox + ow, oy + oh);
          ctx.lineTo(ox, oy + oh);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(ox + ow * 0.25, oy + oh * 0.5, ow * 0.5, oh * 0.14);
        } else if (o.kind === 1) {
          ctx.fillStyle = "#EF4444";
          ctx.fillRect(ox, oy, ow, oh);
          ctx.fillStyle = "#FCA5A5";
          ctx.fillRect(ox + 3, oy + 4, ow - 6, 4);
        } else if (o.kind === 2) {
          ctx.fillStyle = "#030712";
          ctx.strokeStyle = "#38BDF8";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(ox + ow * 0.5, groundY + 4, ow * 0.5, oh * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = "#A855F7";
          ctx.fillRect(ox, oy, ow, oh);
          ctx.fillStyle = "#E879F9";
          ctx.fillRect(ox + ow * 0.2, oy + oh * 0.3, ow * 0.6, oh * 0.35);
        }
      }

      // Player car
      const cx = CAR_X * cw;
      const cwPx = CAR_W * cw;
      const chPx = CAR_H * ch;
      const cy = groundY - st.carY * ch - chPx;

      // Headlight beam
      const beam = ctx.createLinearGradient(cx + cwPx, cy + chPx * 0.55, cx + cwPx + 95, cy + chPx * 0.65);
      beam.addColorStop(0, "rgba(103, 232, 249, 0.38)");
      beam.addColorStop(1, "rgba(103, 232, 249, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(cx + cwPx * 0.96, cy + chPx * 0.48);
      ctx.lineTo(cx + cwPx + 95, cy + chPx * 0.2);
      ctx.lineTo(cx + cwPx + 95, cy + chPx * 0.95);
      ctx.lineTo(cx + cwPx * 0.96, cy + chPx * 0.72);
      ctx.closePath();
      ctx.fill();

      // Car body
      ctx.fillStyle = "#1E293B";
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(cx, cy + chPx * 0.36, cwPx, chPx * 0.46, 7);
      ctx.fill();
      ctx.stroke();

      // Cabin
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.moveTo(cx + cwPx * 0.14, cy + chPx * 0.38);
      ctx.lineTo(cx + cwPx * 0.34, cy + chPx * 0.06);
      ctx.lineTo(cx + cwPx * 0.7, cy + chPx * 0.06);
      ctx.lineTo(cx + cwPx * 0.86, cy + chPx * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tail light & Headlight
      ctx.fillStyle = "#FFB020";
      ctx.fillRect(cx + 1, cy + chPx * 0.46, 5, 7);
      ctx.fillStyle = "#67E8F9";
      ctx.fillRect(cx + cwPx - 6, cy + chPx * 0.46, 5, 7);

      // Wheels
      const drawWheel = (wx: number) => {
        ctx.fillStyle = "#020617";
        ctx.strokeStyle = "#94A3B8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(wx, cy + chPx * 0.84, chPx * 0.17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.arc(wx + Math.cos(st.wheelPhase) * 2.5, cy + chPx * 0.84 + Math.sin(st.wheelPhase) * 2.5, 2, 0, Math.PI * 2);
        ctx.fill();
      };
      drawWheel(cx + cwPx * 0.22);
      drawWheel(cx + cwPx * 0.78);

      // Sparks
      for (const sp of st.sparks) {
        ctx.globalAlpha = Math.max(0, sp.life / 0.75);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x * cw, groundY - sp.y * ch, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border border-[#26334A] select-none cursor-pointer ${className}`}
      onClick={triggerAction}
    >
      <canvas ref={canvasRef} className="w-full h-[185px] block" />

      {/* Score HUD */}
      <div className="pointer-events-none absolute top-2.5 left-3 right-3 flex items-center justify-between">
        <div className="font-latin text-xs font-bold px-2.5 py-1 rounded-full bg-[#06090F]/75 border border-[#26334A] text-[#38BDF8]">
          {score}
        </div>
        {highScore > 0 && (
          <div className="font-latin text-xs font-bold px-2.5 py-1 rounded-full bg-[#06090F]/75 border border-[#26334A] text-[#FFB020] flex items-center gap-1">
            <Trophy className="w-3 h-3" />
            {highScore}
          </div>
        )}
      </div>

      {status === "ready" && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#06090F]/35">
          <span className="px-4 py-1.5 rounded-full bg-[#38BDF8]/20 border border-[#38BDF8]/60 text-white text-xs font-bold backdrop-blur-sm">
            برای شروع و پرش لمس کنید (یا Space)
          </span>
        </div>
      )}

      {status === "gameover" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#06090F]/65 backdrop-blur-[2px]">
          <span className="text-sm font-bold text-[#EF4444]">برخورد! امتیاز: {score}</span>
          <span className="px-3.5 py-1.5 rounded-full bg-[#FFB020] text-[#1F1200] text-xs font-bold flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            بازی دوباره
          </span>
        </div>
      )}
    </div>
  );
};
