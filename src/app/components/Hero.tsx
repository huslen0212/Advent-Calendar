"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const PHRASES = [
  "Хо-хо-хо! 🎅",
  "Зул сарын мэнд! 🎄",
  "Бэлэг хүлээж байна! 🎁",
  "Чамд зориулав ✨",
];

export default function Hero() {
  const [show, setShow] = useState(false);
  const [n, setN] = useState(0);

  return (
    <div className="relative mt-6 hidden h-72 w-full max-w-sm select-none lg:block">
      {/* Мод */}
      <motion.div
        className="absolute bottom-0 left-0 origin-bottom"
        animate={{ rotate: [-1.5, 1.5, -1.5] }}
        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
      >
        <motion.span
          whileHover={{ scale: 1.08 }}
          transition={{ type: "spring", stiffness: 300, damping: 12 }}
          className="block cursor-pointer text-[9rem] leading-none drop-shadow-xl"
        >
          🎄
        </motion.span>
      </motion.div>

      {/* Santa */}
      <motion.div
        className="absolute bottom-2 right-2"
        animate={{ y: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
      >
        <motion.button
          onHoverStart={() => setShow(true)}
          onHoverEnd={() => setShow(false)}
          onClick={() => {
            setN((v) => (v + 1) % PHRASES.length);
            setShow(true);
          }}
          whileHover={{ scale: 1.1, rotate: -5 }}
          whileTap={{ scale: 0.88, y: -28 }}
          transition={{ type: "spring", stiffness: 300, damping: 10 }}
          aria-label="Santa"
          className="block cursor-pointer text-[8rem] leading-none drop-shadow-xl"
        >
          🎅
        </motion.button>

        <AnimatePresence mode="wait">
          {show && (
            <motion.div
              key={n}
              initial={{ opacity: 0, scale: 0.6, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 6 }}
              transition={{ type: "spring", stiffness: 300, damping: 16 }}
              className="absolute -top-2 right-full mr-2 whitespace-nowrap rounded-2xl rounded-br-sm bg-white px-3 py-1.5 text-sm font-bold text-[#9d1b27] shadow-lg"
            >
              {PHRASES[n]}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Од */}
      <motion.span
        className="absolute right-10 top-0 text-4xl"
        animate={{
          opacity: [0.4, 1, 0.4],
          scale: [0.9, 1.2, 0.9],
          rotate: [0, 20, 0],
        }}
        transition={{ repeat: Infinity, duration: 2.4 }}
      >
        ⭐
      </motion.span>

      {/* Хөвж буй цасан ширхэг */}
      {[
        { l: "8%", t: "6%", d: 0 },
        { l: "42%", t: "14%", d: 0.8 },
        { l: "70%", t: "36%", d: 1.6 },
      ].map((f, i) => (
        <motion.span
          key={i}
          className="absolute text-2xl text-white/80"
          style={{ left: f.l, top: f.t }}
          animate={{
            y: [0, 14, 0],
            rotate: [0, 180, 360],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            repeat: Infinity,
            duration: 6,
            delay: f.d,
            ease: "easeInOut",
          }}
        >
          ❄
        </motion.span>
      ))}
    </div>
  );
}
