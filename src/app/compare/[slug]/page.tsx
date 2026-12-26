import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CompareDetailView } from "@/components/compare-detail-view";
import { LocalizedShell } from "@/components/localized-shell";
import { COMPARE_PAGES, getCompareSpec } from "@/lib/compare-pages";
import { getLanguageAlternates, getOgLocale } from "@/lib/i18n";

export function generateStaticParams() {
  return COMPARE_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = getCompareSpec(slug);
  if (!spec) return {};
  const copy = spec.locales.en;
  const path = `/compare/${spec.slug}`;
  return {
    title: copy.title,
    description: copy.summary,
    openGraph: {
      title: copy.title,
      description: copy.summary,
      locale: getOgLocale("en"),
    },
    alternates: {
      canonical: path,
      languages: getLanguageAlternates(path),
    },
  };
}

export default async function CompareDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!getCompareSpec(slug)) notFound();
  return (
    <LocalizedShell locale="en">
      <CompareDetailView slug={slug} locale="en" />
    </LocalizedShell>
  );
}
