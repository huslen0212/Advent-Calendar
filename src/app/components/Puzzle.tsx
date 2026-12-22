"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";

type Props = {
  src: string;
  size?: number; // 3 => 3x3
  ratio?: number; // зургийн өргөн / өндөр
  message?: string;
};

function shuffled(n: number) {
  const ids = Array.from({ length: n * n }, (_, i) => i);
  do {
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
  } while (ids.every((v, i) => v === i));
  return ids;
}

export default function Puzzle({
  src,
  size = 3,
  ratio = 4 / 3,
  message,
}: Props) {
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [order, setOrder] = useState<number[]>(() => shuffled(size));
  const [picked, setPicked] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [peek, setPeek] = useState(false);

  // Зураг олдож байгаа эсэхийг шалгана
  useEffect(() => {
    const img = new window.Image();
    img.onload = () => setStatus("ok");
    img.onerror = () => setStatus("error");
    img.src = src;
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [src]);

  const solved = order.every((v, i) => v === i);
  const pct = (i: number) => (size > 1 ? (i / (size - 1)) * 100 : 0);

  function pick(pos: number) {
    if (solved) return;
    if (picked === null) {
      setPicked(pos);
      return;
    }
    if (picked === pos) {
      setPicked(null);
      return;
    }
    const next = [...order];
    [next[picked], next[pos]] = [next[pos], next[picked]];
    setOrder(next);
    setPicked(null);
    setMoves((m) => m + 1);

    if (next.every((v, i) => v === i)) {
      confetti({
        particleCount: 160,
        spread: 100,
        origin: { y: 0.6 },
        colors: ["#9d1b27", "#2f6b40", "#ebc9a3", "#facc15", "#ffffff"],
      });
    }
  }

  function reshuffle() {
    setOrder(shuffled(size));
    setPicked(null);
    setMoves(0);
  }

  function showPreview() {
    setPeek(true);
    setTimeout(() => setPeek(false), 1500);
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl border-2 border-dashed border-[#9d1b27]/40 bg-[#9d1b27]/5 p-4 text-sm font-semibold text-[#7d1520]">
        Зураг олдсонгүй 😕
        <br />
        <code className="text-xs">public{src}</code> файл байгаа эсэхийг
        шалгаарай.
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div
        className="grid animate-pulse place-items-center rounded-2xl bg-[#7d1520]/10 text-sm font-semibold text-[#7d1520]/60"
        style={{ aspectRatio: ratio }}
      >
        Ачаалж байна...
      </div>
    );
  }

  return (
    <div className="w-full">
      {!solved && (
        <p className="mb-3 text-sm font-semibold text-[#3a1a1d]/70">
          Хоёр хэсгийг дараад байр сольж, зургаа эвлүүл 🧩
        </p>
      )}

      <div className="relative">
        <div
          className={`grid overflow-hidden rounded-2xl bg-[#7d1520]/10 p-1 shadow-inner transition-[gap] duration-500 ${
            solved ? "gap-0" : "gap-1"
          }`}
          style={{
            aspectRatio: ratio,
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
          }}
        >
          {order.map((id, pos) => {
            const col = id % size;
            const row = Math.floor(id / size);
            const correct = id === pos;
            return (
              <motion.button
                key={id}
                layout
                type="button"
                onClick={() => pick(pos)}
                aria-label={`Хэсэг ${pos + 1}`}
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
                whileTap={{ scale: 0.94 }}
                className={`relative min-h-0 min-w-0 cursor-pointer bg-no-repeat ${
                  solved ? "rounded-none" : "rounded-md"
                } ${
                  picked === pos ? "z-10 scale-105 ring-4 ring-amber-300" : ""
                }`}
                style={{
                  backgroundImage: `url(${src})`,
                  backgroundSize: `${size * 100}% ${size * 100}%`,
                  backgroundPosition: `${pct(col)}% ${pct(row)}%`,
                }}
              >
                {correct && !solved && (
                  <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow" />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Бүтэн зургийг түр харах */}
        <AnimatePresence>
          {peek && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 rounded-2xl"
              style={{
                backgroundImage: `url(${src})`,
                backgroundSize: "100% 100%",
              }}
            />
          )}
        </AnimatePresence>
      </div>

      {!solved ? (
        <div className="mt-3 flex items-center justify-between text-sm font-bold text-[#7d1520]">
          <span>Нүүдэл: {moves}</span>
          <div className="flex gap-2"></div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 16 }}
          className="mt-4"
        >
          <p className="text-lg font-extrabold text-[#7d1520]">
            🎉 Эвлүүллээ! {moves} нүүдэлд
          </p>
          {message && (
            <p className="mt-2 leading-relaxed text-[#3a1a1d]/85">{message}</p>
          )}
        </motion.div>
      )}
    </div>
  );
}
