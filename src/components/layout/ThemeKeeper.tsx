"use client";

import { useLayoutEffect } from "react";
import type { Locale } from "@/i18n/config";
import { applyTheme, savedTheme } from "@/lib/theme-client";

type Props = {
  locale: Locale;
};

/**
 * Changing language swaps the root layout, and React then rebuilds <html>
 * without the data-theme the boot script had set (inline scripts only run on a
 * full page load). This puts the saved theme back before the browser paints.
 */
export function ThemeKeeper({ locale }: Props) {
  useLayoutEffect(() => {
    applyTheme(savedTheme());
  }, [locale]);
  return null;
}
