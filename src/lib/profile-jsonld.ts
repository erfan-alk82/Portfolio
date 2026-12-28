import { getCopy, jobs, languages, profile } from "@/content";
import { locales, type Locale } from "@/i18n/config";
import { plainText } from "@/lib/rich";

const LOCALITY: Record<Locale, string> = { fa: "تهران", en: "Tehran" };

const KNOWS_ABOUT = ["Multi-agent systems", "Large language models", "Model Context Protocol", "Python", "ASP.NET Core", "C#", "React", "Next.js", "Microservices", "Kafka", "Elasticsearch", "GIS"];

/**
 * Structured data for a home page: the WebSite (its name is what search engines
 * show as the site name) and a ProfilePage about one Person. Both language
 * versions share the WebSite and Person @ids, so they merge into one entity each.
 */
export function profileJsonLd(base: URL, locale: Locale): Record<string, unknown> {
  const copy = getCopy(locale);
  const other = getCopy(locale === "fa" ? "en" : "fa");
  const current = jobs.find((job) => job.end === null);
  const pageUrl = new URL(`/${locale}`, base).href;
  const websiteId = new URL("/#website", base).href;
  const personId = new URL("/#person", base).href;

  const website = {
    "@type": "WebSite",
    "@id": websiteId,
    url: new URL("/", base).href,
    name: copy.meta.siteName,
    alternateName: other.meta.siteName,
    inLanguage: [...locales],
    publisher: { "@id": personId },
  };

  const page = {
    "@type": "ProfilePage",
    "@id": `${pageUrl}#profile`,
    url: pageUrl,
    inLanguage: locale,
    name: copy.meta.title,
    isPartOf: { "@id": websiteId },
    mainEntity: {
      "@type": "Person",
      "@id": personId,
      name: copy.hero.name,
      alternateName: other.hero.name,
      jobTitle: plainText(copy.hero.role),
      description: copy.meta.description,
      url: pageUrl,
      image: new URL(`/og/${locale}.png`, base).href,
      email: profile.email,
      telephone: profile.phone.tel,
      address: { "@type": "PostalAddress", addressLocality: LOCALITY[locale], addressCountry: "IR" },
      worksFor: current ? { "@type": "Organization", name: current.company } : undefined,
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: copy.education.institution,
        alternateName: other.education.institution,
      },
      knowsAbout: KNOWS_ABOUT,
      knowsLanguage: languages.map((language) => ({
        "@type": "Language",
        name: copy.about.languages.names[language.code],
        alternateName: language.code,
      })),
      sameAs: Object.values(profile.social).map((s) => s.url),
    },
  };

  return { "@context": "https://schema.org", "@graph": [website, page] };
}
