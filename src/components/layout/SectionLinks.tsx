"use client";

import { useIdInView } from "./useIdInView";

type Props = {
  links: readonly { id: string; label: string }[];
  /** Empty on the home page; elsewhere the home path the sections live on. */
  home: string;
};

/** Menu items for the home page's sections; the one being read is marked. */
export function SectionLinks({ links, home }: Props) {
  const current = useIdInView("main > div > section[id], main > section[id]");
  return links.map(({ id, label }) => (
    <li key={id} className="shrink-0">
      <a href={`${home}#${id}`} aria-current={!home && current === id ? "location" : undefined} className="nav-link">
        {label}
      </a>
    </li>
  ));
}
