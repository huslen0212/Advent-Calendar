"use client";
import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";

const panelStyle = {
  backgroundColor: "#9d1b27",
  backgroundImage:
    "linear-gradient(135deg, rgba(255,255,255,0.12) 25%, transparent 25%), linear-gradient(225deg, rgba(255,255,255,0.12) 25%, transparent 25%)",
  backgroundSize: "28px 28px",
  boxShadow:
    "inset 0 0 0 4px rgba(250,204,21,0.75), inset 0 0 0 10px rgba(0,0,0,0.15), 0 10px 24px rgba(60,10,10,0.35)",
  backfaceVisibility: "hidden" as const,
};

const gold =
  "bg-linear-to-b from-amber-100 via-amber-300 to-amber-600 shadow-[0_2px_4px_rgba(0,0,0,0.5)]";

export default function DoorsGate({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);

  function openDoors() {
    if (open) return;
    setOpen(true);
    confetti({
      particleCount: 160,
      spread: 100,
      origin: { y: 0.5 },
      colors: ["#9d1b27", "#2f6b40", "#ebc9a3", "#facc15", "#ffffff"],
    });
    setTimeout(() => setGone(true), 2000);
  }

  return (
    <div
      className={`relative z-10 mx-auto max-w-6xl rounded-[28px] bg-[#fbf0e6] px-5 py-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] sm:rounded-[40px] sm:px-10 sm:py-8 lg:px-14 ${
        open ? "" : "h-[calc(100svh-2rem)] sm:h-[calc(100svh-4rem)]"
      }`}
      style={{ perspective: 2600 }}
    >
      {/* Агуулга: нээгдэх үед дахин ачаалагдаж animation-ууд эхнээс нь тоглоно */}
      <div
        key={open ? "open" : "closed"}
        className={open ? "" : "invisible h-full overflow-hidden"}
      >
        {children}
      </div>

      {!gone && (
        <>
          {/* Зүүн хаалга */}
          <motion.button
            type="button"
            aria-label="Хаалгыг нээх"
            onClick={openDoors}
            className="absolute bottom-0 left-0 top-0 z-30 w-1/2 cursor-pointer rounded-l-[28px] sm:rounded-l-[40px]"
            style={{
              ...panelStyle,
              transformOrigin: "left center",
              pointerEvents: open ? "none" : "auto",
            }}
            animate={{ rotateY: open ? 105 : 0, opacity: open ? 0 : 1 }}
            whileHover={!open ? { rotateY: 5 } : undefined}
            transition={{
              rotateY: { type: "spring", stiffness: 38, damping: 14 },
              opacity: { duration: 0.5, delay: 1.2 },
            }}
          >
            <span className="pointer-events-none absolute inset-x-[10%] top-[7%] h-[38%] rounded-2xl border-2 border-amber-300/45 bg-black/10" />
            <span className="pointer-events-none absolute inset-x-[10%] bottom-[7%] h-[38%] rounded-2xl border-2 border-amber-300/45 bg-black/10" />
            <span
              className={`absolute right-4 top-1/2 h-28 w-3 -translate-y-1/2 rounded-full ${gold}`}
            />
            <span
              className={`absolute left-0 top-[14%] h-12 w-3 rounded-r-md ${gold}`}
            />
            <span
              className={`absolute bottom-[14%] left-0 h-12 w-3 rounded-r-md ${gold}`}
            />
          </motion.button>

          {/* Баруун хаалга */}
          <motion.button
            type="button"
            aria-label="Хаалгыг нээх"
            onClick={openDoors}
            className="absolute bottom-0 right-0 top-0 z-30 w-1/2 cursor-pointer rounded-r-[28px] sm:rounded-r-[40px]"
            style={{
              ...panelStyle,
              transformOrigin: "right center",
              pointerEvents: open ? "none" : "auto",
            }}
            animate={{ rotateY: open ? -105 : 0, opacity: open ? 0 : 1 }}
            whileHover={!open ? { rotateY: -5 } : undefined}
            transition={{
              rotateY: { type: "spring", stiffness: 38, damping: 14 },
              opacity: { duration: 0.5, delay: 1.2 },
            }}
          >
            <span className="pointer-events-none absolute inset-x-[10%] top-[7%] h-[38%] rounded-2xl border-2 border-amber-300/45 bg-black/10" />
            <span className="pointer-events-none absolute inset-x-[10%] bottom-[7%] h-[38%] rounded-2xl border-2 border-amber-300/45 bg-black/10" />
            <span
              className={`absolute left-4 top-1/2 h-28 w-3 -translate-y-1/2 rounded-full ${gold}`}
            />
            <span
              className={`absolute right-0 top-[14%] h-12 w-3 rounded-l-md ${gold}`}
            />
            <span
              className={`absolute bottom-[14%] right-0 h-12 w-3 rounded-l-md ${gold}`}
            />
          </motion.button>

          {/* Голд байрлах "Нээх" товч */}
          <div className="pointer-events-none absolute left-1/2 top-[min(50%,45svh)] z-40 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3">
            <motion.button
              type="button"
              onClick={openDoors}
              aria-label="Нээх"
              animate={
                open
                  ? { scale: 0, opacity: 0, rotate: 90 }
                  : { scale: [1, 1.08, 1], opacity: 1, rotate: 0 }
              }
              transition={
                open
                  ? { duration: 0.35 }
                  : { repeat: Infinity, duration: 1.8, ease: "easeInOut" }
              }
              whileHover={!open ? { scale: 1.15 } : undefined}
              whileTap={{ scale: 0.9 }}
              className="pointer-events-auto grid h-28 w-28 place-items-center rounded-full bg-linear-to-br from-amber-100 via-amber-300 to-amber-600 text-center text-base font-extrabold leading-tight text-[#7d1520] shadow-[0_10px_24px_rgba(60,10,10,0.55),inset_0_2px_0_rgba(255,255,255,0.6)]"
            >
              <span>
                <span className="block text-3xl">🎁</span>
                Нээх
              </span>
            </motion.button>

            <motion.p
              animate={{ opacity: open ? 0 : [0.5, 1, 0.5] }}
              transition={
                open ? { duration: 0.3 } : { repeat: Infinity, duration: 2.2 }
              }
              className="rounded-full bg-black/25 px-3 py-1 text-xs font-bold tracking-wide text-amber-100"
            >
              Хаалгыг нээхийн тулд дар ✦
            </motion.p>
          </div>
        </>
      )}
    </div>
  );
}
