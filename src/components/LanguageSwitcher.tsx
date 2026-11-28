"use client";

import { useLocale, useTranslations } from "next-intl";
import { LOCALES } from "@/domain";
import { Link, usePathname } from "@/i18n/navigation";
import styles from "./LanguageSwitcher.module.css";

export function LanguageSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("LanguageSwitcher");

  return (
    <nav aria-label={t("label")} className={styles.nav}>
      <ul className={styles.list}>
        {LOCALES.map((locale) => {
          const isCurrent = locale === activeLocale;
          return (
            <li key={locale}>
              <Link
                href={pathname}
                locale={locale}
                hrefLang={locale}
                lang={locale}
                aria-current={isCurrent ? "page" : undefined}
                className={isCurrent ? styles.activeLink : styles.link}
              >
                {t(`locales.${locale}`)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
