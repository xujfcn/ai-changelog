import type { Model, Provider } from "@/lib/data";
import { apiModel, CRAZYROUTER_ID_ALIAS } from "@/lib/crazyrouter";
import type { Locale } from "@/lib/i18n";

export type PositioningTier = "flagship" | "mainstream" | "value";
export type CapabilityFilter = "all" | "reasoning" | "coding" | "vision" | "av";

export interface PositionedModel {
  id: string;
  name: string;
  providerSlug: string;
  providerName: string;
  providerColor: string;
  status: Model["status"];
  releaseDate: string;
  contextWindow: number;
  tier: PositioningTier;
  capabilities: string[];
  capabilityBuckets: Exclude<CapabilityFilter, "all">[];
  primaryCapability: Exclude<CapabilityFilter, "all"> | "text";
  vendorInput: number | null;
  vendorOutput: number | null;
  priceUnit: string;
  crazyrouterInput: number | null;
  crazyrouterOutput: number | null;
  crazyrouterModelId: string | null;
  crazyrouterPriceTier: string | null;
}

export const POSITIONING_TIERS: PositioningTier[] = [
  "flagship",
  "mainstream",
  "value",
];

export const CAPABILITY_FILTERS: CapabilityFilter[] = [
  "all",
  "reasoning",
  "coding",
  "vision",
  "av",
];

const EXPLICIT_TIER: Record<string, PositioningTier> = {
  // OpenAI
  "gpt-6.3-astra": "flagship",
  "gpt-6.2-cyber": "flagship",
  "gpt-6.2-astra": "flagship",
  "gpt-6-astra": "flagship",
  "gpt-5.6-sol": "flagship",
  "gpt-5.5": "flagship",
  "gpt-5.5-pro": "flagship",
  "gpt-5.4": "flagship",
  "gpt-5.4-pro": "flagship",
  "o3": "flagship",
  "o3-pro": "flagship",
  "o1": "flagship",
  "gpt-6.2-sol": "mainstream",
  "gpt-6.1-sol": "mainstream",
  "gpt-6-sol": "mainstream",
  "gpt-live-1.2": "mainstream",
  "gpt-5.6-terra": "mainstream",
  "gpt-5.2": "mainstream",
  "gpt-5.1": "mainstream",
  "gpt-5": "mainstream",
  "gpt-4.1": "mainstream",
  "gpt-4o": "mainstream",
  "gpt-6.1-terra": "value",
  "gpt-6-luna": "value",
  "gpt-5.6-luna": "value",
  "gpt-5.4-mini": "value",
  "gpt-5.4-nano": "value",
  "gpt-5-mini": "value",
  "gpt-5-nano": "value",
  "gpt-4.1-mini": "value",
  "gpt-4.1-nano": "value",
  "gpt-4o-mini": "value",
  "o4-mini": "value",
  "o3-mini": "value",
  "o1-mini": "value",
  // Anthropic
  "claude-opus-5-6": "flagship",
  "claude-fable-5-2": "flagship",
  "claude-fable-5-1": "flagship",
  "claude-fable-5": "flagship",
  "claude-mythos-5": "flagship",
  "claude-mythos-preview": "flagship",
  "claude-opus-5-5": "flagship",
  "claude-opus-5": "flagship",
  "claude-opus-4-8": "flagship",
  "claude-opus-4-7": "flagship",
  "claude-opus-4-6": "flagship",
  "claude-opus-4-5": "flagship",
  "claude-opus-4": "flagship",
  "claude-sonnet-5-6": "mainstream",
  "claude-sonnet-5-5": "mainstream",
  "claude-sonnet-5": "mainstream",
  "claude-sonnet-4-6": "mainstream",
  "claude-sonnet-4-5": "mainstream",
  "claude-sonnet-4": "mainstream",
  "claude-3-7-sonnet": "mainstream",
  "claude-3-5-sonnet": "mainstream",
  "claude-haiku-5-5": "value",
  "claude-haiku-4-5": "value",
  "claude-3-5-haiku": "value",
  "claude-3-haiku": "value",
  // Google
  "gemini-4-carbon": "flagship",
  "gemini-4-argon": "flagship",
  "gemini-3-1-pro": "flagship",
  "gemini-3-pro": "flagship",
  "gemini-2-5-pro": "flagship",
  "gemini-4-neon": "mainstream",
  "gemini-3-8-flash": "mainstream",
  "gemini-3-7-flash": "mainstream",
  "gemini-3-6-flash": "mainstream",
  "gemini-3-5-flash": "mainstream",
  "gemini-2-5-flash": "mainstream",
  "gemini-helium": "value",
  "gemini-4-hydrogen": "value",
  "gemini-3-5-flash-lite": "value",
  "gemini-3-1-flash-lite": "value",
  "gemini-2-5-flash-lite": "value",
  "gemini-2-0-flash": "value",
  // DeepSeek
  "deepseek-v4-pro-preview": "flagship",
  "r1-0528": "flagship",
  "r1": "flagship",
  "v3-2": "mainstream",
  "v3-1": "mainstream",
  "v3": "mainstream",
  "deepseek-v4-1-flash": "value",
  "deepseek-v4-flash-preview": "value",
  // Meta
  "muse-wonder": "flagship",
  "llama-4-maverick": "flagship",
  "llama-4-scout": "mainstream",
  "llama-3-3": "mainstream",
  "llama-3-1": "mainstream",
  "muse-glimmer-1-5": "value",
  "muse-ember-1-1": "value",
  // Mistral
  "mistral-large-4": "flagship",
  "mistral-large-2": "flagship",
  "mistral-5-flash": "mainstream",
  "mistral-medium-3-5": "mainstream",
  "mistral-medium": "mainstream",
  "mistral-ocr-4": "mainstream",
  "codestral": "mainstream",
  "mistral-5-nano": "value",
  "mistral-small-4": "value",
  "mistral-small": "value",
  "leanstral": "value",
  "voxtral-tts": "value",
};

export function inferTier(model: Model): PositioningTier {
  if (EXPLICIT_TIER[model.id]) return EXPLICIT_TIER[model.id];
  const lower = `${model.id} ${model.name}`.toLowerCase();
  if (/(astra|opus|fable|mythos|wonder|carbon|argon|large|pro\b|\bo3\b|\bo1\b|\br1\b)/.test(lower)) {
    return "flagship";
  }
  if (/(haiku|lite|mini|nano|small|luna|ember|hydrogen|flash\b|turbo)/.test(lower)) {
    return "value";
  }
  const inp = model.pricing.input;
  if (typeof inp === "number") {
    if (inp >= 4) return "flagship";
    if (inp <= 0.6) return "value";
  }
  return "mainstream";
}

export function classifyCapabilities(capabilities: string[]): {
  buckets: Exclude<CapabilityFilter, "all">[];
  primary: Exclude<CapabilityFilter, "all"> | "text";
} {
  const set = new Set(capabilities.map((c) => c.toLowerCase()));
  const buckets: Exclude<CapabilityFilter, "all">[] = [];
  if (set.has("reasoning") || set.has("extended-thinking") || set.has("thinking") || set.has("formal-methods")) {
    buckets.push("reasoning");
  }
  if (set.has("code") || set.has("tool-use") || set.has("function-calling") || set.has("fill-in-middle")) {
    buckets.push("coding");
  }
  if (set.has("vision")) {
    buckets.push("vision");
  }
  if (set.has("audio") || set.has("video") || set.has("speech") || set.has("text-to-speech") || set.has("realtime")) {
    buckets.push("av");
  }
  const primary: Exclude<CapabilityFilter, "all"> | "text" =
    buckets.includes("av") && !buckets.includes("reasoning")
      ? "av"
      : buckets.includes("reasoning")
        ? "reasoning"
        : buckets.includes("vision")
          ? "vision"
          : buckets.includes("coding")
            ? "coding"
            : "text";
  return { buckets, primary };
}

export function buildPositionedModels(providers: Provider[]): PositionedModel[] {
  const out: PositionedModel[] = [];
  for (const p of providers) {
    for (const m of p.models) {
      if (m.status === "deprecated") continue;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(m.releaseDate)) continue;
      const { buckets, primary } = classifyCapabilities(m.capabilities);
      const apiKey = CRAZYROUTER_ID_ALIAS[m.id] || m.id;
      const live = apiModel(apiKey);
      out.push({
        id: m.id,
        name: m.name,
        providerSlug: p.provider,
        providerName: p.displayName,
        providerColor: p.color,
        status: m.status,
        releaseDate: m.releaseDate,
        contextWindow: m.contextWindow,
        tier: inferTier(m),
        capabilities: m.capabilities,
        capabilityBuckets: buckets,
        primaryCapability: primary,
        vendorInput: m.pricing.input,
        vendorOutput: m.pricing.output,
        priceUnit: m.pricing.unit || "1M",
        crazyrouterInput: live ? live.input : null,
        crazyrouterOutput: live ? live.output : null,
        crazyrouterModelId: live ? live.model : null,
        crazyrouterPriceTier:
          live && live.billingMode === "time_tiered"
            ? live.tiers[0]?.name ?? "peak"
            : null,
      });
    }
  }
  out.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate) || a.id.localeCompare(b.id));
  return out;
}

export const TIMELINE_WIDTH = 1120;
const LEFT = 116;
const RIGHT = 1080;
const LABEL_WIDTH = 164;
const DAY = 86_400_000;

export function selectRecentPositioned(
  models: PositionedModel[],
  providerFilter: string = "all",
  capabilityFilter: CapabilityFilter = "all",
  limit: number = 12,
): PositionedModel[] {
  return models
    .filter((m) => providerFilter === "all" || m.providerSlug === providerFilter)
    .filter((m) => capabilityFilter === "all" || m.capabilityBuckets.includes(capabilityFilter))
    .slice(0, limit);
}

export function layoutModelTimeline(models: PositionedModel[]) {
  if (!models.length) return null;
  const dates = models.map((m) => Date.parse(`${m.releaseDate}T00:00:00Z`));
  const first = Math.min(...dates);
  const last = Math.max(...dates);
  const start = first === last ? first - 15 * DAY : first;
  const end = first === last ? last + 15 * DAY : last;
  const xFor = (time: number) => LEFT + ((time - start) / (end - start)) * (RIGHT - LEFT);

  let top = 24;
  const points: {
    model: PositionedModel;
    x: number;
    y: number;
    labelX: number;
  }[] = [];
  const lanes: { tier: PositioningTier; top: number; height: number }[] = [];

  for (const tier of POSITIONING_TIERS) {
    const tracks: { start: number; end: number }[][] = [];
    const tierModels = models
      .filter((m) => m.tier === tier)
      .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate) || a.id.localeCompare(b.id));

    for (const model of tierModels) {
      const x = xFor(Date.parse(`${model.releaseDate}T00:00:00Z`));
      const labelX = x + 22 + LABEL_WIDTH <= TIMELINE_WIDTH - 16 ? x + 22 : x - 22 - LABEL_WIDTH;
      const interval = {
        start: Math.min(x - 15, labelX),
        end: Math.max(x + 15, labelX + LABEL_WIDTH),
      };
      let track = tracks.findIndex((items) =>
        items.every((item) => interval.start >= item.end + 12 || interval.end + 12 <= item.start),
      );
      if (track < 0) {
        track = tracks.length;
        tracks.push([]);
      }
      tracks[track].push(interval);
      points.push({ model, x, y: top + 30 + track * 42, labelX });
    }

    const height = Math.max(76, tracks.length * 42 + 22);
    lanes.push({ tier, top, height });
    top += height;
  }

  const ticks = Array.from({ length: 5 }, (_, i) => {
    const time = Math.round((start + ((end - start) * i) / 4) / DAY) * DAY;
    return { x: xFor(time), label: new Date(time).toISOString().slice(0, 10) };
  }).filter((tick, i, all) => i === 0 || tick.label !== all[i - 1].label);

  return {
    points,
    lanes,
    ticks,
    axisY: top,
    height: top + 50,
  };
}

export const TIMELINE_I18N: Record<
  Locale,
  {
    title: string;
    intro: (count: number) => string;
    providerLabel: string;
    allProviders: string;
    capabilityLabel: string;
    axis: string;
    scrollHint: string;
    empty: string;
    details: string;
    tryApi: string;
    vendorPrice: string;
    crPrice: string;
    note: string;
    tiers: Record<PositioningTier, string>;
    capabilities: Record<CapabilityFilter | "text", string>;
  }
> = {
  en: {
    title: "Recent Model Positioning Map",
    intro: (n) => `Latest ${n} active models · Release Date × Selection Tier & Capabilities`,
    providerLabel: "Provider",
    allProviders: "All Providers",
    capabilityLabel: "Capability",
    axis: "Date",
    scrollHint: "Swipe horizontally to inspect the full timeline",
    empty: "No active models match the current filter.",
    details: "Model details",
    tryApi: "Call via Crazyrouter",
    vendorPrice: "List",
    crPrice: "Crazyrouter",
    note: "Horizontal axis shows release date; vertical lanes group models by selection tier (Flagship / Mainstream / Value), not benchmark scores. Click any node to inspect capabilities and pricing.",
    tiers: { flagship: "Flagship", mainstream: "Mainstream", value: "Value" },
    capabilities: {
      all: "All Capabilities",
      reasoning: "Reasoning",
      coding: "Code & Tools",
      vision: "Vision",
      av: "Audio / Video",
      text: "Text",
    },
  },
  zh: {
    title: "近期模型定位图",
    intro: (n) => `最近 ${n} 款在役模型 · 发布时间 × 选型级别与能力区分`,
    providerLabel: "厂商",
    allProviders: "全部厂商",
    capabilityLabel: "能力筛选",
    axis: "时间",
    scrollHint: "左右滑动查看完整时间轴",
    empty: "当前筛选条件下暂无在役模型。",
    details: "模型详情",
    tryApi: "在 Crazyrouter 调用",
    vendorPrice: "官价",
    crPrice: "Crazyrouter",
    note: "横轴按发布时间排列，纵轴按选型级别（旗舰 / 主力 / 性价比）分道，不代表跑分高低。点击任意节点可查看能力标签与实时价格。",
    tiers: { flagship: "旗舰", mainstream: "主力", value: "性价比" },
    capabilities: {
      all: "全部能力",
      reasoning: "深度推理",
      coding: "代码与工具",
      vision: "视觉多模态",
      av: "音视频与语音",
      text: "文本",
    },
  },
  ja: {
    title: "最新モデルポジショニング図",
    intro: (n) => `最新 ${n} モデル · 公開日 × 選定ティア・機能区分`,
    providerLabel: "提供元",
    allProviders: "すべて",
    capabilityLabel: "機能",
    axis: "日付",
    scrollHint: "横にスクロールして全体を表示",
    empty: "条件に一致するモデルがありません。",
    details: "モデル詳細",
    tryApi: "Crazyrouter で呼び出す",
    vendorPrice: "公式",
    crPrice: "Crazyrouter",
    note: "横軸は公開日、縦軸は選定ティア（フラッグシップ / 主力 / コスパ）で、ベンチマーク順位ではありません。ノードをクリックすると機能と料金を確認できます。",
    tiers: { flagship: "フラッグシップ", mainstream: "主力", value: "コスパ" },
    capabilities: {
      all: "すべての機能",
      reasoning: "推論",
      coding: "コード・ツール",
      vision: "ビジョン",
      av: "音声・動画",
      text: "テキスト",
    },
  },
  ko: {
    title: "최신 모델 포지셔닝 맵",
    intro: (n) => `최신 ${n}개 활성 모델 · 출시일 × 티어 및 기능 구분`,
    providerLabel: "제공사",
    allProviders: "전체 제공사",
    capabilityLabel: "기능",
    axis: "출시일",
    scrollHint: "가로로 스크롤하여 전체 타임라인 보기",
    empty: "현재 필터와 일치하는 모델이 없습니다.",
    details: "모델 상세",
    tryApi: "Crazyrouter에서 호출",
    vendorPrice: "공식가",
    crPrice: "Crazyrouter",
    note: "가로축은 출시일, 세로 레인은 선정 티어(플래그십 / 메인스트림 / 가성비)이며 벤치마크 점수가 아닙니다. 노드를 클릭해 기능과 요금을 확인하세요.",
    tiers: { flagship: "플래그십", mainstream: "메인스트림", value: "가성비" },
    capabilities: {
      all: "전체 기능",
      reasoning: "추론",
      coding: "코드·도구",
      vision: "비전",
      av: "오디오·비디오",
      text: "텍스트",
    },
  },
  ru: {
    title: "Карта позиционирования моделей",
    intro: (n) => `${n} последних активных моделей · Дата выхода × класс и возможности`,
    providerLabel: "Провайдер",
    allProviders: "Все провайдеры",
    capabilityLabel: "Возможности",
    axis: "Дата",
    scrollHint: "Прокрутите по горизонтали для просмотра всей шкалы",
    empty: "Нет активных моделей по выбранному фильтру.",
    details: "Подробнее",
    tryApi: "Вызвать в Crazyrouter",
    vendorPrice: "Офиц.",
    crPrice: "Crazyrouter",
    note: "Горизонтальная ось — дата релиза, полосы — класс выбора (Флагман / Основной / Выгодный), а не баллы бенчмарков. Нажмите на точку, чтобы увидеть возможности и цены.",
    tiers: { flagship: "Флагман", mainstream: "Основной", value: "Выгодный" },
    capabilities: {
      all: "Все возможности",
      reasoning: "Рассуждение",
      coding: "Код и API",
      vision: "Зрение",
      av: "Аудио / Видео",
      text: "Текст",
    },
  },
  pt: {
    title: "Mapa de Posicionamento de Modelos",
    intro: (n) => `${n} modelos ativos recentes · Data × Nível e Capacidades`,
    providerLabel: "Provedor",
    allProviders: "Todos",
    capabilityLabel: "Capacidade",
    axis: "Data",
    scrollHint: "Deslize na horizontal para ver a linha do tempo completa",
    empty: "Nenhum modelo ativo corresponde ao filtro atual.",
    details: "Detalhes do modelo",
    tryApi: "Usar no Crazyrouter",
    vendorPrice: "Oficial",
    crPrice: "Crazyrouter",
    note: "O eixo horizontal mostra a data de lançamento; as faixas agrupam por nível de escolha (Topo / Principal / Custo-benefício), não por pontuação. Clique em um nó para ver capacidades e preços.",
    tiers: { flagship: "Topo", mainstream: "Principal", value: "Custo-benefício" },
    capabilities: {
      all: "Todas as capacidades",
      reasoning: "Raciocínio",
      coding: "Código e Ferramentas",
      vision: "Visão",
      av: "Áudio / Vídeo",
      text: "Texto",
    },
  },
};
