import Link from "next/link";
import { defaultLocale, getDictionary, getLocalizedPath, type Locale } from "@/lib/i18n";
import { apiSnapshot, apiText } from "@/lib/crazyrouter";
import {
  buildCompareHubJsonLd,
  COMPARE_PAGES,
  COMPARE_UI_TEXT,
  getCompareHubEffectiveLastMod,
  getCompareResolved,
} from "@/lib/compare-pages";
import {
  formatCrazyrouterTiers,
  formatExactContextWindow,
  safeJsonLd,
} from "@/lib/geo-utils";
import { ProviderLogo } from "@/components/provider-logo";
import { UnifiedApiFactStrip } from "@/components/unified-api-fact-strip";

export function CompareHubView({ locale = defaultLocale }: { locale?: Locale }) {
  const ui = COMPARE_UI_TEXT[locale];
  const access = apiText[locale];
  const common = getDictionary(locale).common;
  const jsonLd = buildCompareHubJsonLd(locale);
  const lastVerified = getCompareHubEffectiveLastMod();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <nav className="mb-6 text-sm text-muted-foreground">
          <Link href={getLocalizedPath(locale)} className="hover:text-foreground">
            {common.home}
          </Link>
          {" / "}
          <span className="text-foreground">{ui.breadcrumbCompare}</span>
        </nav>

        <div className="mb-8 space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{ui.hubHeading}</h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-3xl">{ui.hubSubtitle}</p>
          <p className="text-xs text-muted-foreground">
            {ui.lastVerified}: {lastVerified}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {COMPARE_PAGES.map((spec) => {
            const resolved = getCompareResolved(spec.slug);
            if (!resolved) return null;
            const copy = spec.locales[locale];
            const { left, right } = resolved;

            return (
              <Link
                key={spec.slug}
                href={getLocalizedPath(locale, `/compare/${spec.slug}`)}
                className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-foreground/30 hover:bg-accent/30"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                      {copy.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <ProviderLogo provider={left.provider.provider} size={16} />
                      <span className="text-xs text-muted-foreground">vs</span>
                      <ProviderLogo provider={right.provider.provider} size={16} />
                    </div>
                  </div>

                  <h2 className="text-lg font-bold text-foreground group-hover:underline">
                    {left.model.name} vs {right.model.name}
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">{copy.summary}</p>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-lg border border-border/60 bg-background/70 p-3 text-xs">
                    <div>
                      <div className="font-semibold text-foreground truncate">{left.model.name}</div>
                      <div className="text-muted-foreground">
                        {formatExactContextWindow(left.model.contextWindow)} · {formatCrazyrouterTiers(left.api)}
                      </div>
                    </div>
                    <div>
                      <div className="font-semibold text-foreground truncate">{right.model.name}</div>
                      <div className="text-muted-foreground">
                        {formatExactContextWindow(right.model.contextWindow)} · {formatCrazyrouterTiers(right.api)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 text-sm font-medium text-foreground">
                  {ui.compareNow} →
                </div>
              </Link>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          {access.checked}: {apiSnapshot.observedAt}. {ui.pricingDisclaimer}
        </p>

        <UnifiedApiFactStrip
          locale={locale}
          campaign="compare_hub"
          placement="hub_strip"
          modelId="claude-opus-5-6"
          providerSlug="anthropic"
        />
      </div>
    </>
  );
}
