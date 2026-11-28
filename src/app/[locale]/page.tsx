import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ProjectCard } from "@/components/ProjectCard";
import { loadAllProjects } from "@/content-loader";
import { isLocale } from "@/domain";
import { buildAlternates, buildOpenGraph } from "@/i18n/metadata";
import styles from "./page.module.css";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  const tMeta = await getTranslations({ locale, namespace: "Metadata" });
  const title = tMeta("title");
  const description = tMeta("description");

  return {
    title,
    description,
    alternates: buildAlternates(locale),
    openGraph: buildOpenGraph({
      locale,
      siteName: tMeta("siteName"),
      title,
      description,
    }),
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "HomePage" });
  const projects = loadAllProjects();

  return (
    <main className={styles.main}>
      <section className={styles.intro}>
        <h1 id="main-content" tabIndex={-1} className={styles.title}>
          {t("title")}
        </h1>
        <p className={styles.subtitle}>{t("subtitle")}</p>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t("projectsHeading")}</h2>
        {projects.length === 0 ? (
          <p className={styles.empty}>{t("emptyState")}</p>
        ) : (
          <ul role="list" className={styles.grid}>
            {projects.map((project, index) => (
              <li key={project.meta.slug}>
                <ProjectCard project={project} locale={locale} isPriority={index === 0} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
