import { useMemo, useSyncExternalStore } from "react";

const KEY = "opened";
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  return localStorage.getItem(KEY) ?? "[]";
}

function getServerSnapshot() {
  return "[]";
}

export function useOpened() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const opened: number[] = useMemo(() => {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }, [raw]);

  function markOpened(day: number) {
    if (opened.includes(day)) return;
    localStorage.setItem(KEY, JSON.stringify([...opened, day]));
    emit();
  }

  function reset() {
    localStorage.removeItem(KEY);
    emit();
  }

  return [opened, markOpened, reset] as const;
}
