import React from "react";
import { useTranslations } from "next-intl";

import { RefreshIcon } from "@/assets/icons/RefreshIcon";
import styles from "./RefreshButton.module.css";

type RefreshButtonProps = {
  onClick: () => void;
};

export const RefreshButton = ({ onClick }: RefreshButtonProps) => {
  const t = useTranslations("RefreshButton");
  return (
    <button
      className={styles.button}
      onClick={onClick}
      aria-label={t("ariaLabel")}
      title={t("title")}
    >
      <RefreshIcon fill="rgb(255,255,255,0.6)" />
    </button>
  );
};
