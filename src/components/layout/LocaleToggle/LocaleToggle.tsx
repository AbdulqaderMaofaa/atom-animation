"use client";

import React from "react";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import styles from "./LocaleToggle.module.css";

export const LocaleToggle = () => {
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div className={styles.wrap} aria-label="Language">
      <Link
        href={pathname}
        locale="en"
        className={locale === "en" ? styles.active : styles.link}
        prefetch={false}
      >
        EN
      </Link>
      <span className={styles.sep} aria-hidden>
        |
      </span>
      <Link
        href={pathname}
        locale="ar"
        className={locale === "ar" ? styles.active : styles.link}
        prefetch={false}
      >
        AR
      </Link>
    </div>
  );
};
