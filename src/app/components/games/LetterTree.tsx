"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { motion } from "motion/react";

const W = 320;
const H = 400;
const CX = W / 2;
const CY = 196;
const R = 100; // модны хамгийн их радиус
const TH = 250; // модны өндөр
const D = 430; // камерын зай
const TILT = 0.3; // дээрээс нь харах өнцөг
const BUCKETS = 6; // гүний шатлал (гэрэлтэлт)
const PALS = 6;
const AUTO_SPEED = 0.45; // рад/сек
const FRAME_MS = 1000 / 50; // дээд тал нь ~50 фрэйм/сек

// Цэгийн тоо (удаан ажиллавал багасга)
const TREE_N = 1900;
const GARLAND_N = 320;
const GROUND_N = 460;
const LIGHTS_N = 60;

const DEFAULT_TEXT = "ШИНЭ ЖИЛИЙН МЭНД ХҮРГЭЕ ❤ 2027";

type Pt = {
  x: number;
  y: number;
  z: number;
  ci: number; // үсгийн дугаар
  pal: number; // 0 мод, 1 гирлянд, 2 газар, 3-5 гэрлүүд
  size: number;
};
type LightPt = Pt & { j: number };

function rnd(i: number, n: number) {
  const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function radiusAt(h: number) {
  const tier = (h * 6) % 1;
  return R * Math.pow(h, 0.78) * (0.88 + 0.12 * tier);
}

function build(text: string) {
  const chars = [...text].filter((c) => c.trim() !== "");
  const safe = chars.length ? chars : ["*"];
  const uniq = Array.from(new Set(safe));
  const ciOf = (k: number) => uniq.indexOf(safe[k % safe.length]);

  const pts: Pt[] = [];
  let k = 0;

  // Мод
  for (let i = 0; i < TREE_N; i++) {
    const h = Math.max(0.03, Math.pow(rnd(i, 1), 1 / 1.78));
    const th = rnd(i, 2) * Math.PI * 2;
    const inner = 0.5 + 0.5 * Math.sqrt(rnd(i, 3));
    const r = radiusAt(h) * inner;
    pts.push({
      x: Math.cos(th) * r,
      y: (h - 0.5) * TH,
      z: Math.sin(th) * r,
      ci: ciOf(k++),
      pal: 0,
      size: 1.08,
    });
  }

  // Гирлянд (спираль)
  for (let j = 0; j < GARLAND_N; j++) {
    const t = j / GARLAND_N;
    const h = 0.2 + 0.7 * t;
    const th = t * Math.PI * 2 * 4.5;
    const r = radiusAt(h) * 1.03 + (rnd(j, 5) - 0.5) * 5;
    pts.push({
      x: Math.cos(th) * r,
      y: (h - 0.5) * TH + (rnd(j, 6) - 0.5) * 5,
      z: Math.sin(th) * r,
      ci: ciOf(k++),
      pal: 1,
      size: 1.2,
    });
  }

  // Ёроолын цастай тойрог
  for (let i = 0; i < GROUND_N; i++) {
    const th = rnd(i, 7) * Math.PI * 2;
    const rr = R * (0.5 + 0.8 * Math.sqrt(rnd(i, 8)));
    pts.push({
      x: Math.cos(th) * rr,
      y: TH / 2 + 8 + (rnd(i, 9) - 0.5) * 6,
      z: Math.sin(th) * rr,
      ci: ciOf(k++),
      pal: 2,
      size: 1,
    });
  }

  // Анивчдаг гэрлүүд
  const lights: LightPt[] = [];
  for (let j = 0; j < LIGHTS_N; j++) {
    const h = 0.14 + 0.8 * rnd(j, 10);
    const th = rnd(j, 11) * Math.PI * 2;
    const r = radiusAt(h) * 1.05;
    lights.push({
      x: Math.cos(th) * r,
      y: (h - 0.5) * TH,
      z: Math.sin(th) * r,
      ci: ciOf(k++),
      pal: 3 + (j % 3),
      size: 1.3,
      j,
    });
  }

  return { uniq, pts, lights };
}

function color(pal: number, b: number) {
  const t = b / (BUCKETS - 1);
  switch (pal) {
    case 0:
      return `hsl(138, ${38 + 14 * t}%, ${11 + 52 * t}%)`;
    case 1:
      return `hsl(40, 62%, ${30 + 46 * t}%)`;
    case 2:
      return `hsl(210, 8%, ${14 + 44 * t}%)`;
    case 3:
      return `hsl(0, 88%, ${52 + 14 * t}%)`;
    case 4:
      return `hsl(48, 96%, ${58 + 14 * t}%)`;
    default:
      return `hsl(205, 92%, ${58 + 14 * t}%)`;
  }
}

const STARS = Array.from({ length: 60 }, (_, i) => ({
  x: rnd(i, 21) * W,
  y: rnd(i, 22) * H,
  r: 0.5 + rnd(i, 23) * 1.1,
  p: rnd(i, 24) * 6,
}));

type Props = {
  text?: string;
  message?: string;
};

export default function LetterTree({ text = DEFAULT_TEXT, message }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lightsRef = useRef(true);
  const st = useRef({ angle: 0.6, vel: 0, dragging: false, lastX: 0 });
  const [lightsOn, setLightsOn] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { uniq, pts, lights } = build(text);
    const U = uniq.length;
    const FS = 11;
    const SP = Math.ceil(FS * 1.7 * dpr); // нэг үсгийн нүдний хэмжээ (px)
    const unit = SP / dpr;

    // ---- Бүх үсгийг НЭГ зурган хуудас (atlas) дээр урьдчилан зурна ----
    const atlas = document.createElement("canvas");
    atlas.width = U * SP;
    atlas.height = PALS * BUCKETS * SP;
    const ax = atlas.getContext("2d");
    if (ax) {
      ax.font = `bold ${FS * dpr}px ui-monospace, Menlo, Consolas, monospace`;
      ax.textAlign = "center";
      ax.textBaseline = "middle";
      for (let pal = 0; pal < PALS; pal++) {
        for (let b = 0; b < BUCKETS; b++) {
          ax.fillStyle = color(pal, b);
          const row = pal * BUCKETS + b;
          for (let ci = 0; ci < U; ci++) {
            ax.fillText(uniq[ci], ci * SP + SP / 2, row * SP + SP / 2);
          }
        }
      }
    }

    // Гэрлийн туяа (3 өнгө)
    const GLOW_RGB = ["255,80,80", "255,210,80", "90,190,255"];
    const glows = GLOW_RGB.map((rgb) => {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      const x = c.getContext("2d");
      if (x) {
        const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, `rgba(${rgb},0.9)`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        x.fillStyle = g;
        x.fillRect(0, 0, 64, 64);
      }
      return c;
    });

    // Оройн од (сүүдэртэй нь нэг удаа бэлдэнэ)
    const starSprite = document.createElement("canvas");
    starSprite.width = 96;
    starSprite.height = 96;
    const sx = starSprite.getContext("2d");
    if (sx) {
      sx.shadowColor = "#ffd43b";
      sx.shadowBlur = 18;
      sx.fillStyle = "#ffe066";
      sx.font = "bold 44px sans-serif";
      sx.textAlign = "center";
      sx.textBaseline = "middle";
      sx.fillText("★", 48, 48);
    }

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#02040a");
    bg.addColorStop(1, "#071322");

    const buckets: number[][] = Array.from({ length: BUCKETS }, () => []);
    const px = new Float32Array(pts.length);
    const py = new Float32Array(pts.length);
    const ps = new Float32Array(pts.length);
    const cT = Math.cos(TILT);
    const sT = Math.sin(TILT);
    const totalLetters = pts.length;

    let raf = 0;
    let prev = performance.now();

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);

      const el = now - prev;
      if (el < FRAME_MS - 2) return; // фрэймийг хязгаарлана
      if (document.hidden) {
        prev = now;
        return;
      }
      const dt = Math.min(el / 1000, 0.05);
      prev = now;
      const s = st.current;

      if (!s.dragging) {
        s.vel *= Math.pow(0.05, dt);
        s.angle += (AUTO_SPEED + s.vel) * dt;
      }

      const ca = Math.cos(s.angle);
      const sa = Math.sin(s.angle);

      // Дэвсгэр
      ctx.globalAlpha = 1;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      for (const star of STARS) {
        ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(now / 900 + star.p));
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Бүх үсгийг 3D-ээс 2D руу буулгана
      for (const b of buckets) b.length = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const x1 = p.x * ca + p.z * sa;
        const z1 = -p.x * sa + p.z * ca;
        const y2 = p.y * cT + z1 * sT;
        const z2 = -p.y * sT + z1 * cT;
        const sc = D / (D - z2);
        px[i] = CX + x1 * sc;
        py[i] = CY + y2 * sc;
        ps[i] = sc;
        const d = (z2 + R * 1.25) / (R * 2.5);
        const b = d <= 0 ? 0 : d >= 1 ? BUCKETS - 1 : Math.floor(d * BUCKETS);
        buckets[b].push(i);
      }

      // Хол байгаа нь эхэлж, ойр байгаа нь сүүлд зурагдана
      for (let b = 0; b < BUCKETS; b++) {
        const list = buckets[b];
        for (let n = 0; n < list.length; n++) {
          const i = list[n];
          const p = pts[i];
          const w = unit * ps[i] * p.size;
          ctx.drawImage(
            atlas,
            p.ci * SP,
            (p.pal * BUCKETS + b) * SP,
            SP,
            SP,
            px[i] - w / 2,
            py[i] - w / 2,
            w,
            w,
          );
        }
      }

      // Анивчдаг гэрлүүд
      const on = lightsRef.current;
      if (on) {
        for (const l of lights) {
          const x1 = l.x * ca + l.z * sa;
          const z1 = -l.x * sa + l.z * ca;
          const y2 = l.y * cT + z1 * sT;
          const z2 = -l.y * sT + z1 * cT;
          const sc = D / (D - z2);
          const lx = CX + x1 * sc;
          const ly = CY + y2 * sc;
          const dn = Math.max(0, Math.min(1, (z2 + R * 1.25) / (R * 2.5)));
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(now / 420 + l.j * 1.7));
          const alpha = tw * (0.2 + 0.8 * dn);

          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = alpha;
          const gs = 30 * sc;
          ctx.drawImage(glows[l.pal - 3], lx - gs / 2, ly - gs / 2, gs, gs);
          ctx.globalCompositeOperation = "source-over";
          const w = unit * sc * l.size;
          ctx.drawImage(
            atlas,
            l.ci * SP,
            (l.pal * BUCKETS + (BUCKETS - 1)) * SP,
            SP,
            SP,
            lx - w / 2,
            ly - w / 2,
            w,
            w,
          );
        }
        ctx.globalAlpha = 1;
      }

      // Оройн од
      const topY = -TH / 2 - 10;
      const zTop = -topY * sT;
      const scTop = D / (D - zTop);
      const starY = CY + topY * cT * scTop;
      const sz = 62 + 7 * Math.sin(now / 350);
      ctx.drawImage(starSprite, CX - sz / 2, starY - sz / 2, sz, sz);

      // Доод талын мэдээлэл
      const deg = ((((s.angle * 180) / Math.PI) % 360) + 360) % 360;
      ctx.font = "9px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      const letters = (totalLetters + (on ? lights.length : 0)).toLocaleString(
        "en-US",
      );
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);

  function onDown(e: PointerEvent<HTMLCanvasElement>) {
    const s = st.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.vel = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onMove(e: PointerEvent<HTMLCanvasElement>) {
    const s = st.current;
    if (!s.dragging) return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - s.lastX) * (W / r.width);
    s.lastX = e.clientX;
    s.angle += dx * 0.012;
    s.vel = Math.max(-6, Math.min(6, dx * 0.9));
  }

  function onUp() {
    st.current.dragging = false;
  }

  function toggleLights() {
    const next = !lightsOn;
    lightsRef.current = next;
    setLightsOn(next);
  }

  return (
    <div className="w-full">
      {/* Цонхны гарчиг */}
      <div className="flex items-center justify-between rounded-t-xl bg-[#1b1f2a] px-3 py-1.5 font-mono text-[10px] text-white/60">
        <span>shine_jil_tree</span>
        <span className="tracking-widest">– ▢ ✕</span>
      </div>

      <canvas
        ref={canvasRef}
        aria-label="Үсгээр хийсэн 3D шинэ жилийн гацуур мод"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="block w-full cursor-grab touch-pan-y rounded-b-xl active:cursor-grabbing"
        style={{ aspectRatio: `${W} / ${H}` }}
      />

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#3a1a1d]/60">
          ✋ Хуруугаараа эргүүлж болно
        </p>
        <motion.button
          type="button"
          onClick={toggleLights}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          className="rounded-full border border-[#7d1520]/40 px-3 py-1 text-xs font-bold text-[#7d1520] hover:bg-[#7d1520]/10"
        >
          {lightsOn ? "💡 Гэрэл унтраах" : "💡 Гэрэл асаах"}
        </motion.button>
      </div>

      {/* Мэндчилгээ: догол мөр бүр дараалан гарч ирнэ */}
      {message && (
        <div className="mt-5 space-y-3 text-left leading-relaxed text-[#3a1a1d]/85">
          {message.split("\n\n").map((para, i, arr) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.7, duration: 0.6 }}
              className={
                i === 0
                  ? "text-lg font-extrabold text-[#7d1520]"
                  : i === arr.length - 1
                    ? "text-right font-bold text-[#7d1520]"
                    : ""
              }
            >
              {para}
            </motion.p>
          ))}
        </div>
      )}
    </div>
  );
}
