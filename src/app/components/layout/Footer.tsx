"use client";
import { motion } from "motion/react";

export default function Footer() {
  return (
    <footer className="relative z-10 mt-5 flex items-center justify-center gap-1.5 pb-1 text-center text-sm font-semibold text-[#fbf0e6]/85">
      <span>Хонгорзул-д зориулав</span>
      <motion.span
        aria-hidden
        className="inline-block"
        animate={{ scale: [1, 1.25, 1] }}
        transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
      >
        💖
      </motion.span>
    </footer>
  );
}
