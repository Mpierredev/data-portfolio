import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import styles from "./SiteHeader.module.css";

export async function SiteHeader() {
  const t = await getTranslations("Navigation");

  return (
    <header className={styles.header}>
      <a href="#main-content" className="visually-hidden skip-link">
        {t("skipToContent")}
      </a>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          Márcio Monteiro
        </Link>
        <div className={styles.controls}>
          <nav aria-label={t("primaryLabel")} className={styles.nav}>
            <ul className={styles.navList}>
              <li>
                <Link href="/" className={styles.navLink}>
                  {t("projects")}
                </Link>
              </li>
              <li>
                <Link href="/about" className={styles.navLink}>
                  {t("about")}
                </Link>
              </li>
            </ul>
          </nav>
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
