import { useSyncExternalStore } from "react";

// Туршихдаа 24 гэж тавина. Дууссаны дараа null болго.
const FORCE_DAY: number | null = null;

const subscribe = () => () => {};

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
