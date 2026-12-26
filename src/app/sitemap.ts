import { MetadataRoute } from "next";
import { getAllProviders } from "@/lib/data";
import { getLanguageAlternates, getLocalizedPath, locales } from "@/lib/i18n";
import { COMPARE_PAGES } from "@/lib/compare-pages";
import {
  getApiSnapshotLastMod,
  getCompareHubLastMod,
  getCompareLastMod,
  getLatestChangelogLastMod,
  getModelLastMod,
  getProviderLastMod,
  getSiteLastMod,
  SITE_URL,
} from "@/lib/geo-facts";

interface SitemapPathEntry {
  path: string;
  lastmod: string;
  changeFrequency: "daily" | "weekly";
  priority: number;
}

export function buildSitemapEntries(observedAtOverride?: string): MetadataRoute.Sitemap {
  const entries: SitemapPathEntry[] = [
    { path: "/", lastmod: getSiteLastMod(observedAtOverride), changeFrequency: "daily", priority: 1 },
    { path: "/changelog", lastmod: getLatestChangelogLastMod(), changeFrequency: "daily", priority: 0.9 },
    { path: "/api-models", lastmod: getApiSnapshotLastMod(observedAtOverride), changeFrequency: "daily", priority: 0.8 },
    { path: "/compare", lastmod: getCompareHubLastMod(observedAtOverride), changeFrequency: "weekly", priority: 0.9 },
  ];

  for (const compare of COMPARE_PAGES) {
    entries.push({
      path: `/compare/${compare.slug}`,
      lastmod: getCompareLastMod(compare, observedAtOverride),
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  for (const provider of getAllProviders()) {
    entries.push({
      path: `/${provider.provider}`,
      lastmod: getProviderLastMod(provider),
      changeFrequency: "weekly",
      priority: 0.8,
    });
    for (const model of provider.models) {
      entries.push({
        path: `/${provider.provider}/${model.id}`,
        lastmod: getModelLastMod(model),
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  return locales.flatMap((locale) =>
    entries.map((entry) => ({
      url: `${SITE_URL}${getLocalizedPath(locale, entry.path)}`,
      alternates: {
        languages: Object.fromEntries(
          Object.entries(getLanguageAlternates(entry.path)).map(([lang, url]) => [
            lang,
            `${SITE_URL}${url}`,
          ])
        ),
      },
      lastModified: entry.lastmod,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    }))
  );
}

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries();
}
