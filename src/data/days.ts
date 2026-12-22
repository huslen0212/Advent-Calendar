export type DayContent = {
  day: number;
  title: string;
  message: string;
  image?: string;
  game?: "puzzle" | "memory";
  ratio?: number;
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
    message: "Гурван түвшнийг бүгдийг давлаа, чи ухаантай юм аа 💖",
    game: "memory",
  },
];
