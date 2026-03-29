"use client";

import React from "react";
import { useTranslations } from "next-intl";

import styles from "./GithubLink.module.css";
import { GitHubIcon } from "@/assets/icons/GithubIcon";

export const GitHubLink = () => {
  const t = useTranslations("GithubLink");
  return (
    <a
      href="https://github.com/matt765/atom-animation"
      target="_blank"
      rel="noopener noreferrer"
      className={styles.githubLink}
      aria-label={t("ariaLabel")}
      title={t("title")}
    >
      <GitHubIcon size={25} />
    </a>
  );
};
