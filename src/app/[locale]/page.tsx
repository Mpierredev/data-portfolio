import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { loadAllProjects } from "@/content-loader";
import { isLocale } from "@/domain";
import styles from "./page.module.css";

interface HomePageProps {
  params: Promise<{ locale: string }>;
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
    <div className={styles.container}>
      <header className={styles.header}>
        <LanguageSwitcher />
      </header>
      <main className={styles.main}>
        <h1 className={styles.title}>{t("title")}</h1>
        <p className={styles.subtitle}>{t("subtitle")}</p>
        <section aria-labelledby="projects-heading" className={styles.section}>
          <h2 id="projects-heading" className={styles.sectionTitle}>
            {t("projectsHeading")}
          </h2>
          {projects.length === 0 ? (
            <p className={styles.empty}>{t("emptyState")}</p>
          ) : (
            <ul className={styles.list}>
              {projects.map((project) => {
                const text = project.texts[locale];
                return (
                  <li key={project.meta.slug} className={styles.card}>
                    <div className={styles.cardHeader}>
                      <h3 className={styles.cardTitle}>{text.title}</h3>
                      {project.meta.isExample ? (
                        <span className={styles.badge}>{t("exampleBadge")}</span>
                      ) : null}
                    </div>
                    <p className={styles.cardSummary}>{text.summary60}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
