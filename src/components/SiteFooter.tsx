import { getTranslations } from "next-intl/server";
import styles from "./SiteFooter.module.css";

const GITHUB_PROFILE_URL = "https://github.com/Mpierredev";

export async function SiteFooter() {
  const t = await getTranslations("Footer");

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.identity}>
          <strong>{t("rights")}</strong> — {t("role")}
        </p>
        <a
          href={GITHUB_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
        >
          {t("githubLabel")}
        </a>
      </div>
    </footer>
  );
}
