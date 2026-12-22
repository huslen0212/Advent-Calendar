import Calendar from "./components/calendar/Calendar";
import DoorsGate from "./components/calendar/DoorGate";
import Progress from "./components/calendar/Progress";
import SnowfallEffect from "./components/effects/SnowfallEffect";
import AnimatedTitle from "./components/layout/AnimatedTitle";
import Header from "./components/layout/Header";
import Hero from "./components/layout/Hero";
import { TILES } from "@/data/tiles";

export default function Home() {
  return (
    <>
      <SnowfallEffect />
      <div aria-hidden className="snow-ground" />
      <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top,#c1202c,#8f0f1b_60%,#6e0a14)] px-3 py-4 sm:px-6 sm:py-8">
        <DoorsGate>
          <Header />

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-12">
            <section>
              <AnimatedTitle lines={["Christmas", "Advent", "Calendar"]} />
              <p className="mt-4 max-w-sm font-semibold text-[#3a1a1d]/70">
                Өдөр бүр нэг хаалга нээгдэнэ. Хайрдаа зориулсан {TILES.length}{" "}
                бэлэг 🎁
              </p>
              <Progress />
              <Hero />
            </section>

            <Calendar />
          </div>

          <footer className="mt-8 flex items-center justify-between text-sm font-semibold text-[#3a1a1d]/70">
            <span>Хонгорзул-д зориулав 💖</span>
            <span>© 2026</span>
          </footer>
        </DoorsGate>
      </main>
    </>
  );
}
