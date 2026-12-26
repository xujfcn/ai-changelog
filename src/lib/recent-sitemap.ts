import { getAllProviders } from "@/lib/data";
import { getLocalizedPath, locales } from "@/lib/i18n";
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
import { COMPARE_PAGES } from "@/lib/compare-pages";

export interface RecentSitemapEntry {
  loc: string;
  lastmod: string;
  changefreq: "daily" | "weekly";
  priority: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function getRecentSitemapEntries(observedAtOverride?: string): RecentSitemapEntry[] {
  const entries: RecentSitemapEntry[] = [];
  const seen = new Set<string>();
  const siteLastMod = getSiteLastMod(observedAtOverride);
  const changelogLastMod = getLatestChangelogLastMod();
  const apiModelsLastMod = getApiSnapshotLastMod(observedAtOverride);
  const compareHubLastMod = getCompareHubLastMod(observedAtOverride);

  const push = (
    path: string,
    lastmod: string,
    changefreq: "daily" | "weekly",
    priority: string
  ) => {
    const loc = `${SITE_URL}${path}`;
    if (seen.has(loc)) return;
    seen.add(loc);
    entries.push({ loc, lastmod, changefreq, priority });
  };

  // Core hubs across all 6 locales
  for (const locale of locales) {
    push(getLocalizedPath(locale, "/"), siteLastMod, "daily", locale === "en" ? "1.0" : "0.9");
    push(getLocalizedPath(locale, "/changelog"), changelogLastMod, "daily", "0.9");
    push(getLocalizedPath(locale, "/compare"), compareHubLastMod, "weekly", "0.9");
    push(getLocalizedPath(locale, "/api-models"), apiModelsLastMod, "daily", "0.8");
  }

  // All flagship model comparisons across all 6 locales
  for (const page of COMPARE_PAGES) {
    const pageLastMod = getCompareLastMod(page, observedAtOverride);
    for (const locale of locales) {
      push(
        getLocalizedPath(locale, `/compare/${page.slug}`),
        pageLastMod,
        "weekly",
        locale === "en" || locale === "zh" ? "0.9" : "0.8"
      );
    }
  }

  // Provider hubs (en + zh priority)
  const providers = getAllProviders();
  for (const provider of providers) {
    const pMod = getProviderLastMod(provider);
    push(getLocalizedPath("en", `/${provider.provider}`), pMod, "weekly", "0.8");
    push(getLocalizedPath("zh", `/${provider.provider}`), pMod, "weekly", "0.8");
  }

  // Top 25 most recently updated models (en + zh priority)
  const recentModels = providers
    .flatMap((provider) =>
      provider.models.map((model) => ({
        providerSlug: provider.provider,
        modelId: model.id,
        lastmod: getModelLastMod(model),
      }))
    )
    .sort((a, b) => b.lastmod.localeCompare(a.lastmod) || a.modelId.localeCompare(b.modelId))
    .slice(0, 25);

  for (const item of recentModels) {
    push(getLocalizedPath("en", `/${item.providerSlug}/${item.modelId}`), item.lastmod, "weekly", "0.8");
    push(getLocalizedPath("zh", `/${item.providerSlug}/${item.modelId}`), item.lastmod, "weekly", "0.7");
  }

  return entries;
}

export function renderRecentSitemapXml(observedAtOverride?: string): string {
  const entries = getRecentSitemapEntries(observedAtOverride);
  const urlNodes = entries.map(
    (entry) =>
      `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes.join("\n")}\n</urlset>\n`;
}
