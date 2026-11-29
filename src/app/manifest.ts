import type { MetadataRoute } from "next";
import { getCopy } from "@/content";
import { defaultLocale, directionOf } from "@/i18n/config";

/** Web app manifest in the default language; "/" then opens the visitor's own language. */
export default function manifest(): MetadataRoute.Manifest {
  const { meta } = getCopy(defaultLocale);
  return {
    name: meta.siteName,
    short_name: meta.siteName,
    description: meta.description,
    lang: defaultLocale,
    dir: directionOf(defaultLocale),
    start_url: "/",
    display: "browser",
    background_color: "#e8ece6",
    theme_color: "#e8ece6",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
