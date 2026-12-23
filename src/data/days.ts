export type DayContent = {
  day: number;
  title: string;
  message: string;
  image?: string;
  game?: "puzzle" | "memory" | "scratch" | "throw" | "quiz";
  ratio?: number;
  prizes?: { emoji: string; title: string; note?: string }[];
  quiz?: QuizQuestion[];
};

export type QuizQuestion = {
  question: string;
  options: [string, string];
  answer: 0 | 1; // options дотрох зөв хариултын дугаар (0 = эхнийх, 1 = хоёр дахь)
  fun?: string; // хариулсны дараа гарах нэмэлт мөр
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
    title: "Намайг хэр сайн мэдэх вэ?",
    message: "Чи намайг мэддэг, би чамайг улам илүү мэдэхийг хүсэж байна 💖",
    game: "quiz",
    quiz: [
      {
        question: "Би CS2 дээр ямар буугаар тоглох дуртай вэ?",
        options: ["AK-47", "AWP"],
        answer: 1,
        fun: "910 гээд байгаам чинь 😎",
      },
      {
        question: "Миний хамгийн дуртай хоол юу вэ?",
        options: ["Цуйван", "Шарсан тахиа"],
        answer: 0,
        fun: "Хэзээ ч уйдахгүй хоол 😋",
      },
      {
        question: "Би алинд нь илүү дуртай вэ?",
        options: ["Бороо", "Цас"],
        answer: 1,
        fun: "Цас угаасаа гоё ❄️",
      },
      {
        question: "Миний нэг тоглолтонд авсан хамгийн их оноо хэд вэ?",
        options: ["18", "25"],
        answer: 1,
        fun: "Мундаг байгаа биздээ 😎",
      },
      {
        question: "Би Dota тоглодог байсан уу?",
        options: ["Тийм", "Үгүй"],
        answer: 0,
        fun: "Би Dota тоглодог байсан, одоо бол CS2 😎",
      },
    ],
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
