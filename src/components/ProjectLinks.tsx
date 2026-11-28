import { useTranslations } from "next-intl";
import type { Embed } from "@/domain";
import styles from "./ProjectLinks.module.css";

interface ProjectLinksProps {
  github?: string;
  kaggle?: string;
  embed?: Embed;
}

function getExternalEmbedUrl(embed?: Embed): string | undefined {
  if (!embed || embed.kind === "html") {
    return undefined;
  }
  return embed.url;
}

export function ProjectLinks({ github, kaggle, embed }: ProjectLinksProps) {
  const t = useTranslations("ProjectPage");
  const externalEmbedUrl = getExternalEmbedUrl(embed);

  if (!github && !kaggle && !externalEmbedUrl) {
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
        {externalEmbedUrl ? (
          <li>
            <a
              href={externalEmbedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
            >
              {t("externalDemoLink")}
            </a>
          </li>
        ) : null}
      </ul>
    </section>
  );
}
