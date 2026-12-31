"use client";

import type { PostHeading } from "@/lib/blog/headings";
import { Rich } from "@/components/ui/Rich";
import { useIdInView } from "@/components/layout/useIdInView";

type Props = {
  title: string;
  sections: readonly PostHeading[];
};

/** "On this page": stays beside a long article on wide screens and marks the section being read. */
export function PostContents({ title, sections }: Props) {
  // Only the listed headings, so a section stays marked while its sub-sections are read.
  const current = useIdInView(sections.map(({ id }) => `.post-body > [id="${id}"]`).join());
  return (
    <nav aria-labelledby="post-contents" className="sticky top-[calc(var(--header-height)+2.5rem)]">
      <h2 id="post-contents" className="text-sm font-semibold text-contour-strong">
        {title}
      </h2>
      <ol className="mt-3 border-s border-rule">
        {sections.map(({ id, text }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={current === id ? "location" : undefined} className="contents-link">
              <Rich text={text} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
