import openaiData from "@/data/models/openai.json";
import anthropicData from "@/data/models/anthropic.json";
import googleData from "@/data/models/google.json";
import deepseekData from "@/data/models/deepseek.json";
import metaData from "@/data/models/meta.json";
import mistralData from "@/data/models/mistral.json";
import { defaultLocale, getDictionary, Locale } from "@/lib/i18n";

export interface ChangelogEntry {
  date: string;
  type: "release" | "update" | "pricing" | "deprecation";
  description: string;
}

export interface ModelPricing {
  input: number | null;
  output: number | null;
  unit?: string;
  note?: string;
}

export interface Model {
  id: string;
  name: string;
  status: "active" | "deprecated" | "preview";
  contextWindow: number;
  releaseDate: string;
  deprecationDate?: string;
  description: string;
  pricing: ModelPricing;
  capabilities: string[];
  changelog: ChangelogEntry[];
}

export interface Provider {
  provider: string;
  displayName: string;
  color: string;
  website: string;
  models: Model[];
}

export interface FlatChangelogEntry extends ChangelogEntry {
  providerSlug: string;
  providerName: string;
  providerColor: string;
  modelId: string;
  modelName: string;
}

const allProviders: Provider[] = [
  openaiData as Provider,
  anthropicData as Provider,
  googleData as Provider,
  deepseekData as Provider,
  metaData as Provider,
  mistralData as Provider,
];

export function getAllProviders(): Provider[] {
  return allProviders;
}

export function getProvider(slug: string): Provider | undefined {
  return allProviders.find((p) => p.provider === slug);
}

export function getModel(
  providerSlug: string,
  modelId: string
): { provider: Provider; model: Model } | undefined {
  const provider = getProvider(providerSlug);
  if (!provider) return undefined;
  const model = provider.models.find((m) => m.id === modelId);
  if (!model) return undefined;
  return { provider, model };
}

export function getAllChangelog(): FlatChangelogEntry[] {
  const entries: FlatChangelogEntry[] = [];

  for (const provider of allProviders) {
    for (const model of provider.models) {
      for (const entry of model.changelog) {
        entries.push({
          ...entry,
          providerSlug: provider.provider,
          providerName: provider.displayName,
          providerColor: provider.color,
          modelId: model.id,
          modelName: model.name,
        });
      }
    }
  }

  entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return entries;
}

export function getRecentChangelog(limit: number = 20): FlatChangelogEntry[] {
  return getAllChangelog().slice(0, limit);
}

export function formatContextWindow(tokens: number): string {
  if (tokens >= 1000000) {
    return `${(tokens / 1000000).toFixed(tokens % 1000000 === 0 ? 0 : 1)}M`;
  }
  return `${(tokens / 1000).toFixed(0)}K`;
}

export function formatPrice(price: number | null | undefined): string {
  if (price === null || price === undefined) return "N/A";
  if (price === 0) return "Free";
  const rounded3 = Math.round(price * 1000) / 1000;
  const decimals = Math.abs(rounded3 * 100 - Math.round(rounded3 * 100)) > 1e-6 ? 3 : 2;
  return `$${rounded3.toFixed(decimals)}`;
}

export function formatPriceUnit(pricing: ModelPricing): string {
  return pricing.unit || "1M";
}

export function formatDate(dateStr: string, locale: Locale = defaultLocale): string {
  const localeCode = ({ en: "en-US", zh: "zh-CN", ja: "ja-JP", ru: "ru-RU", ko: "ko-KR", pt: "pt-BR" })[locale];
  return new Date(dateStr).toLocaleDateString(localeCode, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export const providerSlugs = allProviders.map((p) => p.provider);

export function getProviderColor(provider: string): string {
  const p = getProvider(provider);
  return p?.color || "#666";
}

export function getStatusBadge(
  status: string,
  locale: Locale = defaultLocale
): { label: string; emoji: string; className: string } {
  const t = getDictionary(locale).common;
  switch (status) {
    case "active":
      return { label: t.active, emoji: "✅", className: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    case "deprecated":
      return { label: t.deprecated, emoji: "⚠️", className: "bg-amber-50 text-amber-700 border-amber-200" };
    case "preview":
      return { label: t.preview, emoji: "🔬", className: "bg-sky-50 text-sky-700 border-sky-200" };
    default:
      return { label: status, emoji: "", className: "bg-slate-100 text-slate-600 border-slate-200" };
  }
}

export function getChangeTypeBadge(
  type: string,
  locale: Locale = defaultLocale
): { label: string; className: string } {
  const t = getDictionary(locale).common;
  switch (type) {
    case "release":
      return { label: t.newRelease, className: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    case "update":
      return { label: t.update, className: "bg-sky-50 text-sky-700 border-sky-200" };
    case "pricing":
      return { label: t.pricingChange, className: "bg-purple-50 text-purple-700 border-purple-200" };
    case "deprecation":
      return { label: t.deprecation, className: "bg-rose-50 text-rose-700 border-rose-200" };
    default:
      return { label: type, className: "bg-slate-100 text-slate-600 border-slate-200" };
  }
}
