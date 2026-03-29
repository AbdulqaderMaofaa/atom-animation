"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./ElementModalMobile.module.css";
import { ExtendedElementConfig } from "@/store/appStore";
import { formatValueWithUnit, formatIonCharge } from "@/utils/elementUtils";
import { useLocale, useTranslations } from "next-intl";
import {
  getElementDisplayName,
  getLocalizedStandardElementCopy,
  formatStateAtStp,
} from "@/lib/elementLocale";

interface ElementModalMobileProps {
  element: ExtendedElementConfig;
  onClose: () => void;
}

export const ElementModalMobile = ({
  element,
  onClose,
}: ElementModalMobileProps) => {
  const locale = useLocale();
  const t = useTranslations("ElementModal");
  const dn = (name: string) => getElementDisplayName(name, locale);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  const getTitle = () => {
    if (element.protons === 0) {
      if (
        element.neutrons > 0 &&
        element.electrons > 0 &&
        element.protons === 0
      )
        return t("title.nonAtomicMatter");
      if (element.neutrons > 0 && element.electrons === 0)
        return t("title.freeNeutrons");
      if (element.electrons > 0 && element.neutrons === 0)
        return t("title.freeElectrons");
      if (
        element.electrons === 0 &&
        element.neutrons === 0 &&
        element.protons === 0
      )
        return t("title.emptySpace");
    }
    if (element.protons > 118) return t("title.customParticle");
    if (element.isIsotope && element.charge !== 0)
      return t("title.ionIsotope", {
        name: dn(element.name),
        mass: Math.round(element.atomicWeight),
      });
    if (element.isIsotope)
      return t("title.isotope", {
        name: dn(element.name),
        mass: Math.round(element.atomicWeight),
      });
    if (element.charge !== 0) return t("title.ion", { name: dn(element.name) });
    return getLocalizedStandardElementCopy(
      element.name,
      locale,
      element.title,
      element.description
    ).title;
  };

  const getDescription = () => {
    if (element.protons === 0) {
      if (
        element.neutrons > 0 &&
        element.electrons > 0 &&
        element.protons === 0
      )
        return t("desc.nonAtomicVisualization");
      if (element.neutrons > 0 && element.electrons === 0)
        return t("desc.freeNeutrons");
      if (element.electrons > 0 && element.neutrons === 0)
        return t("desc.freeElectrons");
    }

    if (
      element.protons === 0 &&
      element.neutrons === 0 &&
      element.electrons === 0
    ) {
      return t("desc.emptySpace");
    }

    if (element.neutrons > 0 && element.electrons > 0 && element.protons === 0)
      return t("desc.nonAtomicMatterShort");

    if (element.protons > 173) {
      return t("desc.beyond173");
    }

    if (element.protons > 118) {
      return t("desc.beyond118");
    }

    if (element.neutrons === 0 && element.protons > 1) {
      return t("desc.noNeutronsNucleus");
    }

    if (element.isIsotope && element.charge !== 0 && element.protons > 0) {
      const key =
        element.charge > 0 ? "desc.ionIsotopeLost" : "desc.ionIsotopeGained";
      return t(key, {
        name: dn(element.name),
        mass: Math.round(element.atomicWeight),
      });
    }

    if (element.isIsotope && element.protons > 0) {
      return t("desc.neutralIsotope", {
        name: dn(element.name),
        mass: Math.round(element.atomicWeight),
        protons: element.protons,
        neutrons: element.neutrons,
      });
    }

    if (element.charge !== 0 && element.protons > 0) {
      return t("desc.ion", { name: dn(element.name) });
    }

    return getLocalizedStandardElementCopy(
      element.name,
      locale,
      element.title,
      element.description
    ).description;
  };

  const meltingPointK = element.phaseTransitions.find(
    (pt) => pt.type === "melting"
  )?.temperature_K;
  const boilingPointK = element.phaseTransitions.find(
    (pt) => pt.type === "boiling"
  )?.temperature_K;
  const isCustomParticle =
    element.isIsotope || element.charge !== 0 || element.protons > 118;

  const stabilityClass =
    element.stabilityInfo.type === "stable" ? styles.stable : styles.unstable;

  const showStabilityIcon = [
    "island_of_stability",
    "deformed_stability_peninsula",
  ].includes(element.stabilityInfo.type);

  if (!isMounted) {
    return null;
  }

  const isDefaultElement =
    !element.isIsotope &&
    element.charge === 0 &&
    element.protons > 0 &&
    element.protons <= 118;

  let mainTitle: string;
  let subtitleText: string | null;

  if (isDefaultElement) {
    if (locale === "ar") {
      const localizedStandard = getLocalizedStandardElementCopy(
        element.name,
        locale,
        element.title,
        element.description
      );
      mainTitle = localizedStandard.title;
      subtitleText = null;
    } else {
      const parts = element.title.split(" - ");
      mainTitle = parts[0];
      subtitleText = parts.length > 1 ? parts.slice(1).join(" - ") : null;
    }
  } else {
    mainTitle = getTitle();
    subtitleText = null;
  }

  const modalContent = (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.titleContainer}>
          <h3 className={styles.title}>{mainTitle}</h3>
          {subtitleText && (
            <span className={styles.subtitle}>
              <span className={styles.subtitleHyphen}>&nbsp;-&nbsp;</span>
              <span className={styles.subtitleText}>{subtitleText}</span>
            </span>
          )}
        </div>
        <button onClick={onClose} className={styles.closeButton}>
          &times;
        </button>
      </div>
      <div className={styles.contentWrapper}>
        <div className={styles.content}>
          <p
            className={styles.description}
            dir={locale === "ar" ? "rtl" : undefined}
          >
            {getDescription()}
          </p>
          {element.charge !== 0 &&
            element.protons > 0 &&
            element.protons <= 118 && (
              <div className={styles.ionInfo}>
                <span className={styles.label}>{t("ionCharge")}</span>
                <span className={styles.value}>
                  {formatIonCharge(element.charge)}
                  <span className={styles.detailValue}>
                    {t("protonsElectrons", {
                      protons: element.protons,
                      electrons: element.electrons,
                    })}
                  </span>
                </span>
              </div>
            )}
          {((element.isIsotope && element.charge === 0) ||
            element.protons > 118) &&
            element.protons > 0 && (
              <div className={styles.stabilityInfo}>
                <div>
                  <span className={styles.label}>{t("coreStability")}</span>
                  <span className={`${styles.value} ${stabilityClass}`}>
                    {element.stabilityInfo.type === "stable"
                      ? t("stabilityStable")
                      : t("stabilityUnstable")}
                  </span>
                </div>
                {showStabilityIcon && (
                  <a
                    href="https://en.wikipedia.org/wiki/Island_of_stability"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.stabilityIconLink}
                    title={t("stabilityIslandTitle")}
                    onClick={(e) => e.stopPropagation()}
                  >
                    🏝️
                  </a>
                )}
              </div>
            )}
          {element.isIsotope &&
            element.name !== "Unknown" &&
            element.charge === 0 && (
              <div className={styles.isotopeInfo}>
                <span className={styles.label}>{t("mostCommonIsotope")}</span>
                <span className={styles.value}>
                  {`${dn(element.name)}-${
                    element.protons + element.defaultNeutrons
                  }`}
                  <span className={styles.detailValue}>
                    {t("neutronsDetail", {
                      neutrons: element.defaultNeutrons,
                    })}
                  </span>
                </span>
              </div>
            )}
          {!isCustomParticle && element.name !== "Unknown" && (
            <>
              <div className={styles.divider}></div>
              <div className={styles.propertiesGrid}>
                <div className={styles.property}>
                  <span className={styles.label}>{t("atomicNo")}</span>
                  <span className={styles.value}>{element.protons}</span>
                </div>
                <div className={styles.property}>
                  <span className={styles.label}>{t("atomicMass")}</span>
                  <span className={styles.value}>
                    {formatValueWithUnit(element.atomicWeight, "u")}
                  </span>
                </div>
                <div className={styles.property}>
                  <span className={styles.label}>{t("group")}</span>
                  <span className={styles.value}>
                    {element.group > 0 ? element.group : t("notApplicable")}
                  </span>
                </div>
                <div className={styles.property}>
                  <span className={styles.label}>{t("period")}</span>
                  <span className={styles.value}>{element.period}</span>
                </div>
                <div className={styles.property}>
                  <span className={styles.label}>{t("eConfiguration")}</span>
                  <span className={styles.value}>
                    {element.electronConfiguration}
                  </span>
                </div>
                <div className={styles.property}>
                  <span className={styles.label}>{t("stateStp")}</span>
                  <span className={styles.value}>
                    {formatStateAtStp(element.stateAtSTP, (key) => t(key))}
                  </span>
                </div>
                <div className={styles.property}>
                  <span className={styles.label}>{t("meltingPt")}</span>
                  <span className={styles.value}>
                    {formatValueWithUnit(meltingPointK, "K")}
                  </span>
                </div>
                <div className={styles.property}>
                  <span className={styles.label}>{t("boilingPt")}</span>
                  <span className={styles.value}>
                    {formatValueWithUnit(boilingPointK, "K")}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
