import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { CompareHubView } from "@/components/compare-hub-view";
import { LocalizedShell } from "@/components/localized-shell";
import { COMPARE_UI_TEXT, NON_DEFAULT_LOCALES } from "@/lib/compare-pages";
import {
  defaultLocale,
  getHtmlLang,
  getLanguageAlternates,
  getOgLocale,
  isLocale,
} from "@/lib/i18n";

export function generateStaticParams() {
  return NON_DEFAULT_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ui = COMPARE_UI_TEXT[locale];
  const alternates = getLanguageAlternates("/compare");
  return {
    title: ui.hubTitle,
    description: ui.hubDescription,
    openGraph: {
      title: ui.hubTitle,
      description: ui.hubDescription,
      locale: getOgLocale(locale),
    },
    alternates: {
      canonical: alternates[getHtmlLang(locale)],
      languages: alternates,
    },
  };
}

export default async function LocalizedCompareHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (locale === defaultLocale) permanentRedirect("/compare");

  return (
    <LocalizedShell locale={locale}>
      <CompareHubView locale={locale} />
    </LocalizedShell>
  );
}
