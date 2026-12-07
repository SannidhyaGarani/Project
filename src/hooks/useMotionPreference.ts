"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

const STORAGE_KEY = "gmi-reduced-motion";
const STORAGE_EVENT = "gmi-reduced-motion-change";

function subscribeMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    mq.removeEventListener("change", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getMotionSnapshot(): boolean {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === "true") return true;
  if (saved === "false") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerSnapshot(): boolean {
  return false;
}

export function useMotionPreference() {
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    getMotionSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    document.documentElement.classList.toggle("reduced-motion", reducedMotion);
  }, [reducedMotion]);

  const toggleReducedMotion = useCallback(() => {
    const next = !getMotionSnapshot();
    window.localStorage.setItem(STORAGE_KEY, String(next));
    window.dispatchEvent(new Event(STORAGE_EVENT));
  }, []);

  return { reducedMotion, toggleReducedMotion };
}
