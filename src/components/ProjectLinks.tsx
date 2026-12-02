import { useTranslations } from "next-intl";
import styles from "./ProjectLinks.module.css";

interface ProjectLinksProps {
  github?: string;
  kaggle?: string;
}

export function ProjectLinks({ github, kaggle }: ProjectLinksProps) {
  const t = useTranslations("ProjectPage");

  if (!github && !kaggle) {
    return null;
  }

  return (
    <section className={styles.wrapper}>
      <h2 className={styles.heading}>{t("linksHeading")}</h2>
      <ul role="list" className={styles.list}>
        {github ? (
          <li>
            <a href={github} target="_blank" rel="noopener noreferrer" className={styles.link}>
              {t("githubLink")}
            </a>
          </li>
        ) : null}
        {kaggle ? (
          <li>
            <a href={kaggle} target="_blank" rel="noopener noreferrer" className={styles.link}>
              {t("kaggleLink")}
            </a>
          </li>
        ) : null}
      </ul>
    </section>
  );
}
