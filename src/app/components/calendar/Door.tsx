"use client";
import { useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionStyle,
} from "motion/react";
import type { Tile } from "@/data/tiles";

const ICONS = [
  "⭐",
  "🎀",
  "🕯️",
  "🧦",
  "🍪",
  "🔔",
  "🎄",
  "🧸",
  "☃️",
  "🍬",
  "🎁",
  "🦌",
  "❄️",
  "🧣",
  "🍷",
  "🎶",
  "🕊️",
  "🍊",
  "🪅",
  "🌟",
  "🥛",
  "🛷",
  "💌",
  "🎅",
];

// Хулгана тавихад гарах очнуудын байрлал
const SPARKS = [
  { x: -22, y: -36, d: 0 },
  { x: 14, y: -48, d: 0.12 },
  { x: 34, y: -26, d: 0.24 },
  { x: -38, y: -16, d: 0.36 },
  { x: 2, y: -58, d: 0.48 },
];

type Props = {
  tile: Tile;
  index: number;
  isOpen: boolean;
  locked: boolean;
  isToday: boolean;
  todayDateLabel: string;
  onClick: () => void;
};

export default function Door({
  tile,
  index,
  isOpen,
  locked,
  isToday,
  todayDateLabel,
  onClick,
}: Props) {
  const controls = useAnimationControls();
  const [hovered, setHovered] = useState(false);

  // Хулганы байрлал (-0.5 .. 0.5)
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 220, damping: 20 });
  const sy = useSpring(py, { stiffness: 220, damping: 20 });

  const amp = locked ? 5 : 12;
  const rotateY = useTransform(sx, [-0.5, 0.5], [-amp, amp]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [amp, -amp]);
  const gx = useTransform(sx, [-0.5, 0.5], [0, 100]);
  const gy = useTransform(sy, [-0.5, 0.5], [0, 100]);
  const shine = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.45), transparent 55%)`;

  const wide = tile.col.includes("span");
  const tall = tile.row.includes("span");
  const big = wide && tall;
  const spans = wide || tall;
  const active = hovered && !locked;

  const wrapperStyle = {
    "--col": tile.col,
    "--row": tile.row,
    rotateX,
    rotateY,
    transformPerspective: 700,
  } as unknown as MotionStyle;

  function onMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  }

  function onEnter() {
    setHovered(true);
  }

  function onLeave(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch") return;
    setHovered(false);
    px.set(0);
    py.set(0);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "touch" || locked) return;
    setHovered(true);
    controls.start({
      y: -4,
      scale: 1.04,
      transition: { type: "spring", stiffness: 300, damping: 18 },
    });
  }

  function onPointerCancel(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "touch") return;
    setHovered(false);
    px.set(0);
    py.set(0);
    controls.start({ y: 0, scale: 1 });
  }

  function handleClick() {
    if (locked) {
      controls.start({
        x: [0, -5, 5, -3, 3, 0],
        transition: { duration: 0.4 },
      });
      return;
    }
    onClick();
  }

  const decoPos = big
    ? "bottom-3 right-3 text-6xl lg:text-7xl"
    : tall
      ? "bottom-3 left-1/2 -translate-x-1/2 text-4xl"
      : "right-3 top-1/2 -translate-y-1/2 text-4xl";

  return (
    <motion.div
      className="bento-tile h-full"
      style={wrapperStyle}
      onPointerMove={onMove}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onPointerDown={onPointerDown}
      onPointerCancel={onPointerCancel}
      initial={{ opacity: 0, y: 20, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: index * 0.03,
        type: "spring",
        stiffness: 120,
        damping: 14,
      }}
    >
      <motion.button
        animate={controls}
        onClick={handleClick}
        whileHover={!locked ? { y: -4, scale: 1.04 } : undefined}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
        aria-label={`${tile.day}-р хаалга`}
        className={`door-premium relative block h-full w-full rounded-[14px] ${
          isToday && !isOpen ? "today-glow" : ""
        }`}
        style={{ perspective: 900 }}
      >
        {/* Хаалганы ард */}
        <div className="tile-inside absolute inset-0 grid place-items-center rounded-[14px]">
          {isOpen && (
            <motion.span
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.25, type: "spring", stiffness: 200 }}
              className="flex flex-col items-center gap-1"
            >
              <span className="rounded-full bg-white/75 px-2 py-0.5 text-[10px] font-bold text-[#7d1520] shadow-sm sm:text-xs">
                12-р сарын {tile.day}
              </span>
              <motion.span
                animate={
                  hovered
                    ? { scale: 1.25, rotate: 10 }
                    : { scale: 1, rotate: 0 }
                }
                transition={{ type: "spring", stiffness: 300, damping: 12 }}
                className={`block ${big ? "text-6xl" : "text-3xl sm:text-4xl"}`}
              >
                {ICONS[(tile.day - 1) % ICONS.length]}
              </motion.span>
            </motion.span>
          )}
        </div>

        {/* Хаалганы нүүр */}
        <motion.div
          animate={{ rotateY: isOpen ? -118 : 0 }}
          transition={{ type: "spring", stiffness: 60, damping: 13 }}
          style={{
            transformOrigin: "left center",
            backfaceVisibility: "hidden",
            filter: locked ? "brightness(0.78) saturate(0.85)" : undefined,
          }}
          className={`tile ${tile.variant} absolute inset-0 grid place-items-center`}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute left-1 right-1 top-0 h-3 rounded-b-full bg-white/95 shadow-[0_3px_5px_rgba(255,255,255,0.38)]"
            style={{
              clipPath:
                "polygon(0 0,100% 0,100% 42%,92% 58%,84% 38%,76% 67%,66% 43%,55% 72%,43% 38%,31% 64%,19% 43%,8% 68%,0 48%)",
            }}
          />
          {/* Гялбаа (хулганыг дагана) */}
          <motion.div
            aria-hidden
            style={{ background: shine }}
            animate={{ opacity: active ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 rounded-[14px]"
          />

          {/* Тоо */}
          <span className={`${spans ? "absolute left-3 top-2" : ""} block`}>
            <motion.span
              animate={
                active
                  ? { rotate: [0, -10, 10, -6, 0], scale: 1.18 }
                  : { rotate: 0, scale: 1 }
              }
              transition={{ duration: 0.5 }}
              className="tile-number font-display block text-3xl font-bold lg:text-4xl"
            >
              {tile.day}
            </motion.span>
          </span>

          {/* Гоёл */}
          {tile.deco && (
            <span className={`absolute ${decoPos}`}>
              <motion.span
                animate={
                  active
                    ? { scale: 1.2, rotate: 8, y: -3 }
                    : { scale: 1, rotate: 0, y: 0 }
                }
                transition={{ type: "spring", stiffness: 300, damping: 12 }}
                className="block drop-shadow-[0_4px_4px_rgba(0,0,0,0.35)]"
              >
                {tile.deco}
              </motion.span>
            </span>
          )}

          {big && (
            <span className="absolute right-4 top-5 -rotate-12 text-right text-sm font-extrabold leading-4 text-white drop-shadow lg:text-base">
              Зул сарын
              <br />
              мэнд хүргэе!
            </span>
          )}

          {locked && (
            <span className="absolute right-1.5 top-1.5 text-[10px] opacity-80">
              🔒
            </span>
          )}
        </motion.div>

        {/* Өнөөдөр тэмдэг */}
        {isToday && !isOpen && !locked && (
          <motion.span
            aria-hidden
            animate={{ y: [0, -4, 0] }}
            transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
            className="absolute -right-1.5 -top-3 z-20 whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-[#7d1520] shadow-md sm:text-[10px]"
          >
            Өнөөдөр · {todayDateLabel || `${tile.day}`}
          </motion.span>
        )}

        {/* Оч */}
        <AnimatePresence>
          {active &&
            SPARKS.map((s, i) => (
              <motion.span
                key={i}
                aria-hidden
                initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1.1, 0.4],
                  x: s.x,
                  y: s.y,
                  rotate: 90,
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.9,
                  delay: s.d,
                  repeat: Infinity,
                  repeatDelay: 0.2,
                }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-20 text-sm text-amber-200 drop-shadow-[0_0_4px_rgba(250,204,21,0.9)]"
              >
                ✦
              </motion.span>
            ))}
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
}
