import Link from "next/link";
import { notFound } from "next/navigation";
import {
  formatDate,
  formatPrice,
  formatPriceUnit,
  getStatusBadge,
} from "@/lib/data";
import { apiSnapshot, apiText } from "@/lib/crazyrouter";
import { defaultLocale, getDictionary, getLocalizedPath, type Locale } from "@/lib/i18n";
import { localizeCapability } from "@/lib/localized-content";
import {
  buildCompareDetailJsonLd,
  COMPARE_UI_TEXT,
  getCompareEffectiveLastMod,
  getCompareResolved,
  getRelatedCompares,
  getResolvedCompareFaqs,
} from "@/lib/compare-pages";
import {
  formatCrazyrouterTiers,
  formatExactContextWindow,
  safeJsonLd,
} from "@/lib/geo-utils";
import { ProviderLogo } from "@/components/provider-logo";
import { UnifiedApiFactStrip } from "@/components/unified-api-fact-strip";

export function CompareDetailView({
  slug,
  locale = defaultLocale,
}: {
  slug: string;
  locale?: Locale;
}) {
  const resolved = getCompareResolved(slug);
  if (!resolved) notFound();

  const { spec, left, right } = resolved;
  const copy = spec.locales[locale];
  const faqs = getResolvedCompareFaqs(resolved, locale);
  const ui = COMPARE_UI_TEXT[locale];
  const access = apiText[locale];
  const common = getDictionary(locale).common;
  const leftStatus = getStatusBadge(left.model.status, locale);
  const rightStatus = getStatusBadge(right.model.status, locale);
  const relatedSpecs = getRelatedCompares(slug);
  const jsonLd = buildCompareDetailJsonLd(resolved, locale);
  const lastVerified = getCompareEffectiveLastMod(resolved);

  const leftApiId = left.api?.model || left.model.id;
  const rightApiId = right.api?.model || right.model.id;

  const formatListCell = (m: typeof left.model) => {
    const unit = formatPriceUnit(m.pricing);
    if (m.pricing.input === null && m.pricing.output === null) return m.pricing.note || "N/A";
    return `${formatPrice(m.pricing.input)} / ${formatPrice(m.pricing.output)} per ${unit}`;
  };

  const switchSnippet = `curl https://api.crazyrouter.com/v1/chat/completions \\
  -H "Authorization: Bearer $CRAZYROUTER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"${leftApiId}","messages":[{"role":"user","content":"Compare architecture trade-offs."}]}'

# Swap only the model ID to benchmark ${right.model.name}:
#   "model": "${rightApiId}"`;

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
          <Link href={getLocalizedPath(locale, "/compare")} className="hover:text-foreground">
            {ui.breadcrumbCompare}
          </Link>
          {" / "}
          <span className="text-foreground">
            {left.model.name} vs {right.model.name}
          </span>
        </nav>

        <header className="mb-8 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-0.5 font-medium text-secondary-foreground">
              {copy.category}
            </span>
            <span>
              {ui.lastVerified}: {lastVerified}
            </span>
            <span>·</span>
            <span>
              {ui.pricingChecked}: {apiSnapshot.observedAt}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            {copy.title}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-3xl">
            {copy.subtitle}
          </p>
          <div className="rounded-lg border border-border/70 bg-muted/40 p-4 text-sm text-foreground">
            {copy.summary}
          </div>
        </header>

        <section className="mb-8">
          <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="px-4 py-3.5 font-semibold text-muted-foreground w-1/3">
                    {ui.specColumn}
                  </th>
                  <th className="px-4 py-3.5 font-bold text-foreground w-1/3">
                    <span className="inline-flex items-center gap-2">
                      <ProviderLogo provider={left.provider.provider} size={18} />
                      {left.model.name}
                    </span>
                  </th>
                  <th className="px-4 py-3.5 font-bold text-foreground w-1/3">
                    <span className="inline-flex items-center gap-2">
                      <ProviderLogo provider={right.provider.provider} size={18} />
                      {right.model.name}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                <tr>
                  <td className="px-4 py-3 font-medium text-muted-foreground">{ui.providerRow}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={getLocalizedPath(locale, `/${left.provider.provider}`)}
                      className="hover:underline font-medium"
                    >
                      {left.provider.displayName}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={getLocalizedPath(locale, `/${right.provider.provider}`)}
                      className="hover:underline font-medium"
                    >
                      {right.provider.displayName}
                    </Link>
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-muted-foreground">{ui.statusRow}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${leftStatus.className}`}>
                      {leftStatus.emoji} {leftStatus.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${rightStatus.className}`}>
                      {rightStatus.emoji} {rightStatus.label}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-muted-foreground">{ui.releaseDateRow}</td>
                  <td className="px-4 py-3 font-medium">{formatDate(left.model.releaseDate, locale)}</td>
                  <td className="px-4 py-3 font-medium">{formatDate(right.model.releaseDate, locale)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-muted-foreground">{ui.contextWindowRow}</td>
                  <td className="px-4 py-3 font-semibold">{formatExactContextWindow(left.model.contextWindow)}</td>
                  <td className="px-4 py-3 font-semibold">{formatExactContextWindow(right.model.contextWindow)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-muted-foreground">{ui.listPriceRow}</td>
                  <td className="px-4 py-3">
                    <div>{formatListCell(left.model)}</div>
                    {left.model.pricing.note && (
                      <div className="mt-1 text-xs text-muted-foreground">{left.model.pricing.note}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div>{formatListCell(right.model)}</div>
                    {right.model.pricing.note && (
                      <div className="mt-1 text-xs text-muted-foreground">{right.model.pricing.note}</div>
                    )}
                  </td>
                </tr>
                <tr className="bg-emerald-50/30">
                  <td className="px-4 py-3 font-medium text-foreground">{ui.crazyrouterPriceRow}</td>
                  <td className="px-4 py-3 font-semibold text-foreground">
                    {left.api ? formatCrazyrouterTiers(left.api) : ui.notInSnapshot}
                  </td>
                  <td className="px-4 py-3 font-semibold text-foreground">
                    {right.api ? formatCrazyrouterTiers(right.api) : ui.notInSnapshot}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-muted-foreground">{ui.apiModelIdRow}</td>
                  <td className="px-4 py-3 font-mono text-xs">{leftApiId}</td>
                  <td className="px-4 py-3 font-mono text-xs">{rightApiId}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-muted-foreground">{ui.capabilitiesRow}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {left.model.capabilities.map((cap) => (
                        <span
                          key={cap}
                          className="inline-flex rounded border border-border bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                        >
                          {localizeCapability(cap, locale)}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {right.model.capabilities.map((cap) => (
                        <span
                          key={cap}
                          className="inline-flex rounded border border-border bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                        >
                          {localizeCapability(cap, locale)}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-muted-foreground">{ui.changelogLinkRow}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={getLocalizedPath(locale, `/${left.provider.provider}/${left.model.id}`)}
                      className="font-medium text-foreground underline underline-offset-4"
                    >
                      {ui.viewChangelog} →
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={getLocalizedPath(locale, `/${right.provider.provider}/${right.model.id}`)}
                      className="font-medium text-foreground underline underline-offset-4"
                    >
                      {ui.viewChangelog} →
                    </Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2.5 text-xs text-muted-foreground">
            {access.checked}: {apiSnapshot.observedAt}. {ui.pricingDisclaimer}
          </p>
        </section>

        <section className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h2 className="text-base font-bold mb-2 flex items-center gap-2">
              <ProviderLogo provider={left.provider.provider} size={18} />
              {ui.whenToChoose(left.model.name)}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{copy.verdictLeft}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h2 className="text-base font-bold mb-2 flex items-center gap-2">
              <ProviderLogo provider={right.provider.provider} size={18} />
              {ui.whenToChoose(right.model.name)}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{copy.verdictRight}</p>
          </div>
        </section>

        <section className="mb-8 rounded-xl border border-border bg-card p-5 shadow-sm">
          <h2 className="text-base font-bold mb-1">{ui.switchSnippetTitle}</h2>
          <p className="text-sm text-muted-foreground mb-3">{ui.switchSnippetNote}</p>
          <pre className="overflow-x-auto rounded-lg border border-border bg-muted/60 p-4 text-xs text-foreground">
            <code>{switchSnippet}</code>
          </pre>
        </section>

        <UnifiedApiFactStrip
          locale={locale}
          campaign="compare_detail"
          placement={spec.slug}
          modelId={leftApiId}
          providerSlug={left.provider.provider}
        />

        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4">{ui.faqHeading}</h2>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <div key={faq.q} className="rounded-lg border border-border bg-card p-4 shadow-sm">
                <h3 className="text-sm sm:text-base font-semibold text-foreground">{faq.q}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-border/60 pt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">{ui.relatedHeading}</h2>
            <Link
              href={getLocalizedPath(locale, "/compare")}
              className="text-sm font-medium text-muted-foreground hover:text-foreground underline underline-offset-4"
            >
              {ui.allComparisons} →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedSpecs.map((peer) => {
              const peerResolved = getCompareResolved(peer.slug);
              if (!peerResolved) return null;
              return (
                <Link
                  key={peer.slug}
                  href={getLocalizedPath(locale, `/compare/${peer.slug}`)}
                  className="rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-foreground/30 hover:bg-accent/30"
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    <ProviderLogo provider={peerResolved.left.provider.provider} size={15} />
                    <span className="text-xs text-muted-foreground">vs</span>
                    <ProviderLogo provider={peerResolved.right.provider.provider} size={15} />
                  </div>
                  <div className="font-semibold text-foreground">
                    {peerResolved.left.model.name} vs {peerResolved.right.model.name}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                    {peer.locales[locale].summary}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
