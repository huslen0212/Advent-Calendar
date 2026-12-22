"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";

export type Prize = { emoji: string; title: string; note?: string };

const DEFAULT_PRIZES: Prize[] = [
  {
    emoji: "🚫",
    title: "Хоосон хэхэ",
    note: "Хаана, юу идэхээ чи шийд!",
  },
  {
    emoji: "🍬",
    title: "Амттан авхуулах",
    note: "Би дэлгүүр гарна",
  },
  {
    emoji: "🍕",
    title: "Хүссэн хоолоо хийлгэх",
    note: "Ямар ч хоол байж болно",
  },
];

const KEY = "scratch3";
const COLORS = ["#9d1b27", "#2f6b40", "#ebc9a3", "#facc15", "#ffffff"];

type Saved = { pick: number; order: number[]; done: boolean };

function load(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

function save(s: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* хадгалж чадаагүй бол зүгээр */
  }
}

function shuffle3() {
  const a = [0, 1, 2];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- Хусдаг хэсэг ---------- */

function ScratchArea({
  prize,
  revealed,
  onReveal,
}: {
  prize: Prize;
  revealed: boolean;
  onReveal: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const down = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);
  const fired = useRef(false);

  // Алтан фойл зурна
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#f7e7a8");
    g.addColorStop(0.5, "#e2b84a");
    g.addColorStop(1, "#b8860b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255,255,255,0.3)";
    ctx.font = "16px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let y = 14, r = 0; y < h; y += 28, r++) {
      for (let x = r % 2 ? 28 : 14; x < w; x += 28) {
        ctx.fillText("✦", x, y);
      }
    }

    ctx.fillStyle = "rgba(125,21,32,0.9)";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("Энд хус ✦", w / 2, h / 2);
  }, []);

  function pos(e: PointerEvent<HTMLCanvasElement>) {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (c.offsetWidth / r.width),
      y: (e.clientY - r.top) * (c.offsetHeight / r.height),
    };
  }

  function cleared() {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return 0;
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * 16) {
      total++;
      if (data[i] < 40) clear++;
    }
    return total ? clear / total : 0;
  }

  function check() {
    if (fired.current) return;
    if (cleared() >= 0.5) {
      fired.current = true;
      onReveal();
    }
  }

  function scratch(e: PointerEvent<HTMLCanvasElement>) {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const p = pos(e);
    const from = last.current ?? p;

    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(p.x + 0.01, p.y);
    ctx.stroke();

    last.current = p;
    moves.current += 1;
    if (moves.current % 10 === 0) check();
  }

  function onDown(e: PointerEvent<HTMLCanvasElement>) {
    down.current = true;
    last.current = null;
    e.currentTarget.setPointerCapture(e.pointerId);
    scratch(e);
  }

  function onMove(e: PointerEvent<HTMLCanvasElement>) {
    if (!down.current) return;
    scratch(e);
  }

  function onUp() {
    down.current = false;
    last.current = null;
    check();
  }

  return (
    <div className="relative aspect-[4/3] w-full select-none overflow-hidden rounded-2xl shadow-inner">
      {/* Бэлэг */}
      <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,#fffaf0,#f6e2c4)] p-4 text-center">
        <div>
          <motion.div
            animate={
              revealed ? { scale: [0.4, 1.25, 1], rotate: [0, -12, 0] } : {}
            }
            transition={{ duration: 0.7 }}
            className="text-6xl"
          >
            {prize.emoji}
          </motion.div>
          <p className="mt-2 text-lg font-extrabold leading-tight text-[#7d1520]">
            {prize.title}
          </p>
          {prize.note && (
            <p className="mt-1 text-sm font-semibold text-[#3a1a1d]/70">
              {prize.note}
            </p>
          )}
        </div>
      </div>

      {/* Хусах фойл */}
      <AnimatePresence>
        {!revealed && (
          <motion.canvas
            key="foil"
            ref={canvasRef}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5 }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="absolute inset-0 h-full w-full cursor-pointer touch-none rounded-2xl"
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Үндсэн компонент ---------- */

type Props = {
  prizes?: Prize[];
  message?: string;
};

export default function ScratchCards({
  prizes = DEFAULT_PRIZES,
  message,
}: Props) {
  const list = [...prizes, ...DEFAULT_PRIZES].slice(0, 3);

  const [saved] = useState<Saved | null>(load);
  const [order] = useState<number[]>(() => saved?.order ?? shuffle3());
  const [pick, setPick] = useState<number | null>(saved?.pick ?? null);
  const [done, setDone] = useState<boolean>(saved?.done ?? false);

  function choose(i: number) {
    setPick(i);
    save({ pick: i, order, done: false });
  }

  function reveal() {
    if (pick === null) return;
    setDone(true);
    save({ pick, order, done: true });
    confetti({
      particleCount: 180,
      spread: 110,
      origin: { y: 0.6 },
      colors: COLORS,
    });
  }

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {pick === null ? (
          <motion.div
            key="choose"
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25 }}
          >
            <p className="mb-3 text-sm font-semibold text-[#3a1a1d]/70">
              Нэг картыг сонго 🎀 Зөвхөн нэгийг нь л хусна!
            </p>

            <div className="grid grid-cols-3 gap-2.5">
              {[0, 1, 2].map((i) => (
                <motion.button
                  key={i}
                  type="button"
                  onClick={() => choose(i)}
                  initial={{ opacity: 0, y: 24, rotate: (i - 1) * 6 }}
                  animate={{ opacity: 1, y: 0, rotate: (i - 1) * 2 }}
                  transition={{
                    delay: i * 0.1,
                    type: "spring",
                    stiffness: 160,
                    damping: 14,
                  }}
                  whileHover={{ y: -8, rotate: 0, scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  aria-label={`Карт ${i + 1}`}
                  className="relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl text-amber-50 shadow-lg ring-2 ring-amber-200/70"
                  style={{
                    background:
                      "linear-gradient(135deg,#f7e7a8 0%,#e2b84a 50%,#b8860b 100%)",
                  }}
                >
                  <span className="absolute inset-0 grid place-items-center text-4xl font-extrabold text-[#7d1520]/80">
                    ?
                  </span>
                  <span className="absolute left-1.5 top-1 text-xs text-white/60">
                    ✦
                  </span>
                  <span className="absolute bottom-1 right-1.5 text-xs text-white/60">
                    ✦
                  </span>
                  <motion.span
                    aria-hidden
                    className="absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/40"
                    animate={{ left: ["-60%", "160%"] }}
                    transition={{
                      repeat: Infinity,
                      duration: 2.4,
                      delay: i * 0.5,
                      repeatDelay: 1.6,
                    }}
                  />
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="scratch"
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
          >
            <p className="mb-3 text-sm font-semibold text-[#3a1a1d]/70">
              {done ? "Миний хайрын бэлэг 🎁" : "Хуруугаараа хус ✨"}
            </p>

            <ScratchArea
              prize={list[order[pick]]}
              revealed={done}
              onReveal={reveal}
            />

            {!done ? (
              <p className="mt-3 text-xs font-semibold text-[#3a1a1d]/55">
                Бусад 2 карт нууц хэвээр үлдэнэ 🔒
              </p>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-4"
              >
                <p className="text-lg font-extrabold text-[#7d1520]">
                  🎉 Баяр хүргэе!
                </p>
                {message && (
                  <p className="mt-2 leading-relaxed text-[#3a1a1d]/85">
                    {message}
                  </p>
                )}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
