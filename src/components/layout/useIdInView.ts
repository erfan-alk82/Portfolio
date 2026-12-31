"use client";

import { useSyncExternalStore } from "react";
import { idInView } from "@/lib/reading-position";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

/** Follows the visitor down the page: the id of the matching element being read, or null above the first. */
export function useIdInView(selector: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => idInView(selector),
    () => null,
  );
}
