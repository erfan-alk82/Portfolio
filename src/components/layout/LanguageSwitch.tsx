"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { idInView } from "@/lib/reading-position";

type Props = {
  target: Locale;
  label: string;
  hint: string;
  /** Path after the locale, e.g. "/case-studies/geoinsight"; empty on the home page. */
  path?: string;
};

function sectionInView(): string {
  const id = idInView("main section[id]");
  return id ? `#${id}` : "";
}

/** This page's own translation, from its hreflang link: an article's switch leads to the same article. */
function translatedPath(target: Locale): string | null {
  const link = document.querySelector<HTMLLinkElement>(
    `link[rel="alternate"][hreflang="${target}"]`,
  );
  return link ? new URL(link.href).pathname : null;
}

/**
 * Plain link to the other language, so it works without JavaScript.
 * With JavaScript it opens the same page and carries the visitor's current section across.
 */
export function LanguageSwitch({ target, label, hint, path = "" }: Props) {
  const router = useRouter();
  const href = `/${target}${path}`;

  // While the page is still gliding to the section in the URL, that section counts.
  // Once a scroll has ended, the one on screen does: the visitor may have moved on.
  const arriving = useRef(true);
  useEffect(() => {
    const onHashChange = (): void => {
      arriving.current = true;
    };
    const onScrollEnd = (): void => {
      arriving.current = false;
    };
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("scrollend", onScrollEnd);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("scrollend", onScrollEnd);
    };
  }, []);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    const section = (arriving.current && window.location.hash) || sectionInView();
    router.push(`${translatedPath(target) ?? href}${section}`);
  };

  return (
    <a
      href={href}
      hrefLang={target}
      title={hint}
      onClick={handleClick}
      data-testid="language-switch"
      className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-ink/25 px-3 text-sm font-semibold text-ink press hover:border-signal hover:text-signal-deep"
    >
      <Languages aria-hidden="true" className="size-4" strokeWidth={1.75} />
      <span lang={target}>{label}</span>
    </a>
  );
}
