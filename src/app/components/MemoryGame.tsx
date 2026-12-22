"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";

type Card = { uid: number; emoji: string; matched: boolean };

const LEVELS = [
  { pairs: 3, cols: 3 }, // 6 карт
  { pairs: 6, cols: 4 }, // 12 карт
  { pairs: 8, cols: 4 }, // 16 карт
];

const EMOJIS = ["🎀", "🧸", "💖", "🌸", "🍓", "⛄", "🎄", "⭐", "🦋", "🍰"];

const PRAISE = [
  "Сайн байна! Үргэлжлүүлье 💖",
  "Гайхалтай санах ой байна шүү 🌸",
];

const COLORS = ["#9d1b27", "#2f6b40", "#ebc9a3", "#facc15", "#ffffff"];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeDeck(pairs: number): Card[] {
  const pool = shuffle(EMOJIS).slice(0, pairs);
  return shuffle([...pool, ...pool]).map((emoji, uid) => ({
    uid,
    emoji,
    matched: false,
  }));
}

type Props = {
  message?: string;
};

export default function MemoryGame({ message }: Props) {
  const [level, setLevel] = useState(0);
  const [deck, setDeck] = useState<Card[]>(() => makeDeck(LEVELS[0].pairs));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [stars, setStars] = useState(3);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const ids = timers.current;
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, []);

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  const lv = LEVELS[level];
  const isLast = level === LEVELS.length - 1;

  function finishLevel(used: number) {
    const s = used <= lv.pairs + 2 ? 3 : used <= lv.pairs * 2 ? 2 : 1;
    setStars(s);
    setDone(true);
    confetti({
      particleCount: isLast ? 220 : 110,
      spread: isLast ? 120 : 80,
      origin: { y: 0.6 },
      colors: COLORS,
    });
  }

  function flip(i: number) {
    if (busy || done) return;
    if (deck[i].matched || flipped.includes(i)) return;

    const next = [...flipped, i];
    setFlipped(next);
    if (next.length < 2) return;

    const used = moves + 1;
    setMoves(used);
    setBusy(true);
    const [a, b] = next;

    if (deck[a].emoji === deck[b].emoji) {
      later(() => {
        const nd = deck.map((c, idx) =>
          idx === a || idx === b ? { ...c, matched: true } : c,
        );
        setDeck(nd);
        setFlipped([]);
        setBusy(false);
        if (nd.every((c) => c.matched)) finishLevel(used);
      }, 450);
    } else {
      later(() => {
        setFlipped([]);
        setBusy(false);
      }, 850);
    }
  }

  function goTo(l: number) {
    setLevel(l);
    setDeck(makeDeck(LEVELS[l].pairs));
    setFlipped([]);
    setMoves(0);
    setBusy(false);
    setDone(false);
  }

  return (
    <div className="w-full">
      {/* Түвшин */}
      <div className="mb-3 flex items-center justify-between text-sm font-bold text-[#7d1520]">
        <div className="flex items-center gap-1.5">
          <span>
            Түвшин {level + 1}/{LEVELS.length}
          </span>
          <span className="ml-1 flex gap-1">
            {LEVELS.map((_, i) => (
              <span
                key={i}
                className={`h-2 w-2 rounded-full ${
                  i < level || (i === level && done)
                    ? "bg-[#2f6b40]"
                    : i === level
                      ? "bg-[#9d1b27]"
                      : "bg-[#7d1520]/20"
                }`}
              />
            ))}
          </span>
        </div>
      </div>

      {!done && (
        <p className="mb-3 text-sm font-semibold text-[#3a1a1d]/70">
          Ижил хос картуудыг ол 💖
        </p>
      )}

      {/* Картууд */}
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${lv.cols}, minmax(0, 1fr))` }}
      >
        {deck.map((c, i) => {
          const up = c.matched || flipped.includes(i);
          return (
            <button
              key={c.uid}
              type="button"
              onClick={() => flip(i)}
              aria-label="Карт"
              className="relative aspect-square w-full cursor-pointer"
              style={{ perspective: 600 }}
            >
              <motion.div
                className="absolute inset-0"
                style={{ transformStyle: "preserve-3d" }}
                animate={{
                  rotateY: up ? 180 : 0,
                  scale: c.matched ? [1, 1.12, 1] : 1,
                }}
                whileHover={!up ? { scale: 1.06 } : undefined}
                transition={{ type: "spring", stiffness: 220, damping: 20 }}
              >
                {/* Ар тал */}
                <div
                  className="tile tile-red-chev absolute inset-0 grid place-items-center rounded-xl text-xl text-amber-200"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  ✦
                </div>
                {/* Нүүр тал */}
                <div
                  className={`absolute inset-0 grid place-items-center rounded-xl text-3xl shadow ${
                    c.matched
                      ? "bg-emerald-100 ring-2 ring-emerald-400"
                      : "bg-white"
                  }`}
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  {c.emoji}
                </div>
              </motion.div>
            </button>
          );
        })}
      </div>

      {/* Түвшин дууссан */}
      <AnimatePresence>
        {done && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 16 }}
            className="mt-4 rounded-2xl bg-[#9d1b27]/10 p-4"
          >
            <div className="text-2xl">
              {[0, 1, 2].map((s) => (
                <motion.span
                  key={s}
                  initial={{ scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.15 + s * 0.15, type: "spring" }}
                  className="inline-block"
                  style={{ opacity: s < stars ? 1 : 0.25 }}
                >
                  ⭐
                </motion.span>
              ))}
            </div>

            <p className="mt-1 font-extrabold text-[#7d1520]">
              {isLast
                ? "🎉 Бүх түвшинг давлаа!"
                : `Түвшин ${level + 1} давлаа!`}
            </p>

            {!isLast && (
              <p className="mt-1 text-sm font-semibold text-[#3a1a1d]/75">
                {PRAISE[level % PRAISE.length]}
              </p>
            )}

            {isLast && message && (
              <p className="mt-2 leading-relaxed text-[#3a1a1d]/85">
                {message}
              </p>
            )}

            <div className="mt-3 flex justify-center gap-2">
              {!isLast ? (
                <motion.button
                  type="button"
                  onClick={() => goTo(level + 1)}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  className="rounded-full bg-[#9d1b27] px-5 py-2 text-sm font-bold text-[#fbf0e6] shadow"
                >
                  Дараагийн түвшин →
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  onClick={() => goTo(0)}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  className="rounded-full border border-[#7d1520]/40 px-4 py-1.5 text-xs font-bold text-[#7d1520]"
                >
                  🔁 Дахин тоглох
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
