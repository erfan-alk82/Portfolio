"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import {
  THEME_STORAGE_KEY,
  nextTheme,
  readStoredTheme,
  resolveTheme,
  type Theme,
} from "@/lib/theme";
import { applyTheme, saveTheme, savedTheme, withThemeFade } from "@/lib/theme-client";

type Props = {
  label: string;
};

const DARK_QUERY = "(prefers-color-scheme: dark)";
const CHANGE_EVENT = "themechange";

function currentTheme(): Theme {
  const applied = readStoredTheme(
    document.documentElement.dataset.theme ?? null,
  );
  return resolveTheme(
    applied ?? savedTheme(),
    window.matchMedia(DARK_QUERY).matches,
  );
}

/** A choice made in another open tab applies here too. */
function syncFromOtherTab(event: StorageEvent): void {
  if (event.key !== THEME_STORAGE_KEY) return;
  applyTheme(readStoredTheme(event.newValue));
}

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(DARK_QUERY);
  const onStorage = (event: StorageEvent): void => {
    syncFromOtherTab(event);
    onChange();
  };
  media.addEventListener("change", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Day map ↔ Night map. The choice is remembered on this device; without one the system decides. */
export function ThemeToggle({ label }: Props) {
  // The server cannot know the visitor's theme; "light" is only used until hydration.
  const theme = useSyncExternalStore(
    subscribe,
    currentTheme,
    () => "light" as Theme,
  );

  const handleClick = (): void => {
    withThemeFade(() => {
      saveTheme(nextTheme(currentTheme()));
      window.dispatchEvent(new Event(CHANGE_EVENT));
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      aria-pressed={theme === "dark"}
      title={label}
      data-testid="theme-toggle"
      className="inline-flex size-11 items-center justify-center rounded-sm border border-ink/25 text-ink press hover:border-signal hover:text-signal-deep"
    >
      {theme === "dark" ? (
        <Sun aria-hidden="true" className="size-4" strokeWidth={1.75} />
      ) : (
        <Moon aria-hidden="true" className="size-4" strokeWidth={1.75} />
      )}
    </button>
  );
}
