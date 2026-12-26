export const SITE_URL = "https://aichangelog.dev";
export const SITE_NAME = "AI Model Changelog";
export const INDEXNOW_KEY = "b7e4c19a3f824d60a951c3e2f8041d6b";
export const COMPARE_CONTENT_LASTMOD = "2026-12-26";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATETIME_RE =
  /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/;

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function normalizeIsoDate(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 10);
  if (!ISO_DATE_RE.test(trimmed)) return null;
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (!Number.isFinite(parsed.getTime())) return null;
  if (parsed.toISOString().slice(0, 10) !== trimmed) return null;
  return trimmed;
}

export function normalizeIsoTimestamp(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (ISO_DATE_RE.test(trimmed)) {
    return normalizeIsoDate(trimmed);
  }
  const m = ISO_DATETIME_RE.exec(trimmed);
  if (!m) return null;
  const [, datePart, hh, mm, ss] = m;
  if (!normalizeIsoDate(datePart)) return null;
  const h = Number(hh);
  const min = Number(mm);
  const s = Number(ss);
  if (h > 23 || min > 59 || s > 59) return null;
  const parsed = new Date(trimmed);
  if (!Number.isFinite(parsed.getTime())) return null;
  return parsed.toISOString().replace(/\.000Z$/, "Z");
}

export function compareIsoLastMod(a: string, b: string): number {
  const toEpoch = (v: string) =>
    ISO_DATE_RE.test(v) ? Date.parse(`${v}T00:00:00Z`) : Date.parse(v);
  const diff = toEpoch(a) - toEpoch(b);
  if (diff !== 0) return diff;
  return a.localeCompare(b);
}

export function maxIsoLastMod(values: ReadonlyArray<string>): string {
  let best = values[0] ?? COMPARE_CONTENT_LASTMOD;
  for (const v of values) {
    if (compareIsoLastMod(v, best) > 0) best = v;
  }
  return best;
}

export function formatExactContextWindow(tokens: number): string {
  if (!Number.isFinite(tokens) || tokens <= 0) return "N/A";
  if (tokens >= 1_000_000) {
    if (tokens % 1_000_000 === 0) {
      return `${tokens / 1_000_000}M`;
    }
    if (tokens % 10_000 === 0) {
      const m = (tokens / 1_000_000).toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
      return `${m}M`;
    }
    return tokens.toLocaleString("en-US");
  }
  if (tokens >= 1_000 && tokens % 1_000 === 0) {
    return `${tokens / 1_000}K`;
  }
  return tokens.toLocaleString("en-US");
}

export function formatUsdRate(price: number | null | undefined): string {
  if (price === null || price === undefined || !Number.isFinite(price)) return "N/A";
  if (price === 0) return "$0.00";
  const rounded3 = Math.round(price * 1000) / 1000;
  const decimals = Math.abs(rounded3 * 100 - Math.round(rounded3 * 100)) > 1e-6 ? 3 : 2;
  return `$${rounded3.toFixed(decimals)}`;
}

export function formatPricingUnitText(unit?: string): string {
  const raw = (unit || "1M").trim();
  if (/^\d+[KMG]?$/i.test(raw)) {
    return `${raw} tokens`;
  }
  return raw;
}

export interface ApiTierLike {
  name?: string;
  inputTokensAbove?: number | null;
  inputTokensAtMost?: number | null;
  input: number;
  output: number;
}

export interface ApiModelLike {
  input: number;
  output: number;
  billingMode?: string;
  tiers?: ReadonlyArray<ApiTierLike>;
}

export function formatTierBadge(tier: ApiTierLike): string {
  if (typeof tier.inputTokensAtMost === "number" && tier.inputTokensAbove == null) {
    return `≤${formatExactContextWindow(tier.inputTokensAtMost)}`;
  }
  if (typeof tier.inputTokensAbove === "number" && tier.inputTokensAtMost == null) {
    return `>${formatExactContextWindow(tier.inputTokensAbove)}`;
  }
  if (tier.name === "peak") return "peak";
  if (tier.name === "off_peak") return "off-peak";
  return tier.name || "standard";
}

export function formatCrazyrouterTiers(api?: ApiModelLike | null): string {
  if (!api) return "Not in default-group snapshot";
  const tiers = api.tiers && api.tiers.length > 0 ? api.tiers : null;
  if (!tiers || tiers.length === 1) {
    const rateIn = formatUsdRate(tiers ? tiers[0].input : api.input);
    const rateOut = formatUsdRate(tiers ? tiers[0].output : api.output);
    return `${rateIn} in / ${rateOut} out per 1M tokens (flat)`;
  }
  const parts = tiers.map(
    (tier) => `${formatTierBadge(tier)}: ${formatUsdRate(tier.input)}/${formatUsdRate(tier.output)}`
  );
  return `${parts.join("; ")} per 1M tokens`;
}
