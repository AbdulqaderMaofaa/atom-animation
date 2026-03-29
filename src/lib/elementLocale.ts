import elementArDisplayNames from "@/data/elementArDisplayNames.json";
import elementsArBody from "@/data/elementsArBody.json";

type ArBodyRow = { title: string; description: string };

export function getElementDisplayName(
  englishName: string,
  locale: string
): string {
  if (locale !== "ar") return englishName;
  const row = (elementArDisplayNames as Record<string, string>)[englishName];
  return row ?? englishName;
}

export function getLocalizedStandardElementCopy(
  englishName: string,
  locale: string,
  fallbackTitle: string,
  fallbackDescription: string
): { title: string; description: string } {
  if (locale !== "ar") {
    return { title: fallbackTitle, description: fallbackDescription };
  }
  const row = (elementsArBody as Record<string, ArBodyRow>)[englishName];
  if (row) return { title: row.title, description: row.description };
  return { title: fallbackTitle, description: fallbackDescription };
}

type StateStpKey = "stateGas" | "stateLiquid" | "stateSolid" | "notApplicable";

export function formatStateAtStp(
  state: "gas" | "liquid" | "solid" | null,
  t: (key: StateStpKey) => string
): string {
  if (state === "gas") return t("stateGas");
  if (state === "liquid") return t("stateLiquid");
  if (state === "solid") return t("stateSolid");
  return t("notApplicable");
}
