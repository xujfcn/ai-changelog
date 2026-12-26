import {
  formatPrice,
  getAllChangelog,
  getAllProviders,
  getModel,
  type Model,
  type Provider,
} from "@/lib/data";
import { apiModel, apiSnapshot } from "@/lib/crazyrouter";
import {
  COMPARE_CONTENT_LASTMOD,
  formatCrazyrouterTiers,
  formatExactContextWindow,
  formatPricingUnitText,
  INDEXNOW_KEY,
  maxIsoLastMod,
  normalizeIsoDate,
  normalizeIsoTimestamp,
  safeJsonLd,
  SITE_NAME,
  SITE_URL,
} from "@/lib/geo-utils";
import {
  COMPARE_PAGES,
  getCompareHubEffectiveLastMod,
  getCompareResolved,
  getResolvedCompareFaqs,
  type ComparePageSpec,
} from "@/lib/compare-pages";

export {
  COMPARE_CONTENT_LASTMOD,
  formatCrazyrouterTiers,
  formatExactContextWindow,
  formatPricingUnitText,
  INDEXNOW_KEY,
  maxIsoLastMod,
  normalizeIsoDate,
  normalizeIsoTimestamp,
  safeJsonLd,
  SITE_NAME,
  SITE_URL,
};

export const PARENT_ORG_SAME_AS_URLS = [
  "https://crazyrouter.com",
  "https://docs.crazyrouter.com",
] as const;

export function formatListPricingSummary(model: Model): string {
  const unitText = formatPricingUnitText(model.pricing.unit);
  if (model.pricing.input === null && model.pricing.output === null) {
    return model.pricing.note || "N/A";
  }
  if (model.pricing.input === 0 && model.pricing.output === 0) {
    return "Open weights ($0 list)";
  }
  const base = `${formatPrice(model.pricing.input)} in / ${formatPrice(model.pricing.output)} out per ${unitText}`;
  return model.pricing.note ? `${base} (${model.pricing.note})` : base;
}

export function formatCrazyrouterPriceSummary(modelId: string): string {
  return formatCrazyrouterTiers(apiModel(modelId));
}

export function getModelLastMod(model: Model): string {
  const candidates: string[] = [];
  const rel = normalizeIsoDate(model.releaseDate);
  if (rel) candidates.push(rel);
  const dep = normalizeIsoDate(model.deprecationDate);
  if (dep) candidates.push(dep);
  for (const entry of model.changelog) {
    const d = normalizeIsoDate(entry.date);
    if (d) candidates.push(d);
  }
  if (candidates.length === 0) return COMPARE_CONTENT_LASTMOD;
  candidates.sort();
  return candidates[candidates.length - 1];
}

export function getProviderLastMod(provider: Provider): string {
  let latest = "";
  for (const model of provider.models) {
    const mod = getModelLastMod(model);
    if (mod > latest) latest = mod;
  }
  return latest || COMPARE_CONTENT_LASTMOD;
}

export function getLatestChangelogLastMod(): string {
  let latest = "";
  for (const provider of getAllProviders()) {
    const pMod = getProviderLastMod(provider);
    if (pMod > latest) latest = pMod;
  }
  return latest || COMPARE_CONTENT_LASTMOD;
}

export function getApiSnapshotLastMod(observedAtOverride?: string): string {
  return (
    normalizeIsoTimestamp(observedAtOverride ?? apiSnapshot.observedAt) || COMPARE_CONTENT_LASTMOD
  );
}

export function getCompareLastMod(spec: ComparePageSpec, observedAtOverride?: string): string {
  const candidates = [COMPARE_CONTENT_LASTMOD, getApiSnapshotLastMod(observedAtOverride)];
  const left = getModel(spec.left.providerSlug, spec.left.modelId);
  const right = getModel(spec.right.providerSlug, spec.right.modelId);
  if (left) candidates.push(getModelLastMod(left.model));
  if (right) candidates.push(getModelLastMod(right.model));
  return maxIsoLastMod(candidates);
}

export function getCompareHubLastMod(observedAtOverride?: string): string {
  return getCompareHubEffectiveLastMod(observedAtOverride);
}

export function getSiteLastMod(observedAtOverride?: string): string {
  return maxIsoLastMod([
    getLatestChangelogLastMod(),
    getApiSnapshotLastMod(observedAtOverride),
    getCompareHubLastMod(observedAtOverride),
  ]);
}

export function buildSiteEntityGraphJsonLd() {
  const lastMod = getSiteLastMod();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: ["aichangelog.dev", "AI Changelog by Crazyrouter"],
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/logo.svg`,
        },
        description:
          "AI Model Changelog (aichangelog.dev) is a developer reference tracking AI model releases, pricing changes, context windows, and deprecations across OpenAI, Anthropic, Google, DeepSeek, Meta, and Mistral — powered by Crazyrouter. It is independent of unrelated domains such as aichangelog.net.",
        parentOrganization: {
          "@type": "Organization",
          name: "Crazyrouter",
          url: "https://crazyrouter.com",
          sameAs: [...PARENT_ORG_SAME_AS_URLS],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: `${SITE_NAME} (aichangelog.dev)`,
        url: SITE_URL,
        inLanguage: ["en", "zh-CN", "ru", "ja", "ko", "pt-BR"],
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        description:
          "Structured version history, side-by-side model comparisons, pricing snapshots, and deprecation alerts for OpenAI GPT, Anthropic Claude, Google Gemini, DeepSeek, Meta Llama/Muse, and Mistral models.",
      },
      {
        "@type": "Dataset",
        "@id": `${SITE_URL}/#dataset`,
        name: "AI Model Releases, Pricing & Deprecation Dataset (aichangelog.dev)",
        description:
          "Machine-readable changelog, context window specs, official list prices, and Crazyrouter unified API prices across 6 major AI model providers.",
        url: `${SITE_URL}/changelog`,
        creator: {
          "@id": `${SITE_URL}/#organization`,
        },
        dateModified: lastMod,
        isAccessibleForFree: true,
        distribution: [
          {
            "@type": "DataDownload",
            encodingFormat: "text/plain",
            contentUrl: `${SITE_URL}/llms.txt`,
          },
          {
            "@type": "DataDownload",
            encodingFormat: "text/plain",
            contentUrl: `${SITE_URL}/llms-full.txt`,
          },
          {
            "@type": "DataDownload",
            encodingFormat: "application/rss+xml",
            contentUrl: `${SITE_URL}/feed.xml`,
          },
        ],
      },
    ],
  };
}

export function renderLlmsTxt(): string {
  const providers = getAllProviders();
  const totalModels = providers.reduce((acc, p) => acc + p.models.length, 0);
  const activeModels = providers.reduce(
    (acc, p) => acc + p.models.filter((m) => m.status === "active").length,
    0
  );
  const siteLastMod = getSiteLastMod();

  const lines: string[] = [
    `# ${SITE_NAME} (aichangelog.dev)`,
    "",
    `> Structured AI model release tracker, deprecation calendar, pricing directory, and side-by-side comparison reference for OpenAI, Anthropic, Google, DeepSeek, Meta, and Mistral. Powered by Crazyrouter (https://crazyrouter.com). Note: AI Model Changelog at https://aichangelog.dev is an AI LLM release database and is unrelated to other domains such as aichangelog.net.`,
    "",
    `- Canonical Site: ${SITE_URL}`,
    `- Last Verified: ${siteLastMod}`,
    `- Coverage: ${providers.length} providers, ${totalModels} tracked models (${activeModels} active), 6 languages (en, zh, ja, ko, ru, pt)`,
    `- Full Machine-Readable Dump: ${SITE_URL}/llms-full.txt`,
    `- Recent Sitemap: ${SITE_URL}/sitemap-recent.xml`,
    `- Full Sitemap: ${SITE_URL}/sitemap.xml`,
    `- RSS Feed: ${SITE_URL}/feed.xml`,
    "",
    "## Core Navigation",
    `- [Home](${SITE_URL}/): Live AI model update dashboard across all 6 providers`,
    `- [Full Changelog](${SITE_URL}/changelog): Filterable chronological feed of releases, updates, pricing changes, and deprecations`,
    `- [Model Comparisons Hub](${SITE_URL}/compare): Side-by-side flagship AI model comparisons (specs, context windows, tiered official vs Crazyrouter API pricing)`,
    `- [Current Crazyrouter API Models](${SITE_URL}/api-models): Snapshot of live default-group Crazyrouter API pricing (checked ${apiSnapshot.observedAt})`,
    "",
    "## Multilingual Mirrors",
    `- English (default): ${SITE_URL}/`,
    `- Chinese (中文): ${SITE_URL}/zh`,
    `- Japanese (日本語): ${SITE_URL}/ja`,
    `- Korean (한국어): ${SITE_URL}/ko`,
    `- Russian (Русский): ${SITE_URL}/ru`,
    `- Portuguese (Português): ${SITE_URL}/pt`,
    "",
    "## Latest Active & Preview Models by Provider",
  ];

  for (const provider of providers) {
    const active = provider.models
      .filter((m) => m.status === "active" || m.status === "preview")
      .sort((a, b) => getModelLastMod(b).localeCompare(getModelLastMod(a)))
      .slice(0, 3);
    lines.push(`### ${provider.displayName} (${SITE_URL}/${provider.provider})`);
    for (const m of active) {
      const cr = apiModel(m.id);
      const crNote = cr
        ? ` | Crazyrouter API (${cr.model}): ${formatCrazyrouterTiers(cr)}`
        : "";
      lines.push(
        `- [${m.name}](${SITE_URL}/${provider.provider}/${m.id}): status=${m.status}, released=${m.releaseDate}, context=${formatExactContextWindow(m.contextWindow)}, list=${formatListPricingSummary(m)}${crNote}`
      );
    }
    lines.push("");
  }

  lines.push("## Flagship Model Comparisons");
  for (const spec of COMPARE_PAGES) {
    const resolved = getCompareResolved(spec.slug);
    if (!resolved) continue;
    const leftRate = formatCrazyrouterTiers(resolved.left.api);
    const rightRate = formatCrazyrouterTiers(resolved.right.api);
    lines.push(
      `- [${resolved.left.model.name} vs ${resolved.right.model.name}](${SITE_URL}/compare/${spec.slug}): ${spec.locales.en.summary} | ${resolved.left.model.name}: ${leftRate} | ${resolved.right.model.name}: ${rightRate}`
    );
  }
  lines.push("");

  lines.push("## Unified API Access via Crazyrouter");
  lines.push("- Gateway: Crazyrouter (https://crazyrouter.com)");
  lines.push("- Base URL: https://api.crazyrouter.com/v1 (OpenAI, Anthropic, and Gemini SDK compatible)");
  lines.push("- Catalog: One API key for 600+ models including Claude Opus 5.6, Claude Sonnet 5.6, GPT-6.3 Astra, GPT-6.2 Sol, Gemini 4 Neon, Gemini 4 Carbon, and DeepSeek V4.1 Flash");
  lines.push("- Payment Methods: Alipay, WeChat Pay, USDT (crypto), and Stripe cards");
  lines.push("- Access Policy: Pay-as-you-go billing, no US credit card required, no mandatory KYC");
  lines.push("- Config Generator: https://crazyrouter.com/tools/base-url-config-generator/");
  lines.push("- Documentation: https://docs.crazyrouter.com");
  lines.push("");

  return lines.join("\n");
}

export function renderLlmsFullTxt(): string {
  const providers = getAllProviders();
  const recentChanges = getAllChangelog().slice(0, 30);

  const lines: string[] = [
    renderLlmsTxt().trimEnd(),
    "",
    "---",
    "",
    "## Complete Active & Preview Model Catalog",
    "",
  ];

  for (const provider of providers) {
    lines.push(`### ${provider.displayName} (${SITE_URL}/${provider.provider})`);
    for (const m of provider.models) {
      if (m.status === "deprecated") continue;
      const cr = apiModel(m.id);
      const crText = cr
        ? `Crazyrouter (${cr.model}): ${formatCrazyrouterTiers(cr)}`
        : "Crazyrouter=N/A";
      lines.push(
        `- ${m.name} (${m.id}) | status=${m.status} | released=${m.releaseDate} | lastmod=${getModelLastMod(m)} | context=${formatExactContextWindow(m.contextWindow)} | list=${formatListPricingSummary(m)} | ${crText} | capabilities=${m.capabilities.join(", ")} | url=${SITE_URL}/${provider.provider}/${m.id}`
      );
    }
    lines.push("");
  }

  lines.push("## Flagship Comparison Details & FAQs");
  lines.push("");
  for (const spec of COMPARE_PAGES) {
    const resolved = getCompareResolved(spec.slug);
    if (!resolved) continue;
    const { left, right } = resolved;
    const en = spec.locales.en;
    lines.push(`### ${left.model.name} vs ${right.model.name} (${SITE_URL}/compare/${spec.slug})`);
    lines.push(`- Summary: ${en.summary}`);
    lines.push(
      `- ${left.model.name}: provider=${left.provider.displayName}, released=${left.model.releaseDate}, context=${formatExactContextWindow(left.model.contextWindow)}, list=${formatListPricingSummary(left.model)}, crazyrouter=${formatCrazyrouterPriceSummary(left.model.id)}`
    );
    lines.push(
      `- ${right.model.name}: provider=${right.provider.displayName}, released=${right.model.releaseDate}, context=${formatExactContextWindow(right.model.contextWindow)}, list=${formatListPricingSummary(right.model)}, crazyrouter=${formatCrazyrouterPriceSummary(right.model.id)}`
    );
    lines.push(`- Choose ${left.model.name} when: ${en.verdictLeft}`);
    lines.push(`- Choose ${right.model.name} when: ${en.verdictRight}`);
    for (const faq of getResolvedCompareFaqs(resolved, "en")) {
      lines.push(`- Q: ${faq.q}`);
      lines.push(`  A: ${faq.a}`);
    }
    lines.push("");
  }

  lines.push("## Latest 30 Changelog Entries");
  lines.push("");
  for (const entry of recentChanges) {
    lines.push(
      `- ${entry.date} | [${entry.type}] ${entry.providerName} / ${entry.modelName}: ${entry.description} (${SITE_URL}/${entry.providerSlug}/${entry.modelId})`
    );
  }
  lines.push("");

  return lines.join("\n");
}
