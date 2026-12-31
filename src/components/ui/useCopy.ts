"use client";

import { useEffect, useRef, useState } from "react";

export type CopyState = "idle" | "copied" | "failed";

/** How long the confirmation or error stays before clearing. */
const RESET_AFTER_MS = 4000;

/** Copies text and reports the result; clearing it before each attempt lets repeat clicks re-announce. */
export function useCopy(): { state: CopyState; copy: (text: string) => Promise<void> } {
  const [state, setState] = useState<CopyState>("idle");
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const settle = (next: CopyState): void => {
    setState(next);
    resetTimer.current = window.setTimeout(() => setState("idle"), RESET_AFTER_MS);
  };

  const copy = async (text: string): Promise<void> => {
    window.clearTimeout(resetTimer.current);
    setState("idle");
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(text);
      settle("copied");
    } catch {
      // Insecure contexts and denied permissions land here; the message tells the visitor what to do.
      settle("failed");
    }
  };

  return { state, copy };
}
