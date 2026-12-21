"use client";
import { motion } from "motion/react";
import { useOpened } from "./useOpened";
import { useToday } from "./useToday";

const TOTAL = 24;

export default function Progress() {
  const [opened] = useOpened();
  const today = useToday();
  const waiting = today >= 1 && today <= TOTAL && !opened.includes(today);

  return (
    <div className="mt-5 max-w-sm">
      <div className="mb-2 text-sm font-bold text-[#7d1520]">
        {opened.length} / {TOTAL} хаалга нээгдсэн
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
