"use client";
import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";

const PHRASES = [
  "Хо-хо-хо! 🎅",
  "Өвлийн өвгөн ирлээ! 🎄",
  "Бэлэг хүлээж байна! 🎁",
  "Хонгорзул-д зориулав❤️",
];

const SPARKLES = [
  { l: "6%", t: "10%", d: 0, s: "text-2xl" },
  { l: "82%", t: "6%", d: 0.9, s: "text-3xl" },
  { l: "90%", t: "52%", d: 1.7, s: "text-xl" },
  { l: "2%", t: "56%", d: 2.4, s: "text-xl" },
];

export default function Hero() {
  const [show, setShow] = useState(false);
  const [n, setN] = useState(0);

  return (
    <div className="relative mx-auto mt-6 aspect-square w-60 select-none sm:w-72 lg:mx-0 lg:w-80">
      {/* Хөвж буй гоёл */}
      {SPARKLES.map((s, i) => (
        <motion.span
          key={i}
          aria-hidden
          className={`absolute ${s.s}`}
          style={{ left: s.l, top: s.t }}
          animate={{
            y: [0, -10, 0],
            rotate: [0, 20, 0],
            opacity: [0.5, 1, 0.5],
            scale: [0.9, 1.15, 0.9],
          }}
          transition={{
            repeat: Infinity,
            duration: 3.2,
            delay: s.d,
            ease: "easeInOut",
          }}
        >
          {i % 2 ? "❄" : "✨"}
        </motion.span>
      ))}

      {/* Өвлийн өвгөн */}
      <motion.button
        onHoverStart={() => setShow(true)}
        onHoverEnd={() => setShow(false)}
        onClick={() => {
          setN((v) => (v + 1) % PHRASES.length);
          setShow(true);
        }}
        animate={{ y: [0, -10, 0], rotate: [-1.5, 1.5, -1.5] }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92, y: -24 }}
        transition={{
          y: { repeat: Infinity, duration: 4, ease: "easeInOut" },
          rotate: { repeat: Infinity, duration: 5, ease: "easeInOut" },
          default: { type: "spring", stiffness: 300, damping: 12 },
        }}
        aria-label="Өвлийн өвгөн"
        className="absolute inset-0 cursor-pointer drop-shadow-[0_18px_24px_rgba(60,10,10,0.35)]"
      >
        <Image
          src="/santa.png"
          alt="Өвлийн өвгөн"
          width={840}
          height={840}
          priority
          className="pointer-events-none h-full w-full"
        />
      </motion.button>

      {/* Ярианы үүл */}
      <AnimatePresence mode="wait">
        {show && (
          <motion.div
            key={n}
            initial={{ opacity: 0, scale: 0.6, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 6 }}
            transition={{ type: "spring", stiffness: 300, damping: 16 }}
            className="pointer-events-none absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-2xl bg-white px-3.5 py-1.5 text-sm font-bold text-[#9d1b27] shadow-lg"
          >
            {PHRASES[n]}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
