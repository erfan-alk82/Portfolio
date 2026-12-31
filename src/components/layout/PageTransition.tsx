import { ViewTransition, type ReactNode } from "react";

/** Link types that say which way a navigation goes; anything else cross-fades. */
export const FORWARD = ["nav-forward"];
export const BACK = ["nav-back"];

const MOTION = { "nav-forward": "page-forward", "nav-back": "page-back", default: "page-fade" };

/** Wraps a page's <main>, so pages change with a short transition where the browser supports it. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={MOTION} exit={MOTION} default="none">
      {children}
    </ViewTransition>
  );
}
