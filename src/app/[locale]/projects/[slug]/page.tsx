import type { Metadata } from "next";
import Image from "next/image";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EmbedFrame } from "@/components/EmbedFrame";
import { MdxContent } from "@/components/MdxContent";
import { ProjectLinks } from "@/components/ProjectLinks";
import { loadAllProjects, loadProjectBySlug } from "@/content-loader";
import { LOCALES, getProjectCoverPath, isLocale } from "@/domain";
import { buildAlternates, buildOpenGraph } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import styles from "./page.module.css";

interface ProjectPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  const projects = loadAllProjects();
  return LOCALES.flatMap((locale) =>
    projects.map((project) => ({ locale, slug: project.meta.slug })),
  );
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  const project = loadProjectBySlug(slug);
  if (!project) {
    return {};
  }

  const tMeta = await getTranslations({ locale, namespace: "Metadata" });
  const tProject = await getTranslations({ locale, namespace: "ProjectPage" });
  const text = project.texts[locale];
  const fullTitle = `${text.title} | ${tMeta("siteName")}`;
  const pathname = `/projects/${slug}`;

  return {
    title: fullTitle,
    description: text.summary60,
    alternates: buildAlternates(locale, pathname),
    openGraph: buildOpenGraph({
      locale,
      siteName: tMeta("siteName"),
      title: fullTitle,
      description: text.summary60,
      pathname,
      imageUrl: getProjectCoverPath(project.meta),
      imageAlt: tProject("coverAlt", { title: text.title }),
    }),
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const project = loadProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "ProjectPage" });
  const format = await getFormatter({ locale });
  const text = project.texts[locale];
  const coverSrc = getProjectCoverPath(project.meta);
  const coverAlt = t("coverAlt", { title: text.title });
  const formattedDate = format.dateTime(new Date(`${project.meta.date}T00:00:00Z`), {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

  return (
    <main className={styles.main}>
      <article className={styles.article}>
        <div className={styles.proseColumn}>
          <Link href="/" className={styles.backLink}>
            {t("backToProjects")}
          </Link>

          <header className={styles.header}>
            <time dateTime={project.meta.date} className={styles.date}>
              {formattedDate}
            </time>
            {project.meta.isExample ? (
              <p className={styles.exampleNotice}>{t("exampleNotice")}</p>
            ) : null}
            <h1 id="main-content" tabIndex={-1} className={styles.title}>
              {text.title}
            </h1>
            <div className={styles.taxonomy}>
              {project.meta.stack.length > 0 ? (
                <ul role="list" aria-label={t("stackLabel")} className={styles.chipList}>
                  {project.meta.stack.map((item) => (
                    <li key={item} className={styles.stackChip}>
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
              <ul role="list" aria-label={t("tagsLabel")} className={styles.chipList}>
                {project.meta.tags.map((tag) => (
                  <li key={tag} className={styles.tagChip}>
                    #{tag}
                  </li>
                ))}
              </ul>
            </div>
          </header>

          <section className={styles.summaryBox}>
            <h2 className={styles.summaryHeading}>{t("summaryHeading")}</h2>
            <p className={styles.summaryText}>{text.summary60}</p>
          </section>
        </div>

        <div className={styles.mediaColumn}>
          {project.meta.embed ? (
            <EmbedFrame
              embed={project.meta.embed}
              title={text.title}
              coverSrc={coverSrc}
              coverAlt={coverAlt}
            />
          ) : (
            <Image
              unoptimized
              src={coverSrc}
              alt={coverAlt}
              width={800}
              height={450}
              fetchPriority="high"
              loading="eager"
              className={styles.cover}
            />
          )}
        </div>

        <div className={styles.proseColumn}>
          <ProjectLinks github={project.meta.github} kaggle={project.meta.kaggle} />
          <MdxContent source={text.body} />
        </div>
      </article>
    </main>
  );
}
