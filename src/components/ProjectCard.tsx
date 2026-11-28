import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { getProjectCoverPath, type Locale, type Project } from "@/domain";
import { Link } from "@/i18n/navigation";
import styles from "./ProjectCard.module.css";

interface ProjectCardProps {
  project: Project;
  locale: Locale;
  isPriority?: boolean;
}

export function ProjectCard({ project, locale, isPriority = false }: ProjectCardProps) {
  const t = useTranslations("HomePage");
  const format = useFormatter();
  const text = project.texts[locale];
  const formattedDate = format.dateTime(new Date(`${project.meta.date}T00:00:00Z`), {
    year: "numeric",
    month: "short",
    timeZone: "UTC",
  });

  return (
    <article className={styles.card}>
      <Image
        unoptimized
        src={getProjectCoverPath(project.meta)}
        alt={t("coverAlt", { title: text.title })}
        width={800}
        height={450}
        fetchPriority={isPriority ? "high" : undefined}
        loading={isPriority ? "eager" : "lazy"}
        className={styles.cover}
      />
      <header className={styles.header}>
        <div className={styles.metaRow}>
          <time dateTime={project.meta.date} className={styles.date}>
            {formattedDate}
          </time>
          {project.meta.isExample ? (
            <span className={styles.badge}>{t("exampleBadge")}</span>
          ) : null}
        </div>
        <h3 className={styles.title}>
          <Link href={`/projects/${project.meta.slug}`} className={styles.cardLink}>
            {text.title}
          </Link>
        </h3>
      </header>
      <div className={styles.content}>
        <p className={styles.summary}>{text.summary60}</p>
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
    </article>
  );
}
