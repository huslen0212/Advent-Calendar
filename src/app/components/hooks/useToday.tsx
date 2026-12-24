import { useSyncExternalStore } from "react";

// Бүх нүдийг түр түгжихэд 24 гэж тавь. Огноогоор автоматаар нээх бол null болго.
// const FORCE_DAY: number | null = 24;

const FORCE_DAY: number | null = 31;

const subscribe = () => () => {};

export function useTodayISO() {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (FORCE_DAY !== null) {
        const year = new Date().getFullYear();
        return `${year}-12-${String(FORCE_DAY).padStart(2, "0")}`;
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
      return t.getMonth() === 11 ? t.getDate() : 0;
    },
    () => 0,
  );
}
