"use client";

import { useRef, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import type { BlogCopy } from "@/content";
import { useCopy } from "@/components/ui/useCopy";

type Props = {
  /** The language named after the opening fence, e.g. "bash". */
  language?: string;
  labels: BlogCopy["code"];
  children: ReactNode;
};

/** A fenced code block with its language and a copy button above the code, never on top of it. */
export function CodeBlock({ language, labels, children }: Props) {
  const code = useRef<HTMLPreElement>(null);
  const { state, copy } = useCopy();
  const Icon = state === "copied" ? Check : Copy;
  const message = state === "copied" ? labels.copied : state === "failed" ? labels.copyFailed : "";

  return (
    <div className="code-block">
      <div className="flex items-center justify-between gap-3 border-b border-rule ps-5 pe-1 text-sm text-ink-soft">
        <bdi dir="ltr" lang="en">
          {language}
        </bdi>
        <span className="flex items-center gap-2">
          <span role="status">{message}</span>
          <button
            type="button"
            onClick={() => copy(code.current?.textContent?.trimEnd() ?? "")}
            aria-label={labels.copy}
            title={labels.copy}
            className="press inline-flex size-11 items-center justify-center text-ink-soft transition-colors duration-150 hover:text-signal-deep"
          >
            <Icon aria-hidden="true" className={`size-4 ${state === "copied" ? "text-vegetation" : ""}`} strokeWidth={1.75} />
          </button>
        </span>
      </div>
      {/* Long lines scroll sideways, so the block must be reachable by keyboard. */}
      <pre ref={code} dir="ltr" tabIndex={0}>
        {children}
      </pre>
    </div>
  );
}
