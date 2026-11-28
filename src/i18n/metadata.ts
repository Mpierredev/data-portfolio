import type { Metadata } from "next";
import { DEFAULT_LOCALE, type Locale } from "@/domain";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://marcio-monteiro.vercel.app";

export function buildLocalizedPath(locale: Locale, pathname = ""): string {
  const normalized = pathname.startsWith("/") || pathname === "" ? pathname : `/${pathname}`;
  return `/${locale}${normalized}`;
}

export function buildAlternates(locale: Locale, pathname = ""): Metadata["alternates"] {
  return {
    canonical: buildLocalizedPath(locale, pathname),
    languages: {
      pt: buildLocalizedPath("pt", pathname),
      en: buildLocalizedPath("en", pathname),
      "x-default": buildLocalizedPath(DEFAULT_LOCALE, pathname),
    },
  };
}

export interface OpenGraphInput {
  locale: Locale;
  siteName: string;
  title: string;
  description: string;
  pathname?: string;
  imageUrl?: string;
  imageAlt?: string;
}

export function buildOpenGraph({
  locale,
  siteName,
  title,
  description,
  pathname = "",
  imageUrl,
  imageAlt,
}: OpenGraphInput): Metadata["openGraph"] {
  const ogLocale = locale === "pt" ? "pt_BR" : "en_US";
  const alternateLocale = locale === "pt" ? ["en_US"] : ["pt_BR"];

  return {
    type: "website",
    locale: ogLocale,
    alternateLocale,
    siteName,
    title,
    description,
    url: buildLocalizedPath(locale, pathname),
    ...(imageUrl
      ? {
          images: [{ url: imageUrl, alt: imageAlt ?? title }],
        }
      : {}),
  };
}
