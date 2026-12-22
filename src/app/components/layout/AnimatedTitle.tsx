"use client";
import { motion } from "motion/react";

const line = {
  hidden: {},
  show: (i: number) => ({
    transition: { delayChildren: i * 0.3, staggerChildren: 0.04 },
  }),
};

const letter = {
  hidden: { opacity: 0, y: 32, rotate: -8 },
  show: {
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: { type: "spring" as const, stiffness: 260, damping: 14 },
  },
};

export default function AnimatedTitle({ lines }: { lines: string[] }) {
  return (
    <h1
      aria-label={lines.join(" ")}
      className="font-display text-5xl font-bold leading-[0.95] text-[#2a0a0e] sm:text-6xl lg:text-7xl"
    >
      {lines.map((text, li) => (
        <motion.span
          key={li}
          aria-hidden
          className="block"
          variants={line}
          custom={li}
          initial="hidden"
          animate="show"
        >
          {text.split("").map((ch, ci) => (
            <motion.span
              key={ci}
              variants={letter}
              whileHover={{
                y: -12,
                rotate: ci % 2 ? 7 : -7,
                color: "#d63a44",
                transition: { type: "spring", stiffness: 400, damping: 10 },
              }}
              className="inline-block cursor-default"
            >
              {ch}
            </motion.span>
          ))}
        </motion.span>
      ))}
    </h1>
  );
}
