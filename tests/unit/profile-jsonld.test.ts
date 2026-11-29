import { describe, expect, test } from "vitest";
import { profileJsonLd } from "@/lib/profile-jsonld";

const base = new URL("https://example.com");

function nodes(locale: "fa" | "en") {
  const graph = profileJsonLd(base, locale)["@graph"] as Record<string, unknown>[];
  return {
    website: graph.find((node) => node["@type"] === "WebSite") as Record<string, unknown>,
    page: graph.find((node) => node["@type"] === "ProfilePage") as Record<string, unknown> & {
      mainEntity: Record<string, unknown>;
    },
  };
}

describe("profileJsonLd", () => {
  test("names the website at the domain root, so search results can show its name", () => {
    const { website } = nodes("en");
    expect(website).toMatchObject({
      "@id": "https://example.com/#website",
      url: "https://example.com/",
      name: "Erfan Alikhani",
      alternateName: "عرفان علیخانی",
      publisher: { "@id": "https://example.com/#person" },
    });
  });

  test("both languages share one website and one person", () => {
    const fa = nodes("fa");
    const en = nodes("en");
    expect(fa.website["@id"]).toBe(en.website["@id"]);
    expect(fa.page.mainEntity["@id"]).toBe(en.page.mainEntity["@id"]);
    expect(fa.page.url).toBe("https://example.com/fa");
    expect(fa.page.isPartOf).toEqual({ "@id": "https://example.com/#website" });
  });

  test("lists the spoken languages in the page's language", () => {
    expect(nodes("en").page.mainEntity.knowsLanguage).toEqual([
      { "@type": "Language", name: "Persian", alternateName: "fa" },
      { "@type": "Language", name: "English", alternateName: "en" },
    ]);
    expect(nodes("fa").page.mainEntity.knowsLanguage).toMatchObject([{ name: "فارسی" }, { name: "انگلیسی" }]);
  });

  test("states only facts from the content", () => {
    const person = nodes("en").page.mainEntity;
    expect(person).toMatchObject({ name: "Erfan Alikhani", worksFor: { name: "Sisootech" }, telephone: "+989365833763" });
    expect(person.sameAs).toContain("https://github.com/erfan-alk82");
  });
});
