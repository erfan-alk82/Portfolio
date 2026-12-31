import { THEME_STORAGE_KEY, readStoredTheme, type Theme } from "./theme";

/** The choice made in this tab, for browsers that block storage. */
let chosenHere: Theme | null = null;

/** The visitor's saved theme, or null to follow the system. */
export function savedTheme(): Theme | null {
  try {
    return readStoredTheme(localStorage.getItem(THEME_STORAGE_KEY)) ?? chosenHere;
  } catch {
    return chosenHere;
  }
}

/** Puts a theme on <html>; null hands the decision back to the system preference. */
export function applyTheme(theme: Theme | null): void {
  chosenHere = theme;
  if (theme) document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
}

export function saveTheme(theme: Theme): void {
  applyTheme(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked (private mode): the theme still applies until the page is reloaded.
  }
}

/** Runs a theme change behind a short cross-fade of the whole page, where the browser supports it. */
export function withThemeFade(change: () => void): void {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    change();
    return;
  }
  const root = document.documentElement;
  // The header normally sits out page transitions; globals.css lets it fade along while this is set.
  root.dataset.themeFade = "";
  void document.startViewTransition(change).finished.finally(() => delete root.dataset.themeFade);
}
