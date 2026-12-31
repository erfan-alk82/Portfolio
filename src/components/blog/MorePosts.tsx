import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { SiteCopy } from "@/content";
import type { Locale } from "@/i18n/config";
import { postPath } from "@/lib/blog/seo";
import { listPublished } from "@/server/blog/queries";
import { FORWARD } from "@/components/layout/PageTransition";
import { Rich } from "@/components/ui/Rich";
import { PostDates } from "./PostDates";

const LIMIT = 3;

type Props = {
  locale: Locale;
  copy: SiteCopy;
  /** The article being read. */
  slug: string;
};

/** The newest other articles, so the end of one leads to the next. Renders nothing when there are none. */
export async function MorePosts({ locale, copy, slug }: Props) {
  const { items } = await listPublished();
  const others = items.filter((item) => item.locale === locale && item.slug !== slug).slice(0, LIMIT);
  if (others.length === 0) return null;
  return (
    <section aria-labelledby="more-posts" className="mt-20 border-t border-ink pt-10">
      <h2 id="more-posts" className="text-2xl font-bold text-ink">
        {copy.blog.more}
      </h2>
      <ul className="mt-6 grid gap-x-12 md:grid-cols-3">
        {others.map((item) => (
          <li key={item.slug} className="group relative flex flex-col gap-2 border-t border-rule py-6">
            <PostDates locale={locale} copy={copy.blog} publishedAt={item.publishedAt} />
            <h3 className="text-xl font-bold text-ink">
              <Link
                href={postPath(locale, item.slug)}
                transitionTypes={FORWARD}
                className="transition-colors duration-150 after:absolute after:inset-0 group-hover:text-signal-deep"
              >
                <Rich text={item.title} />
              </Link>
            </h3>
            <ArrowRight aria-hidden="true" className="arrow-forward mt-auto size-5 text-ink-soft rtl:rotate-180" strokeWidth={1.75} />
          </li>
        ))}
      </ul>
    </section>
  );
}
