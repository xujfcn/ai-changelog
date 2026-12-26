import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { CompareDetailView } from "@/components/compare-detail-view";
import { LocalizedShell } from "@/components/localized-shell";
import { COMPARE_PAGES, getCompareSpec, NON_DEFAULT_LOCALES } from "@/lib/compare-pages";
import {
  defaultLocale,
  getHtmlLang,
  getLanguageAlternates,
  getOgLocale,
  isLocale,
} from "@/lib/i18n";

export function generateStaticParams() {
  return NON_DEFAULT_LOCALES.flatMap((locale) =>
    COMPARE_PAGES.map((page) => ({ locale, slug: page.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const spec = getCompareSpec(slug);
  if (!spec) return {};
  const copy = spec.locales[locale];
  const path = `/compare/${spec.slug}`;
  const alternates = getLanguageAlternates(path);
  return {
    title: copy.title,
    description: copy.summary,
    openGraph: {
      title: copy.title,
      description: copy.summary,
      locale: getOgLocale(locale),
    },
    alternates: {
      canonical: alternates[getHtmlLang(locale)],
      languages: alternates,
    },
  };
}

export default async function LocalizedCompareDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  if (!getCompareSpec(slug)) notFound();
  if (locale === defaultLocale) permanentRedirect(`/compare/${slug}`);

  return (
    <LocalizedShell locale={locale}>
      <CompareDetailView slug={slug} locale={locale} />
    </LocalizedShell>
  );
}
