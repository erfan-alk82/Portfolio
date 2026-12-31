import { describe, expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MarkdownBody } from "@/components/blog/MarkdownBody";
import { postSections } from "@/lib/blog/headings";

const ids = (source: string): string[] => postSections(source).map(({ id }) => id);

describe("postSections", () => {
  test("lists only the highest heading level in use", () => {
    expect(ids("# One\n\n## Detail\n\n# Two")).toEqual(["one", "two"]);
    expect(ids("## One\n\n### Detail")).toEqual(["one"]);
  });

  test("keeps Persian letters and drops term markers from ids", () => {
    expect(postSections("# نصب [[TinyASR.js]] در پروژه؟")).toEqual([
      { id: "نصب-tinyasr-js-در-پروژه", text: "نصب [[TinyASR.js]] در پروژه؟", depth: 1 },
    ]);
  });

  test("never repeats an id or takes one the page uses", () => {
    expect(ids("# Try it\n\n# Try it\n\n# Top\n\n# !!!")).toEqual(["try-it", "try-it-2", "top-2", "section"]);
  });

  test("is empty for a post without headings", () => {
    expect(postSections("Just text.")).toEqual([]);
  });

  test("every listed id exists in the rendered article", () => {
    const source = "# نصب [[npm]]\n\ntext\n\n# Try `it` **now**\n\n# Try it now";
    const html = renderToStaticMarkup(<MarkdownBody source={source} />);
    for (const id of ids(source)) expect(html).toContain(`<h2 id="${id}">`);
  });
});

describe("code blocks", () => {
  const labels = { copy: "Copy code", copied: "Copied", copyFailed: "Failed" };
  const source = "```bash\nnpm i\n```";

  test("show their language and a copy button when labels are given", () => {
    const html = renderToStaticMarkup(<MarkdownBody source={source} codeLabels={labels} />);
    expect(html).toContain('<bdi dir="ltr" lang="en">bash</bdi>');
    expect(html).toContain('aria-label="Copy code"');
    expect(html).toMatch(/<pre dir="ltr" tabindex="0"><code class="language-bash">npm i/);
  });

  test("stay plain in the admin preview", () => {
    expect(renderToStaticMarkup(<MarkdownBody source={source} />)).not.toContain("<button");
  });
});
