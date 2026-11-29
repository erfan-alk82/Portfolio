import type { Locale } from "@/i18n/config";
import { profileJsonLd } from "@/lib/profile-jsonld";
import { siteUrl } from "@/lib/site";
import { JsonLd } from "@/components/ui/JsonLd";

type Props = {
  locale: Locale;
};

/** The home page's WebSite + ProfilePage graph (see lib/profile-jsonld.ts). */
export function PersonJsonLd({ locale }: Props) {
  return <JsonLd data={profileJsonLd(siteUrl, locale)} />;
}
