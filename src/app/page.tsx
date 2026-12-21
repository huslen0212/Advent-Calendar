import AnimatedTitle from "./components/AnimatedTitle";
import Calendar from "./components/Calendar";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Progress from "./components/Progress";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top,#c1202c,#8f0f1b_60%,#6e0a14)] px-3 py-4 sm:px-6 sm:py-8">
      <div className="relative z-10 mx-auto max-w-6xl rounded-[28px] bg-[#fbf0e6] px-5 py-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] sm:rounded-[40px] sm:px-10 sm:py-8 lg:px-14">
        <Header />

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-12">
          <section>
            <AnimatedTitle lines={["Christmas", "Advent", "Calendar"]} />
            <p className="mt-4 max-w-sm font-semibold text-[#3a1a1d]/70">
              Өдөр бүр нэг хаалга нээгдэнэ. Чамд зориулсан 24 бэлэг 🎁
            </p>
            <Progress />
            <Hero />
          </section>

          <Calendar />
        </div>

        <footer className="mt-8 flex items-center justify-between text-sm font-semibold text-[#3a1a1d]/70">
          <span>Чамд зориулав ❤️</span>
          <span>© 2026</span>
        </footer>
      </div>
    </main>
  );
}
