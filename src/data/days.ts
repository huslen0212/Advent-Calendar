export type DayContent = {
  day: number;
  title: string;
  message: string;
  image?: string; // /public хавтас доторх зураг
};

export const days: DayContent[] = [
  { day: 1, title: "Эхний бэлэг", message: "Чамд зориулсан эхний зурвас ❤️" },
  { day: 2, title: "Дурсамж", message: "Бидний анхны уулзалт..." },
  // ... 24 хүртэл нэмнэ
];
