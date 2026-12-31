"use client";

import { Check, Copy } from "lucide-react";
import { useCopy } from "@/components/ui/useCopy";

type Props = {
  email: string;
  labels: { copy: string; copied: string; copyFailed: string };
};

/**
 * The button label stays constant; the result is announced once through the
 * status region.
 */
export function CopyEmailButton({ email, labels }: Props) {
  const { state, copy } = useCopy();

  const message =
    state === "copied"
      ? labels.copied
      : state === "failed"
        ? labels.copyFailed
        : "";

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => copy(email)}
        data-testid="copy-email"
        className="inline-flex min-h-12 items-center gap-2 rounded-sm bg-on-band px-5 font-semibold text-band press hover:bg-signal-light"
      >
        {state === "copied" ? (
          <Check
            aria-hidden="true"
            className="size-4 text-vegetation"
            strokeWidth={2.25}
          />
        ) : (
          <Copy aria-hidden="true" className="size-4" strokeWidth={1.75} />
        )}
        {labels.copy}
      </button>
      <p role="status" className="min-h-6 text-sm text-on-band/80">
        {message}
      </p>
    </div>
  );
}
