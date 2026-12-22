"use client";
import { motion } from "motion/react";

export default function Header() {
  return (
    <header className="flex items-center justify-between">
      <motion.span
        whileHover={{ scale: 1.08, rotate: -3 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 300, damping: 12 }}
        className="font-display inline-block cursor-default text-2xl font-bold text-[#9d1b27]"
      >
        Our Advent ✦
      </motion.span>

      <motion.span
        whileHover={{
          scale: 1.08,
          backgroundColor: "#9d1b27",
          color: "#fbf0e6",
        }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
        className="inline-block cursor-default rounded-full border-2 border-[#9d1b27] px-4 py-1.5 text-sm font-bold text-[#9d1b27]"
      >
        12-р сар 2026
      </motion.span>
    </header>
  );
}
