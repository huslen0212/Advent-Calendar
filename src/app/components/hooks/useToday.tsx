import { useSyncExternalStore } from "react";

// Туршихдаа тоо тавина (жишээ нь 25 бол 25 хүртэл нээгдэнэ). Deploy хийхдээ null байх ёстой!
const FORCE_DAY: number | null = null;

// Хаалгууд нээгдэх он
const YEAR = 2026;

const subscribe = () => () => {};

export function useTodayISO() {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (FORCE_DAY !== null) {
        return `${YEAR}-12-${String(FORCE_DAY).padStart(2, "0")}`;
      }
      const t = new Date();
      const year = t.getFullYear();
      const month = String(t.getMonth() + 1).padStart(2, "0");
      const day = String(t.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    },
    () => "",
  );
}

export function useToday() {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (FORCE_DAY !== null) return FORCE_DAY;
      const t = new Date();
      if (t.getFullYear() > YEAR) return 99; // 2027 оноос хойш бүгд нээлттэй
      if (t.getFullYear() < YEAR || t.getMonth() < 11) return 0; // 12-р сараас өмнө бүгд түгжээтэй
      return t.getDate();
    },
    () => 0,
  );
}
