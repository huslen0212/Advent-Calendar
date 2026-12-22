export type DayContent = {
  day: number;
  title: string;
  message: string;
  image?: string;
  game?: "puzzle";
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
];
