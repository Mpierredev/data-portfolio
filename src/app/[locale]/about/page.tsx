import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isLocale } from "@/domain";
import { buildAlternates, buildOpenGraph } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import styles from "./page.module.css";

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  const tMeta = await getTranslations({ locale, namespace: "Metadata" });
  const tAbout = await getTranslations({ locale, namespace: "AboutPage" });
  const fullTitle = `${tAbout("title")} | ${tMeta("siteName")}`;
  const description = tAbout("description");

  return {
    title: fullTitle,
    description,
    alternates: buildAlternates(locale, "/about"),
    openGraph: buildOpenGraph({
      locale,
      siteName: tMeta("siteName"),
      title: fullTitle,
      description,
      pathname: "/about",
    }),
  };
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "AboutPage" });

  return (
    <main className={styles.main}>
      <section className={styles.content}>
        <h1 id="main-content" tabIndex={-1} className={styles.title}>
          {t("title")}
        </h1>
        <p className={styles.lead}>{t("intro")}</p>
        <p className={styles.note}>{t("preparationNote")}</p>
        <Link href="/" className={styles.link}>
          {t("backHome")}
        </Link>
      </section>
    </main>
  );
}
