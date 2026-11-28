import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import styles from "./not-found.module.css";

export default async function LocalizedNotFoundPage() {
  const t = await getTranslations("NotFound");

  return (
    <main className={styles.main}>
      <section className={styles.content}>
        <h1 id="main-content" tabIndex={-1} className={styles.title}>
          {t("heading")}
        </h1>
        <p className={styles.message}>{t("message")}</p>
        <Link href="/" className={styles.link}>
          {t("backHome")}
        </Link>
      </section>
    </main>
  );
}
