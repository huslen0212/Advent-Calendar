"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import type { QuizQuestion } from "@/data/days";

type Round = {
  text: string;
  options: [string, string];
  correct: 0 | 1;
  fun?: string;
};

function prepare(qs: QuizQuestion[]): Round[] {
  return qs.map((q) => {
    const flip = Math.random() < 0.5;
    return {
      text: q.question,
      options: flip
        ? [q.options[1], q.options[0]]
        : [q.options[0], q.options[1]],
      correct: (flip ? (q.answer === 0 ? 1 : 0) : q.answer) as 0 | 1,
      fun: q.fun,
    };
  });
}

function verdict(score: number, total: number) {
  const r = total ? score / total : 0;
  if (r === 1)
    return {
      emoji: "🥰",
      title: "Намайг бүрэн мэднэ!",
      text: "Нэг ч алдаагүй! Чи надтай үнэхээр ойр байна 💖",
    };
  if (r >= 0.6)
    return {
      emoji: "😊",
      title: "Сайн мэднэ шүү!",
      text: "Бараг бүгдийг нь мэдэж байна. Үлдсэнийг нь хамтдаа олж мэдье 🌸",
    };
  return {
    emoji: "😄",
    title: "Бидэнд ярих зүйл их байна!",
    text: "Хоорондоо илүү ихийг мэдэцгээе. Дахин оролдоод үзье 🎀",
  };
}

type Props = {
  questions: QuizQuestion[];
  message?: string;
};

export default function QuizGame({ questions, message }: Props) {
  const [rounds, setRounds] = useState<Round[]>(() => prepare(questions));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<0 | 1 | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  const total = rounds.length;
  const score = results.filter(Boolean).length;

  if (total === 0) {
    return (
      <p className="mt-3 text-sm font-semibold text-[#3a1a1d]/70">
        Асуулт нэмээгүй байна.
      </p>
    );
  }

  const round = rounds[idx];

  function choose(i: 0 | 1) {
    if (picked !== null) return;
    setPicked(i);
    setResults((r) => [...r, i === round.correct]);
  }

  function next() {
    if (idx + 1 >= total) {
      setFinished(true);
      if (score / total >= 0.6) {
        confetti({
          particleCount: score === total ? 220 : 120,
          spread: score === total ? 120 : 80,
          origin: { y: 0.6 },
          colors: ["#9d1b27", "#2f6b40", "#ebc9a3", "#facc15", "#ffffff"],
        });
      }
      return;
    }
    setIdx((v) => v + 1);
    setPicked(null);
  }

  function restart() {
    setRounds(prepare(questions));
    setIdx(0);
    setPicked(null);
    setResults([]);
    setFinished(false);
  }

  // ---------- Дүн ----------
  if (finished) {
    const v = verdict(score, total);
    return (
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 16 }}
        className="rounded-2xl bg-[#9d1b27]/10 p-5"
      >
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
          className="text-5xl"
        >
          {v.emoji}
        </motion.div>

        <p className="mt-2 text-3xl font-extrabold text-[#7d1520]">
          {score} / {total}
        </p>

        <div className="mt-1 text-2xl">
          {Array.from({ length: total }, (_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 + i * 0.1, type: "spring" }}
              className="inline-block"
              style={{ opacity: i < score ? 1 : 0.2 }}
            >
              ⭐
            </motion.span>
          ))}
        </div>

        <p className="mt-3 text-lg font-extrabold text-[#7d1520]">{v.title}</p>
        <p className="mt-1 text-sm font-semibold leading-relaxed text-[#3a1a1d]/80">
          {v.text}
        </p>

        {message && (
          <p className="mt-3 leading-relaxed text-[#3a1a1d]/85">{message}</p>
        )}

        <motion.button
          type="button"
          onClick={restart}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          className="mt-4 rounded-full bg-[#9d1b27] px-5 py-2 text-sm font-bold text-[#fbf0e6] shadow"
        >
          🔁 Дахин тоглох
        </motion.button>
      </motion.div>
    );
  }

  // ---------- Асуулт ----------
  return (
    <div className="w-full">
      {/* Явц */}
      <div className="mb-3 flex items-center justify-between text-sm font-bold text-[#7d1520]">
        <span>
          Асуулт {idx + 1}/{total}
        </span>
        <span className="flex gap-1.5">
          {rounds.map((_, i) => (
            <span
              key={i}
              className={`h-2.5 w-2.5 rounded-full ${
                i < results.length
                  ? results[i]
                    ? "bg-emerald-500"
                    : "bg-red-400"
                  : i === idx
                    ? "bg-[#9d1b27]"
                    : "bg-[#7d1520]/20"
              }`}
            />
          ))}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
        >
          <p className="rounded-2xl bg-white/70 p-4 text-lg font-extrabold leading-snug text-[#7d1520] shadow-sm">
            {round.text}
          </p>

          <div className="mt-4 grid gap-3">
            {([0, 1] as const).map((i) => {
              const state =
                picked === null
                  ? "idle"
                  : i === round.correct
                    ? "right"
                    : picked === i
                      ? "wrong"
                      : "dim";

              const style = {
                idle: "bg-white text-[#7d1520] ring-2 ring-[#9d1b27]/20 hover:ring-[#9d1b27]/60",
                right:
                  "bg-emerald-100 text-emerald-900 ring-2 ring-emerald-400",
                wrong: "bg-red-100 text-red-900 ring-2 ring-red-400",
                dim: "bg-white/60 text-[#3a1a1d]/40 ring-1 ring-[#9d1b27]/10",
              }[state];

              return (
                <motion.button
                  key={i}
                  type="button"
                  onClick={() => choose(i)}
                  disabled={picked !== null}
                  initial={{ opacity: 0, y: 14 }}
                  animate={
                    state === "wrong"
                      ? { opacity: 1, y: 0, x: [0, -7, 7, -4, 4, 0] }
                      : state === "right"
                        ? { opacity: 1, y: 0, scale: [1, 1.05, 1] }
                        : { opacity: 1, y: 0 }
                  }
                  transition={{ delay: picked === null ? i * 0.08 : 0 }}
                  whileHover={state === "idle" ? { scale: 1.03 } : undefined}
                  whileTap={state === "idle" ? { scale: 0.96 } : undefined}
                  className={`w-full cursor-pointer rounded-2xl px-4 py-3.5 text-base font-bold shadow-sm transition-colors disabled:cursor-default ${style}`}
                >
                  {state === "right" && "✅ "}
                  {state === "wrong" && "❌ "}
                  {round.options[i]}
                </motion.button>
              );
            })}
          </div>

          {/* Хариулсны дараах тайлбар */}
          <AnimatePresence>
            {picked !== null && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 240, damping: 20 }}
                className="mt-4"
              >
                <p className="font-extrabold text-[#7d1520]">
                  {picked === round.correct
                    ? "🎉 Зөв байна!"
                    : "😅 Алдлаа, зөв нь ногоон хариулт"}
                </p>
                {round.fun && (
                  <p className="mt-1 text-sm font-semibold text-[#3a1a1d]/75">
                    {round.fun}
                  </p>
                )}

                <motion.button
                  type="button"
                  onClick={next}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  className="mt-3 rounded-full bg-[#9d1b27] px-5 py-2 text-sm font-bold text-[#fbf0e6] shadow"
                >
                  {idx + 1 >= total ? "Дүнгээ харах 🎁" : "Дараагийн асуулт →"}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
