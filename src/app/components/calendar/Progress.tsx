"use client";
import { useEffect } from "react";
import { motion } from "motion/react";
import { TILES } from "@/data/tiles";
import { useOpened } from "../hooks/useOpened";
import { useToday } from "../hooks/useToday";

const TOTAL = TILES.length;

export default function Progress() {
  const [opened, , reset] = useOpened();
  const today = useToday();
  const waiting = TILES.some((t) => t.day === today) && !opened.includes(today);

  // ?reset холбоосоор орвол хаалгуудыг хаана
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("reset")) {
      reset();
      window.history.replaceState(null, "", window.location.pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mt-5 max-w-sm">
      <div className="mb-2 flex items-center justify-between text-sm font-bold text-[#7d1520]">
        <span>
          {opened.length} / {TOTAL} хаалга нээгдсэн
        </span>

        {process.env.NODE_ENV === "development" && (
          <button
            onClick={reset}
            className="rounded-full border border-[#7d1520]/40 px-2.5 py-0.5 text-xs font-semibold text-[#7d1520]/70 transition hover:bg-[#7d1520]/10"
          >
            ↺ Reset
          </button>
        )}
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-[#7d1520]/15">
        <motion.div
          className="h-full rounded-full bg-linear-to-r from-[#d63a44] to-[#9d1b27]"
          initial={{ width: 0 }}
          animate={{ width: `${(opened.length / TOTAL) * 100}%` }}
          transition={{ type: "spring", stiffness: 60, damping: 15 }}
        />
      </div>

      {waiting && (
        <motion.p
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ repeat: Infinity, duration: 1.8 }}
          className="mt-3 text-sm font-bold text-[#9d1b27]"
        >
          Өнөөдрийн бэлэг чамайг хүлээж байна 🎁
        </motion.p>
      )}
    </div>
  );
}
