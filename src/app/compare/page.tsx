import type { Metadata } from "next";
import { CompareHubView } from "@/components/compare-hub-view";
import { LocalizedShell } from "@/components/localized-shell";
import { COMPARE_UI_TEXT } from "@/lib/compare-pages";
import { getLanguageAlternates, getOgLocale } from "@/lib/i18n";

const ui = COMPARE_UI_TEXT.en;

export const metadata: Metadata = {
  title: ui.hubTitle,
  description: ui.hubDescription,
  openGraph: {
    title: ui.hubTitle,
    description: ui.hubDescription,
    locale: getOgLocale("en"),
  },
  alternates: {
    canonical: "/compare",
    languages: getLanguageAlternates("/compare"),
  },
};

export default function CompareHubPage() {
  return (
    <LocalizedShell locale="en">
      <CompareHubView locale="en" />
    </LocalizedShell>
  );
}
