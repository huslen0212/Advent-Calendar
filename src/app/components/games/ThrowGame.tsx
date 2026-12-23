"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";

const W = 320;
const H = 380;
const GROUND = 345;
const ORIGIN = { x: 58, y: 268 };
const BALL_R = 11;
const MAX_PULL = 80;
const GRAB_R = 90; // бөмбөгийг барих талбай (утсанд хурууны хэмжээнд таарна)
const POWER = 10; // татсан зай бүрт өгөх хурд
const GRAVITY = 640;
const TOTAL_BALLS = 10;

type Target = {
  emoji: string;
  x: number;
  y: number;
  r: number;
  min: number;
  max: number;
  speed: number;
  dir: 1 | -1;
  alive: boolean; // онуулсны дараа false болж, дахин гарч ирэхгүй
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
};

type Game = {
  targets: Target[];
  ball: { x: number; y: number; vx: number; vy: number; flying: boolean };
  dragging: boolean;
  pull: { x: number; y: number };
  particles: Particle[];
  ballsLeft: number;
  hits: number;
  over: boolean;
};

function initGame(): Game {
  return {
    targets: [
      {
        emoji: "🎁",
        x: 190,
        y: 105,
        r: 24,
        min: 130,
        max: 290,
        speed: 38,
        dir: 1,
        alive: true,
      },
      {
        emoji: "⛄",
        x: 250,
        y: 190,
        r: 26,
        min: 140,
        max: 290,
        speed: 30,
        dir: -1,
        alive: true,
      },
      {
        emoji: "⭐",
        x: 170,
        y: 265,
        r: 22,
        min: 120,
        max: 290,
        speed: 46,
        dir: 1,
        alive: true,
      },
    ],
    ball: { x: ORIGIN.x, y: ORIGIN.y, vx: 0, vy: 0, flying: false },
    dragging: false,
    pull: { x: ORIGIN.x, y: ORIGIN.y },
    particles: [],
    ballsLeft: TOTAL_BALLS,
    hits: 0,
    over: false,
  };
}

// Нийт байны тоо = хожихын тулд онох ёстой тоо
const GOAL = initGame().targets.length;

function rnd(i: number, n: number) {
  const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

const STARS = Array.from({ length: 24 }, (_, i) => ({
  x: rnd(i, 1) * W,
  y: rnd(i, 2) * (GROUND - 90),
  r: 0.8 + rnd(i, 3) * 1.4,
  p: rnd(i, 4) * 6,
}));

const BURST_COLORS = ["#facc15", "#ffffff", "#ef4444", "#22c55e", "#93c5fd"];

function clampPull(p: { x: number; y: number }) {
  let dx = p.x - ORIGIN.x;
  let dy = p.y - ORIGIN.y;
  const len = Math.hypot(dx, dy);
  if (len > MAX_PULL) {
    dx = (dx / len) * MAX_PULL;
    dy = (dy / len) * MAX_PULL;
  }
  const y = Math.min(ORIGIN.y + dy, GROUND - BALL_R);
  return { x: ORIGIN.x + dx, y };
}

type Props = { message?: string };

export default function ThrowGame({ message }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const g = useRef<Game>(initGame());

  const [ballsLeft, setBallsLeft] = useState(TOTAL_BALLS);
  const [hits, setHits] = useState(0);
  const [status, setStatus] = useState<"play" | "won" | "lost">("play");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    function burst(x: number, y: number, count = 18) {
      const s = g.current;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 60 + Math.random() * 160;
        s.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 60,
          life: 0.7 + Math.random() * 0.5,
          color: BURST_COLORS[i % BURST_COLORS.length],
        });
      }
    }

    function endFlight() {
      const s = g.current;
      s.ball = { x: ORIGIN.x, y: ORIGIN.y, vx: 0, vy: 0, flying: false };
      if (s.ballsLeft === 0 && !s.over) {
        s.over = true;
        setStatus("lost");
      }
    }

    function step(dt: number) {
      const s = g.current;

      for (const t of s.targets) {
        if (!t.alive) continue;
        t.x += t.dir * t.speed * dt;
        if (t.x > t.max) {
          t.x = t.max;
          t.dir = -1;
        }
        if (t.x < t.min) {
          t.x = t.min;
          t.dir = 1;
        }
      }

      if (s.ball.flying) {
        const b = s.ball;
        b.vy += GRAVITY * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        for (const t of s.targets) {
          if (!t.alive) continue;
          if (Math.hypot(b.x - t.x, b.y - t.y) < t.r + BALL_R + 3) {
            t.alive = false; // дахин гарч ирэхгүй
            burst(t.x, t.y, 26);
            s.hits += 1;
            setHits(s.hits);
            if (s.hits >= GOAL && !s.over) {
              s.over = true;
              setStatus("won");
              confetti({
                particleCount: 200,
                spread: 110,
                origin: { y: 0.6 },
                colors: ["#9d1b27", "#2f6b40", "#ebc9a3", "#facc15", "#ffffff"],
              });
            }
            endFlight();
            break;
          }
        }

        if (
          s.ball.flying &&
          (b.y > GROUND - BALL_R || b.x > W + 40 || b.x < -40 || b.y > H)
        ) {
          if (b.y > GROUND - BALL_R) burst(b.x, GROUND - 4, 10);
          endFlight();
        }
      }

      for (const p of s.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 420 * dt;
        p.life -= dt;
      }
      s.particles = s.particles.filter((p) => p.life > 0);
    }

    function draw(now: number) {
      const s = g.current;
      const c = ctx as CanvasRenderingContext2D;

      // Тэнгэр
      const sky = c.createLinearGradient(0, 0, 0, GROUND);
      sky.addColorStop(0, "#101a3d");
      sky.addColorStop(1, "#3b5ba5");
      c.fillStyle = sky;
      c.fillRect(0, 0, W, H);

      // Одод
      c.fillStyle = "#fff";
      for (const st of STARS) {
        c.globalAlpha = 0.5 + 0.5 * Math.sin(now / 600 + st.p);
        c.beginPath();
        c.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;

      // Цастай газар
      c.fillStyle = "#f4f8ff";
      c.beginPath();
      c.moveTo(0, GROUND + 6);
      c.quadraticCurveTo(W * 0.3, GROUND - 10, W * 0.6, GROUND + 4);
      c.quadraticCurveTo(W * 0.85, GROUND + 12, W, GROUND - 2);
      c.lineTo(W, H);
      c.lineTo(0, H);
      c.closePath();
      c.fill();

      // Бай (онуулсан нь харагдахгүй)
      c.textAlign = "center";
      c.textBaseline = "middle";
      for (const t of s.targets) {
        if (!t.alive) continue;
        c.font = `${t.r * 2}px serif`;
        c.fillText(t.emoji, t.x, t.y + Math.sin(now / 400 + t.x) * 3);
      }

      // Бөмбөгийн байрлал
      const bx = s.dragging ? s.pull.x : s.ball.x;
      const by = s.dragging ? s.pull.y : s.ball.y;

      // Сумны тулгуур
      c.lineCap = "round";
      c.strokeStyle = "#7a4a22";
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(ORIGIN.x, GROUND);
      c.lineTo(ORIGIN.x, ORIGIN.y + 34);
      c.stroke();
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(ORIGIN.x, ORIGIN.y + 34);
      c.lineTo(ORIGIN.x - 18, ORIGIN.y + 4);
      c.moveTo(ORIGIN.x, ORIGIN.y + 34);
      c.lineTo(ORIGIN.x + 18, ORIGIN.y + 4);
      c.stroke();

      // Резин
      if (!s.ball.flying) {
        c.strokeStyle = "#9d1b27";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(ORIGIN.x - 18, ORIGIN.y + 4);
        c.lineTo(bx, by);
        c.lineTo(ORIGIN.x + 18, ORIGIN.y + 4);
        c.stroke();
      }

      // Нислэгийн чиглэл
      if (s.dragging) {
        const vx = (ORIGIN.x - bx) * POWER;
        const vy = (ORIGIN.y - by) * POWER;
        for (let i = 1; i <= 18; i++) {
          const tt = i * 0.06;
          const px = bx + vx * tt;
          const py = by + vy * tt + 0.5 * GRAVITY * tt * tt;
          if (py > GROUND || px > W + 20) break;
          c.globalAlpha = 1 - i / 20;
          c.fillStyle = "#fff";
          c.beginPath();
          c.arc(px, py, 2.6, 0, Math.PI * 2);
          c.fill();
        }
        c.globalAlpha = 1;
      }

      // Бөмбөг
      if (s.ballsLeft > 0 || s.ball.flying) {
        const grad = c.createRadialGradient(bx - 3, by - 3, 2, bx, by, BALL_R);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(1, "#bcd4f5");
        c.fillStyle = grad;
        c.beginPath();
        c.arc(bx, by, BALL_R, 0, Math.PI * 2);
        c.fill();
      }

      // Оч
      for (const p of s.particles) {
        c.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
        c.fillStyle = p.color;
        c.beginPath();
        c.arc(p.x, p.y, 3, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    }

    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.033);
      prev = now;
      step(dt);
      draw(now);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  function toLocal(e: PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (W / r.width),
      y: (e.clientY - r.top) * (H / r.height),
    };
  }

  function onDown(e: PointerEvent<HTMLCanvasElement>) {
    const s = g.current;
    if (s.over || s.ball.flying || s.ballsLeft <= 0) return;
    const p = toLocal(e);
    if (Math.hypot(p.x - ORIGIN.x, p.y - ORIGIN.y) > GRAB_R) return;
    s.dragging = true;
    s.pull = clampPull(p);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onMove(e: PointerEvent<HTMLCanvasElement>) {
    const s = g.current;
    if (!s.dragging) return;
    s.pull = clampPull(toLocal(e));
  }

  function onUp() {
    const s = g.current;
    if (!s.dragging) return;
    s.dragging = false;
    const dx = ORIGIN.x - s.pull.x;
    const dy = ORIGIN.y - s.pull.y;
    if (Math.hypot(dx, dy) < 12) return; // хэтэрхий богино татсан

    s.ball = {
      x: s.pull.x,
      y: s.pull.y,
      vx: dx * POWER,
      vy: dy * POWER,
      flying: true,
    };
    s.ballsLeft -= 1;
    setBallsLeft(s.ballsLeft);
  }

  function onCancel() {
    g.current.dragging = false;
  }

  function reset() {
    g.current = initGame();
    setBallsLeft(TOTAL_BALLS);
    setHits(0);
    setStatus("play");
  }

  return (
    <div className="w-full">
      {/* Тоо */}
      <div className="mb-3 flex items-center justify-between text-sm font-bold text-[#7d1520]">
        <span>
          🎯 Онолт: {hits}/{GOAL}
        </span>
        <span className="flex items-center gap-1">
          {Array.from({ length: TOTAL_BALLS }, (_, i) => (
            <span
              key={i}
              className={`h-2.5 w-2.5 rounded-full border ${
                i < ballsLeft
                  ? "border-[#7d1520]/50 bg-white"
                  : "border-[#7d1520]/20 bg-[#7d1520]/15"
              }`}
            />
          ))}
        </span>
      </div>

      {status === "play" && (
        <p className="mb-3 text-sm font-semibold text-[#3a1a1d]/70">
          Бөмбөгийг ард нь татаад тавь. Бүх {GOAL} байг оно! ❄️
        </p>
      )}

      <canvas
        ref={canvasRef}
        aria-label="Бөмбөг шидэх тоглоом"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        className="block w-full cursor-grab touch-none rounded-2xl shadow-inner active:cursor-grabbing"
        style={{ aspectRatio: `${W} / ${H}` }}
      />

      <AnimatePresence>
        {status !== "play" && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 16 }}
            className="mt-4 rounded-2xl bg-[#9d1b27]/10 p-4"
          >
            {status === "won" ? (
              <>
                <p className="text-lg font-extrabold text-[#7d1520]">
                  🎉 Бүх {GOAL} байг онолоо!
                </p>
                {message && (
                  <p className="mt-2 leading-relaxed text-[#3a1a1d]/85">
                    {message}
                  </p>
                )}
              </>
            ) : (
              <p className="text-base font-extrabold text-[#7d1520]">
                Бөмбөг дууслаа 😅 {hits}/{GOAL} бай оносон, дахин оролдоё!
              </p>
            )}

            <motion.button
              type="button"
              onClick={reset}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              className="mt-3 rounded-full bg-[#9d1b27] px-5 py-2 text-sm font-bold text-[#fbf0e6] shadow"
            >
              🔁 Дахин тоглох
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
