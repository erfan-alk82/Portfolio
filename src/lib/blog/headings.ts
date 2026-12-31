import type { Heading, Root } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { toString } from "mdast-util-to-string";
import { plainText } from "@/lib/rich";

export interface PostHeading {
  id: string;
  /** May contain [[term]] markers. */
  text: string;
  depth: number;
}

/** Ids the page itself uses. */
const RESERVED = ["main", "top", "post-contents", "more-posts"];

/** "What it does" → "what-it-does". Persian letters stay, so the link still says where it goes. */
function slugOf(text: string): string {
  const slug = plainText(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "section";
}

/** Every top-level heading with a unique id, in order. */
function headingsWithIds(tree: Root): { node: Heading; heading: PostHeading }[] {
  const used = new Set(RESERVED);
  return tree.children
    .filter((node): node is Heading => node.type === "heading")
    .map((node) => {
      const text = toString(node);
      const slug = slugOf(text);
      let id = slug;
      for (let n = 2; used.has(id); n += 1) id = `${slug}-${n}`;
      used.add(id);
      return { node, heading: { id, text, depth: node.depth } };
    });
}

/** Remark plugin: gives headings the ids that postSections() lists. Must run before remarkRichTerms. */
export function remarkHeadingIds() {
  return (tree: Root): void => {
    for (const { node, heading } of headingsWithIds(tree)) {
      node.data = { ...node.data, hProperties: { id: heading.id } };
    }
  };
}

/** The main sections of a post: its headings of the highest level used. */
export function postSections(source: string): PostHeading[] {
  const headings = headingsWithIds(fromMarkdown(source)).map(({ heading }) => heading);
  const top = Math.min(...headings.map(({ depth }) => depth));
  return headings.filter(({ depth }) => depth === top);
}
