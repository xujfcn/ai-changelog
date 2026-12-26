import Link from "next/link";
import { notFound } from "next/navigation";
import {
  formatContextWindow,
  formatDate,
  formatPrice,
  formatPriceUnit,
  getChangeTypeBadge,
  getModel,
  getStatusBadge,
} from "@/lib/data";
import { defaultLocale, getDictionary, getLocalizedPath, Locale } from "@/lib/i18n";
import { localizeCapability, localizeModelForDisplay } from "@/lib/localized-content";
import { apiModel, apiSnapshot, apiText, crazyrouterLink, crazyrouterToolLink } from "@/lib/crazyrouter";
import { ProviderLogo } from "@/components/provider-logo";
import { UnifiedApiFactStrip } from "@/components/unified-api-fact-strip";
import { COMPARE_UI_TEXT, getCompareResolved, getComparesForModel } from "@/lib/compare-pages";
import { formatPricingUnitText, safeJsonLd } from "@/lib/geo-utils";

export function ModelPageContent({
  providerSlug,
  modelId,
  locale = defaultLocale,
}: {
  providerSlug: string;
  modelId: string;
  locale?: Locale;
}) {
  const result = getModel(providerSlug, modelId);
  if (!result) notFound();

  const { provider } = result;
  const model = localizeModelForDisplay(result.model, provider.displayName, locale);
  const status = getStatusBadge(model.status, locale);
  const priceUnit = formatPriceUnit(model.pricing);
  const priceUnitText = formatPricingUnitText(model.pricing.unit);
  const t = getDictionary(locale);
  const api = model.status !== "deprecated" ? apiModel(model.id) : undefined;
  const access = apiText[locale];
  const relatedCompares = getComparesForModel(provider.provider, model.id);
  const compareUi = COMPARE_UI_TEXT[locale];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: model.name,
    applicationCategory: "AI Model",
    operatingSystem: "Cloud",
    ...(model.pricing.input !== null ? { offers: {
      "@type": "Offer",
      price: model.pricing.input,
      priceCurrency: "USD",
      description:
        model.pricing.note ||
        `Per ${priceUnitText} input. Output: ${formatPrice(model.pricing.output)}/${priceUnitText}.`,
    } } : {}),
    author: {
      "@type": "Organization",
      name: provider.displayName,
      url: provider.website,
    },
    datePublished: model.releaseDate,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}
      />
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <nav className="mb-6 text-sm text-muted-foreground">
          <Link href={getLocalizedPath(locale)} className="hover:text-foreground">
            {t.common.home}
          </Link>
          {" / "}
          <Link href={getLocalizedPath(locale, `/${provider.provider}`)} className="hover:text-foreground">
            {provider.displayName}
          </Link>
          {" / "}
          <span className="text-foreground">{model.name}</span>
        </nav>

        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white shadow-sm"><ProviderLogo provider={provider.provider} size={24} /></div>
            <h1 className="text-3xl md:text-4xl font-bold">{model.name}</h1>
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${status.className}`}
            >
              {status.emoji} {status.label}
            </span>
          </div>
          <p className="text-lg text-muted-foreground">{model.description}</p>
        </div>

        <h2 className="mb-3 text-sm font-semibold">{access.vendorPrices}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="rounded-lg border border-border/50 bg-card p-4">
            <div className="text-sm text-muted-foreground mb-1">{t.common.contextWindow}</div>
            <div className="text-xl font-bold">{formatContextWindow(model.contextWindow)}</div>
          </div>
          <div className="rounded-lg border border-border/50 bg-card p-4">
            <div className="text-sm text-muted-foreground mb-1">{t.common.inputPrice}</div>
            <div className="text-xl font-bold">
              {formatPrice(model.pricing.input)}
              <span className="text-sm font-normal text-muted-foreground">/{priceUnit}</span>
            </div>
            {model.pricing.note && <div className="mt-1 text-xs text-muted-foreground">{model.pricing.note}</div>}
          </div>
          <div className="rounded-lg border border-border/50 bg-card p-4">
            <div className="text-sm text-muted-foreground mb-1">{t.common.outputPrice}</div>
            <div className="text-xl font-bold">
              {formatPrice(model.pricing.output)}
              <span className="text-sm font-normal text-muted-foreground">/{priceUnit}</span>
            </div>
          </div>
          <div className="rounded-lg border border-border/50 bg-card p-4">
            <div className="text-sm text-muted-foreground mb-1">{t.common.released}</div>
            <div className="text-xl font-bold">{formatDate(model.releaseDate, locale)}</div>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-bold mb-3">{t.common.capabilities}</h2>
          <div className="flex flex-wrap gap-2">
            {model.capabilities.map((cap) => (
              <span
                key={cap}
                className="inline-flex items-center rounded-md border border-border bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground"
              >
                {localizeCapability(cap, locale)}
              </span>
            ))}
          </div>
        </div>

        {model.status === "deprecated" && model.deprecationDate && (
          <div className="mb-8 rounded-lg border border-amber-200 bg-amber-50/70 p-4">
            <p className="text-amber-700 font-semibold">
              ⚠️ {t.model.deprecatedNotice(formatDate(model.deprecationDate, locale))}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {t.model.migrateNotice(provider.displayName)}
            </p>
          </div>
        )}

        <div className="mb-8 rounded-lg border border-border/50 bg-card p-6 text-center">
          <h3 className="text-lg font-semibold mb-2">{access.catalogue}</h3>
          <p className="text-sm text-muted-foreground mb-4">{api ? `${access.prices}: $${api.input} / $${api.output}${api.billingMode === "time_tiered" && api.tiers[0]?.name ? ` (${api.tiers[0].name})` : ""}` : access.unavailable}</p>
          <p className="text-xs text-muted-foreground mb-4">{access.checked}: {apiSnapshot.observedAt}. {access.note}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={crazyrouterLink(locale, `/${locale}/pricing`, model.id, "api_cta")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              {t.common.getApiAccess} →
            </a>
            {model.status !== "deprecated" && (
              <a
                href={crazyrouterToolLink(locale, api?.model || model.id, provider.provider, "model_page", model.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-md border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent"
              >
                {access.quickstart} ↗
              </a>
            )}
            <Link href={getLocalizedPath(locale, "/api-models")} className="inline-block text-sm text-muted-foreground hover:text-foreground underline underline-offset-4">{access.title}</Link>
          </div>
          {api && <pre className="mt-6 overflow-x-auto rounded-lg border border-border bg-muted/60 p-4 text-left text-xs text-foreground"><code>{`curl https://api.crazyrouter.com/v1/chat/completions \\\n  -H "Authorization: Bearer $CRAZYROUTER_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"${api.model}","messages":[{"role":"user","content":"Hello"}],"max_tokens":64}'`}</code></pre>}
        </div>

        {model.status !== "deprecated" && (
          <UnifiedApiFactStrip
            locale={locale}
            campaign="model_detail"
            placement={model.id}
            modelId={api?.model || model.id}
            providerSlug={provider.provider}
          />
        )}

        {relatedCompares.length > 0 && (
          <section className="mb-8 rounded-xl border border-border bg-card p-5 shadow-sm">
            <h2 className="text-lg font-bold mb-3">{compareUi.relatedHeading}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedCompares.map((spec) => {
                const resolved = getCompareResolved(spec.slug);
                if (!resolved) return null;
                return (
                  <Link
                    key={spec.slug}
                    href={getLocalizedPath(locale, `/compare/${spec.slug}`)}
                    className="rounded-lg border border-border bg-background p-3.5 text-sm transition-colors hover:border-foreground/30 hover:bg-accent/30"
                  >
                    <div className="font-semibold text-foreground">
                      {resolved.left.model.name} vs {resolved.right.model.name} →
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {spec.locales[locale].summary}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-xl font-bold mb-4">{t.model.versionHistory}</h2>
          <div className="relative">
            {[...model.changelog]
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map((entry, i) => {
                const badge = getChangeTypeBadge(entry.type, locale);
                return (
                  <div key={`${entry.date}-${i}`} className="relative pl-10 pb-8 last:pb-0">
                    <div className="absolute left-3.5 top-0 h-full w-px bg-border" />
                    <div
                      className="absolute left-0.5 top-1 flex h-6 w-6 items-center justify-center rounded-full border bg-white shadow-sm"
                      style={{ borderColor: provider.color }}
                    ><ProviderLogo provider={provider.provider} size={14} /></div>
                    <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs text-muted-foreground">{formatDate(entry.date, locale)}</span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-sm text-foreground">{entry.description}</p>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      </div>
    </>
  );
}
