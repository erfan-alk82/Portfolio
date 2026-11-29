import Link from "next/link";
import type { SiteCopy } from "@/content";
import type { Locale } from "@/i18n/config";
import { Rich } from "@/components/ui/Rich";

type Props = {
  locale: Locale;
  copy: SiteCopy;
};

/** The blog index while the blog is switched off: an unsurveyed area on the map. */
export function ComingSoon({ locale, copy }: Props) {
  const { comingSoon } = copy.blog;
  return (
    <div className="border border-ink p-1.5" data-testid="blog-coming-soon">
      <div className="graticule flex flex-col items-start gap-6 border border-dashed border-contour-strong/60 bg-paper px-5 py-12 sm:px-10 sm:py-16 lg:px-16 lg:py-24">
        <p className="inline-flex items-center gap-2.5 rounded-sm border border-signal/50 px-3 py-1.5 text-sm font-semibold text-signal-deep">
          <span aria-hidden="true" className="size-2 rounded-full bg-signal" />
          {comingSoon.badge}
        </p>
        <h1 className="display text-section font-extrabold text-ink">{comingSoon.title}</h1>
        <p className="measure text-lg text-ink-soft">
          <Rich text={comingSoon.body} />
        </p>
        <Link
          href={`/${locale}`}
          className="inline-flex min-h-12 items-center rounded-sm bg-ink px-6 font-semibold text-paper transition-colors duration-150 hover:bg-signal-deep"
        >
          {copy.notFound.action}
        </Link>
      </div>
    </div>
  );
}
