export type DayContent = {
  day: number;
  title: string;
  message: string;
  image?: string;
  game?: "puzzle" | "memory" | "scratch" | "throw";
  ratio?: number;
  prizes?: { emoji: string; title: string; note?: string }[];
};

export const days: DayContent[] = [
  {
    day: 25,
    title: "Бидний зураг",
    message:
      "Хамтдаа байх мөч бүр надад үнэ цэнтэй. Эхний бэлэг бол бидний зураг ❤️",
    image: "/puzzle.jpg",
    game: "puzzle",
    ratio: 4 / 3,
  },

  {
    day: 26,
    title: "Хос олох тоглоом",
    message: "Гурван түвшнийг бүгдийг давлаа, миний хайр ухаантай юм аа 💖",
    game: "memory",
  },

  {
    day: 27,
    title: "Азаа үзэх",
    message: "Бэлгээ хэзээ ч авч болно, зүгээр л надад хэлээрэй 💝",
    game: "scratch",
    prizes: [
      {
        emoji: "🚫",
        title: "Хоосон хэхэ",
        note: "Миний хайр азгүй байлаа хэхэ",
      },
      {
        emoji: "🍬",
        title: "Амттан авхуулах",
        note: "Би дэлгүүр гарна",
      },
      {
        emoji: "🍕",
        title: "Хүссэн хоолоо хийлгэх",
        note: "Ямар ч хоол байж болно",
      },
    ],
  },
  {
    day: 28,
    title: "Цасан бөмбөг шидэх",
    message: "Мундаг юм аа миний хайр 💖",
    game: "throw",
  },
  {
    day: 29,
    title: "Дулаан өдөр",
    message: "Өнөөдрийн бэлэг бол инээмсэглэл, тайван жаргал байна ☃️",
  },
  {
    day: 30,
    title: "Хайрын өдрүүд",
    message: "Энэ жилийн хамгийн сайхан мөчүүдийг хамтдаа үүрээд явья 💖",
  },
  {
    day: 31,
    title: "Шинэ жилийн мэнд",
    message: "Шинэ жилийн өмнөх өдрөөр мөнгөлзөөнө! 🥂",
  },
];
