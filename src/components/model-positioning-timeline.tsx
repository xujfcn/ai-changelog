"use client";

import { useId, useState } from "react";
import Link from "next/link";
import {
  CAPABILITY_FILTERS,
  layoutModelTimeline,
  selectRecentPositioned,
  TIMELINE_I18N,
  TIMELINE_WIDTH,
  type CapabilityFilter,
  type PositionedModel,
  type PositioningTier,
} from "@/lib/model-timeline";
import { apiText, crazyrouterLink, crazyrouterToolLink } from "@/lib/crazyrouter";
import { defaultLocale, getLocalizedPath, type Locale } from "@/lib/i18n";
import { localizeCapability } from "@/lib/localized-content";
import { getProviderLogoPath, ProviderLogo } from "@/components/provider-logo";

const TIER_COLORS: Record<PositioningTier, string> = {
  flagship: "text-emerald-700",
  mainstream: "text-sky-700",
  value: "text-amber-700",
};

function fmtUsd(val: number | null): string {
  if (val === null) return "N/A";
  if (val === 0) return "Free";
  const rounded3 = Math.round(val * 1000) / 1000;
  const decimals = Math.abs(rounded3 * 100 - Math.round(rounded3 * 100)) > 1e-6 ? 3 : 2;
  return `$${rounded3.toFixed(decimals)}`;
}

export function ModelPositioningTimeline({
  models,
  locale = defaultLocale,
  showProviderFilter = false,
  maxModels = 12,
  campaign = "model_positioning_map",
}: {
  models: PositionedModel[];
  locale?: Locale;
  showProviderFilter?: boolean;
  maxModels?: number;
  campaign?: string;
}) {
  const u = TIMELINE_I18N[locale];
  const titleId = useId();
  const descId = useId();
  const [providerFilter, setProviderFilter] = useState<string>("all");
  const [capabilityFilter, setCapabilityFilter] = useState<CapabilityFilter>("all");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const providers = Array.from(
    new Map(models.map((m) => [m.providerSlug, { slug: m.providerSlug, name: m.providerName }])).values(),
  );

  const recent = selectRecentPositioned(models, providerFilter, capabilityFilter, maxModels);
  const layout = layoutModelTimeline(recent);
  const selected =
    recent.find((m) => `${m.providerSlug}:${m.id}` === selectedKey) ?? recent[0] ?? null;

  return (
    <section
      id="model-positioning-map"
      className="my-8 overflow-hidden rounded-xl border border-border bg-card shadow-sm"
      aria-labelledby={titleId}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-4 sm:px-5">
        <div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="font-mono text-[11px] text-muted-foreground">
              01 /
            </span>
            <h2 id={titleId} className="text-base font-semibold tracking-tight">
              {u.title}
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              {String(recent.length).padStart(2, "0")}
            </span>
          </div>
          <p id={descId} className="mt-1 text-xs text-muted-foreground">
            {u.intro(recent.length)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {showProviderFilter && providers.length > 1 && (
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              {u.providerLabel}
              <select
                value={providerFilter}
                onChange={(e) => {
                  setProviderFilter(e.target.value);
                  setSelectedKey(null);
                }}
                className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
              >
                <option value="all">{u.allProviders}</option>
                {providers.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            {u.capabilityLabel}
            <select
              value={capabilityFilter}
              onChange={(e) => {
                setCapabilityFilter(e.target.value as CapabilityFilter);
                setSelectedKey(null);
              }}
              className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
            >
              {CAPABILITY_FILTERS.map((cap) => (
                <option key={cap} value={cap}>
                  {u.capabilities[cap]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {layout ? (
        <>
          <p className="px-4 pt-3 text-[11px] text-muted-foreground md:hidden">{u.scrollHint}</p>
          <div
            className="overflow-x-auto px-2 sm:px-3"
            role="region"
            aria-label={u.title}
            tabIndex={0}
          >
            <svg
              viewBox={`0 0 ${TIMELINE_WIDTH} ${layout.height}`}
              className="block w-full min-w-[980px]"
              aria-describedby={descId}
            >
              {layout.lanes.map((lane) => (
                <g key={lane.tier} className={TIER_COLORS[lane.tier]}>
                  <rect
                    x="98"
                    y={lane.top}
                    width={TIMELINE_WIDTH - 110}
                    height={lane.height}
                    fill="currentColor"
                    fillOpacity=".06"
                  />
                  <path
                    d={`M98 ${lane.top + lane.height}H${TIMELINE_WIDTH - 12}`}
                    stroke="currentColor"
                    strokeOpacity=".16"
                  />
                  <text x="16" y={lane.top + 30} fill="currentColor" fontSize="13" fontWeight="600">
                    {u.tiers[lane.tier]}
                  </text>
                </g>
              ))}

              {layout.ticks.map((tick, idx) => (
                <g key={tick.label} className="text-muted-foreground">
                  <path
                    d={`M${tick.x} 24V${layout.axisY + 5}`}
                    stroke="currentColor"
                    strokeOpacity=".16"
                    strokeDasharray="3 5"
                  />
                  <text
                    x={tick.x}
                    y={layout.axisY + 25}
                    textAnchor={
                      idx === 0 ? "start" : idx === layout.ticks.length - 1 ? "end" : "middle"
                    }
                    fill="currentColor"
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {tick.label}
                  </text>
                </g>
              ))}

              <text x="16" y={layout.axisY + 25} className="fill-muted-foreground" fontSize="11">
                {u.axis} →
              </text>

              {layout.points.map(({ model, x, y, labelX }) => {
                const key = `${model.providerSlug}:${model.id}`;
                const active = selected && `${selected.providerSlug}:${selected.id}` === key;
                const capText = u.capabilities[model.primaryCapability];
                const subText = `${capText} · ${model.releaseDate.slice(5)}`;
                return (
                  <g
                    key={key}
                    role="button"
                    tabIndex={0}
                    aria-pressed={Boolean(active)}
                    aria-label={`${model.name}, ${model.providerName}, ${model.releaseDate}, ${u.tiers[model.tier]}`}
                    onClick={() => setSelectedKey(key)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedKey(key);
                      }
                    }}
                    className={`group cursor-pointer outline-none ${TIER_COLORS[model.tier]}`}
                  >
                    <title>{`${model.name} (${model.providerName}) · ${model.releaseDate} · ${u.tiers[model.tier]} · ${capText}`}</title>
                    <rect
                      x={Math.min(x - 19, labelX - 4)}
                      y={y - 19}
                      width={Math.max(x + 19, labelX + 164) - Math.min(x - 19, labelX - 4)}
                      height="38"
                      rx="7"
                      fill="currentColor"
                      fillOpacity={active ? ".12" : "0"}
                      className="group-focus-visible:stroke-current"
                      strokeWidth="1.5"
                    />
                    <path
                      d={`M${x} ${y}H${labelX > x ? labelX - 5 : labelX + 160}`}
                      stroke="currentColor"
                      strokeOpacity=".4"
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r="14"
                      fill="#ffffff"
                      stroke="currentColor"
                      strokeWidth={active ? "2.2" : "1.25"}
                    />
                    {getProviderLogoPath(model.providerSlug) ? (
                      <image
                        href={getProviderLogoPath(model.providerSlug)!}
                        x={x - 8}
                        y={y - 8}
                        width="16"
                        height="16"
                        aria-hidden="true"
                      />
                    ) : (
                      <circle cx={x} cy={y} r="5.5" fill={model.providerColor} />
                    )}
                    <text
                      x={labelX}
                      y={y - 2}
                      className="fill-foreground"
                      fontSize="12"
                      fontWeight={active ? "700" : "500"}
                    >
                      {model.name.length > 21 ? `${model.name.slice(0, 20)}…` : model.name}
                    </text>
                    <text x={labelX} y={y + 12} className="fill-muted-foreground" fontSize="10">
                      {subText}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {selected && (
            <div
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/40 px-4 py-3 text-xs sm:px-5"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border bg-white">
                  <ProviderLogo provider={selected.providerSlug} size={14} />
                </span>
                <span className="text-sm font-semibold text-foreground">{selected.name}</span>
                <span className={`font-medium ${TIER_COLORS[selected.tier]}`}>
                  {u.tiers[selected.tier]}
                </span>
                <time className="font-mono text-[11px] text-muted-foreground" dateTime={selected.releaseDate}>
                  {selected.releaseDate}
                </time>
                <div className="flex flex-wrap gap-1">
                  {selected.capabilities.slice(0, 4).map((c) => (
                    <span
                      key={c}
                      className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground"
                    >
                      {localizeCapability(c, locale)}
                    </span>
                  ))}
                </div>
                {selected.vendorInput !== null && (
                  <span className="text-muted-foreground">
                    {u.vendorPrice}: {fmtUsd(selected.vendorInput)} / {fmtUsd(selected.vendorOutput)}
                  </span>
                )}
                {selected.crazyrouterInput !== null && (
                  <span className="font-medium text-emerald-700">
                    {u.crPrice}: {fmtUsd(selected.crazyrouterInput)} / {fmtUsd(selected.crazyrouterOutput)}
                    {selected.crazyrouterPriceTier ? ` (${selected.crazyrouterPriceTier})` : ""}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href={getLocalizedPath(locale, `/${selected.providerSlug}/${selected.id}`)}
                  className="font-medium text-foreground underline underline-offset-4 hover:opacity-80"
                >
                  {u.details} ↗
                </Link>
                <a
                  href={crazyrouterToolLink(
                    locale,
                    selected.crazyrouterModelId || selected.id,
                    selected.providerSlug,
                    campaign,
                    `${selected.id}__config`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-blue-700 underline underline-offset-4 hover:opacity-80"
                >
                  {apiText[locale].quickstart} ↗
                </a>
                <a
                  href={crazyrouterLink(
                    locale,
                    selected.crazyrouterModelId
                      ? `/${locale === "zh" ? "zh" : "en"}/pricing/${selected.crazyrouterModelId}`
                      : `/${locale === "zh" ? "zh" : "en"}/pricing`,
                    campaign,
                    selected.id,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-emerald-700 underline underline-offset-4 hover:opacity-80"
                >
                  {u.tryApi} ↗
                </a>
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="px-5 py-12 text-center text-sm text-muted-foreground">{u.empty}</p>
      )}

      <div className="border-t border-border px-4 py-2.5 text-[11px] leading-5 text-muted-foreground sm:px-5">
        <p>{u.note}</p>
      </div>
    </section>
  );
}
