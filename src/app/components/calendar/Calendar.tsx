"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import Image from "next/image";
import Door from "./Door";
import Gladiolus from "../games/Gladiolus";
import LetterTree from "../games/LetterTree";
import MemoryGame from "../games/MemoryGame";
import Puzzle from "../games/Puzzle";
import QuizGame from "../games/QuizGame";
import ScratchCards from "../games/ScratchCards";
import ThrowGame from "../games/ThrowGame";
import { days } from "@/data/days";
import { TILES } from "@/data/tiles";
import { useOpened } from "../hooks/useOpened";
import { useToday, useTodayISO } from "../hooks/useToday";

type Toast = { id: number; title: string; sub: string };

const noop = () => () => {};

export default function Calendar() {
  const [opened, markOpened] = useOpened();
  const [selected, setSelected] = useState<number | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<number | null>(null);
  const currentDay = useToday();
  const todayISO = useTodayISO();

  // Portal-д document хэрэгтэй тул зөвхөн хөтөч дээр true болно
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  const todayDateLabel = todayISO
    ? (() => {
        const [, month, day] = todayISO.split("-");
        return `${Number(month)}-р сарын ${Number(day)}`;
      })()
    : "";

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  function showLockedToast(day: number) {
    const left = currentDay > 0 && currentDay < 99 ? day - currentDay : null;
    const sub =
      left === 1
        ? "Маргааш нээгдэнэ, хүлээгээрэй 💖"
        : left && left > 1
          ? `Дахиад ${left} хоног хүлээгээрэй 💖`
          : "Жаахан хүлээгээрэй 💖";
    const title = `🔒 ${day}-р хаалга 12-р сарын ${day}-нд нээгдэнэ`;

    // id нь өмнөх toast-ын id + 1. Ингэснээр дахин дарах бүрт animation шинээр тоглоно
    setToast((prev) => ({ id: (prev?.id ?? 0) + 1, title, sub }));

    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }

  function handleOpen(day: number) {
    if (day > currentDay) {
      showLockedToast(day);
      return;
    }
    if (!opened.includes(day)) {
      markOpened(day);
      confetti({
        particleCount: 140,
        spread: 90,
        origin: { y: 0.6 },
        colors: ["#9d1b27", "#2f6b40", "#ebc9a3", "#facc15", "#ffffff"],
      });
    }
    setSelected(day);
  }

  const content = days.find((d) => d.day === selected);

  return (
    <>
      <div className="mx-auto w-full max-w-[560px] rounded-[28px] bg-[#efd5b5] p-3 shadow-[inset_0_2px_10px_rgba(90,40,20,0.25)] lg:ml-auto lg:mr-0">
        <div className="grid aspect-square grid-cols-4 grid-rows-4 gap-2.5 sm:gap-3">
          {TILES.map((t, i) => (
            <Door
              key={t.day}
              tile={t}
              index={i}
              isOpen={opened.includes(t.day)}
              locked={t.day > currentDay}
              isToday={t.day === currentDay}
              todayDateLabel={t.day === currentDay ? todayDateLabel : ""}
              onClick={() => handleOpen(t.day)}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {content && (
          <motion.div
            key="overlay"
            layoutRoot
            className="fixed inset-0 z-50 grid place-items-center bg-[#3a0509]/70 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              layoutScroll
              initial={{ scale: 0.6, rotate: -4, opacity: 0, y: 40 }}
              animate={{ scale: 1, rotate: 0, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92svh] w-full max-w-sm overflow-y-auto rounded-[28px] bg-[#fbf0e6] text-center shadow-2xl"
            >
              <div className="tile tile-red-stripe h-3 rounded-none" />

              <div className="p-8">
                <button
                  onClick={() => setSelected(null)}
                  aria-label="Хаах"
                  className="absolute right-4 top-6 grid h-8 w-8 place-items-center rounded-full bg-[#9d1b27]/10 text-[#9d1b27] transition hover:bg-[#9d1b27]/20"
                >
                  ✕
                </button>

                <motion.div
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
                  className="my-3 text-6xl"
                >
                  🎁
                </motion.div>

                <h2 className="text-2xl font-extrabold text-[#7d1520]">
                  {content.title}
                </h2>
                <p className="mt-1 text-sm font-bold text-[#9d1b27]/70">
                  {todayISO && selected === currentDay
                    ? todayDateLabel
                    : `12-р сарын ${content.day}`}
                </p>

                {content.game === "puzzle" && content.image ? (
                  <div className="mt-4">
                    <Puzzle
                      src={content.image}
                      ratio={content.ratio}
                      message={content.message}
                    />
                  </div>
                ) : content.game === "memory" ? (
                  <div className="mt-4">
                    <MemoryGame message={content.message} />
                  </div>
                ) : content.game === "scratch" ? (
                  <div className="mt-4">
                    <ScratchCards
                      prizes={content.prizes}
                      message={content.message}
                    />
                  </div>
                ) : content.game === "throw" ? (
                  <div className="mt-4">
                    <ThrowGame message={content.message} />
                  </div>
                ) : content.game === "quiz" && content.quiz ? (
                  <div className="mt-4">
                    <QuizGame
                      questions={content.quiz}
                      message={content.message}
                    />
                  </div>
                ) : content.game === "flower" ? (
                  <div className="mt-4">
                    <Gladiolus message={content.message} />
                  </div>
                ) : content.game === "tree" ? (
                  <div className="mt-4">
                    <LetterTree
                      text={content.treeText}
                      message={content.message}
                    />
                  </div>
                ) : (
                  <>
                    {content.image && (
                      <Image
                        src={content.image}
                        alt={content.title}
                        width={400}
                        height={300}
                        className="mt-4 w-full rounded-2xl object-cover shadow"
                      />
                    )}

                    <p className="mt-3 leading-relaxed text-[#3a1a1d]/85">
                      {content.message}
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Түгжээтэй хаалгыг дарахад гарах toast */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.id}
                role="status"
                aria-live="polite"
                className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4"
                initial={{ opacity: 0, y: 40, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
              >
                <div className="max-w-sm rounded-2xl bg-[#3a0509]/95 px-5 py-3 text-center shadow-2xl ring-1 ring-amber-300/40 backdrop-blur">
                  <p className="text-sm font-extrabold text-[#fbf0e6]">
                    {toast.title}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-amber-200/90">
                    {toast.sub}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
