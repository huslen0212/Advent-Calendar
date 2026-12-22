export type DayContent = {
  day: number;
  title: string;
  message: string;
  image?: string;
  game?: "puzzle" | "memory" | "scratch";
  ratio?: number;
  prizes?: { emoji: string; title: string; note?: string }[];
};

export const days: DayContent[] = [
  {
    day: 1,
    title: "Бидний зураг",
    message:
      "Хамтдаа байх мөч бүр надад үнэ цэнтэй. Эхний бэлэг бол бидний зураг ❤️",
    image: "/puzzle.jpg",
    game: "puzzle",
    ratio: 4 / 3,
  },

  {
    day: 2,
    title: "Хос олох тоглоом",
    message: "Гурван түвшнийг бүгдийг давлаа, миний хайр ухаантай юм аа 💖",
    game: "memory",
  },

  {
    day: 3,
    title: "Азаа үзэх",
    message: "Бэлгээ хэзээ ч авч болно, зүгээр л надад хэлээрэй 💝",
    game: "scratch",
    prizes: [
      {
        emoji: "🚫",
        title: "Хоосон хэхэ",
        note: "Хаана, юу идэхээ чи шийд!",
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
];
