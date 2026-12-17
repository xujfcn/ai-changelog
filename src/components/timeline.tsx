import Link from "next/link";
import { FlatChangelogEntry, formatDate, getChangeTypeBadge } from "@/lib/data";
import { defaultLocale, getLocalizedPath, Locale } from "@/lib/i18n";
import { ProviderLogo } from "@/components/provider-logo";
import { apiModel, apiText, crazyrouterToolLink } from "@/lib/crazyrouter";

export function TimelineEntry({
  entry,
  locale = defaultLocale,
}: {
  entry: FlatChangelogEntry;
  locale?: Locale;
}) {
  const badge = getChangeTypeBadge(entry.type, locale);
  const api = entry.type !== "deprecation" ? apiModel(entry.modelId) : undefined;
  const showTryApi = entry.type !== "deprecation";

  return (
    <div className="relative pl-10 pb-8 last:pb-0">
      {/* Timeline line */}
      <div className="absolute left-3.5 top-0 h-full w-px bg-border" />
      {/* Timeline logo badge */}
      <div
        className="absolute left-0.5 top-1 flex h-6 w-6 items-center justify-center rounded-full border bg-white shadow-sm"
        style={{ borderColor: entry.providerColor }}
      >
        <ProviderLogo provider={entry.providerSlug} size={14} />
      </div>
      <div className="group rounded-lg border border-border bg-card p-4 shadow-sm transition-all hover:border-foreground/30 hover:shadow-sm">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="text-xs text-muted-foreground">{formatDate(entry.date, locale)}</span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
          >
            {badge.label}
          </span>
          <Link
            href={getLocalizedPath(locale, `/${entry.providerSlug}`)}
            className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
            style={{ color: entry.providerColor }}
          >
            <ProviderLogo provider={entry.providerSlug} size={13} />
            {entry.providerName}
          </Link>
          {showTryApi && (
            <a
              href={crazyrouterToolLink(
                locale,
                api?.model || entry.modelId,
                entry.providerSlug,
                "timeline_entry",
                entry.modelId
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
            >
              {apiText[locale].tryApi} ↗
            </a>
          )}
        </div>
        <Link
          href={getLocalizedPath(locale, `/${entry.providerSlug}/${entry.modelId}`)}
          className="font-semibold text-foreground hover:underline"
        >
          {entry.modelName}
        </Link>
        <p className="mt-1 text-sm text-muted-foreground">{entry.description}</p>
      </div>
    </div>
  );
}

export function Timeline({
  entries,
  locale = defaultLocale,
}: {
  entries: FlatChangelogEntry[];
  locale?: Locale;
}) {
  return (
    <div className="relative">
      {entries.map((entry, i) => (
        <TimelineEntry key={`${entry.modelId}-${entry.date}-${i}`} entry={entry} locale={locale} />
      ))}
    </div>
  );
}
