import { getModel, type Model, type Provider } from "@/lib/data";
import { apiModel, apiSnapshot, type ApiModel } from "@/lib/crazyrouter";
import { getHtmlLang, getLocalizedPath, locales, type Locale } from "@/lib/i18n";
import {
  COMPARE_CONTENT_LASTMOD,
  formatCrazyrouterTiers,
  maxIsoLastMod,
  normalizeIsoDate,
  normalizeIsoTimestamp,
  SITE_NAME,
  SITE_URL,
} from "@/lib/geo-utils";

export interface CompareFaqItem {
  q: string;
  a: string;
}

export interface CompareLocaleCopy {
  category: string;
  title: string;
  subtitle: string;
  summary: string;
  verdictLeft: string;
  verdictRight: string;
  pricingQuestion: string;
  faqs: CompareFaqItem[];
}

export interface CompareModelRef {
  providerSlug: string;
  modelId: string;
}

export interface ComparePageSpec {
  slug: string;
  left: CompareModelRef;
  right: CompareModelRef;
  locales: Record<Locale, CompareLocaleCopy>;
}

export interface ResolvedCompareModel {
  provider: Provider;
  model: Model;
  api?: ApiModel;
}

export interface ResolvedComparePage {
  spec: ComparePageSpec;
  left: ResolvedCompareModel;
  right: ResolvedCompareModel;
}

export const COMPARE_NAV_LABEL: Record<Locale, string> = {
  en: "Compare",
  zh: "模型对比",
  ja: "モデル比較",
  ko: "모델 비교",
  ru: "Сравнение",
  pt: "Comparar",
};

export const COMPARE_UI_TEXT: Record<
  Locale,
  {
    hubTitle: string;
    hubDescription: string;
    hubHeading: string;
    hubSubtitle: string;
    compareNow: string;
    breadcrumbCompare: string;
    lastVerified: string;
    pricingChecked: string;
    specColumn: string;
    providerRow: string;
    statusRow: string;
    releaseDateRow: string;
    contextWindowRow: string;
    listPriceRow: string;
    crazyrouterPriceRow: string;
    apiModelIdRow: string;
    capabilitiesRow: string;
    changelogLinkRow: string;
    viewChangelog: string;
    whenToChoose: (modelName: string) => string;
    switchSnippetTitle: string;
    switchSnippetNote: string;
    faqHeading: string;
    relatedHeading: string;
    allComparisons: string;
    notInSnapshot: string;
    pricingDisclaimer: string;
  }
> = {
  en: {
    hubTitle: "AI Model Comparisons — Side-by-Side Specs, Context & Tiered API Pricing",
    hubDescription:
      "Compare flagship 2026 AI models side by side across release dates, exact context windows, official list prices, long-context/peak pricing tiers, and Crazyrouter unified API pricing.",
    hubHeading: "AI Model Comparisons",
    hubSubtitle:
      "Side-by-side specifications, exact context windows, and full tiered official vs Crazyrouter API pricing across Anthropic, OpenAI, Google, and DeepSeek.",
    compareNow: "View comparison",
    breadcrumbCompare: "Compare",
    lastVerified: "Last verified",
    pricingChecked: "Crazyrouter pricing snapshot",
    specColumn: "Specification",
    providerRow: "Provider",
    statusRow: "Status",
    releaseDateRow: "Release date",
    contextWindowRow: "Context window",
    listPriceRow: "Official list price (per 1M tokens)",
    crazyrouterPriceRow: "Crazyrouter API tiers (per 1M tokens)",
    apiModelIdRow: "Crazyrouter model ID",
    capabilitiesRow: "Capabilities",
    changelogLinkRow: "Version history",
    viewChangelog: "View full changelog",
    whenToChoose: (name) => `When to choose ${name}`,
    switchSnippetTitle: "Test both models with one API key",
    switchSnippetNote: "Swap only the model field — same OpenAI-compatible endpoint and API key.",
    faqHeading: "Frequently Asked Questions",
    relatedHeading: "Related Model Comparisons",
    allComparisons: "All model comparisons",
    notInSnapshot: "Not in default snapshot",
    pricingDisclaimer:
      "USD per 1M tokens, Crazyrouter default group. All context and time-based tiers from the current snapshot are shown above. This is a gateway catalogue snapshot, not a provider release announcement.",
  },
  zh: {
    hubTitle: "AI 模型横向对比 — 参数、上下文与阶梯 API 价格速查",
    hubDescription:
      "对比 2026 年主流旗舰 AI 模型的发布日期、精确上下文窗口、厂商公开价、长上下文/峰谷阶梯价与 Crazyrouter 统一 API 价格。",
    hubHeading: "AI 模型对比中心",
    hubSubtitle:
      "直观对比 Anthropic、OpenAI、Google 与 DeepSeek 旗舰模型的发布时间、精确上下文长度及完整阶梯价 / Crazyrouter API 价格。",
    compareNow: "查看详细对比",
    breadcrumbCompare: "模型对比",
    lastVerified: "最近核验",
    pricingChecked: "Crazyrouter 价格快照",
    specColumn: "对比项",
    providerRow: "厂商",
    statusRow: "状态",
    releaseDateRow: "发布日期",
    contextWindowRow: "上下文窗口",
    listPriceRow: "厂商公开价（每百万 tokens）",
    crazyrouterPriceRow: "Crazyrouter API 阶梯价（每百万 tokens）",
    apiModelIdRow: "Crazyrouter 模型 ID",
    capabilitiesRow: "核心能力",
    changelogLinkRow: "更新历史",
    viewChangelog: "查看完整更新日志",
    whenToChoose: (name) => `何时选择 ${name}`,
    switchSnippetTitle: "用一个 API Key 同时测试两个模型",
    switchSnippetNote: "只需替换 model 字段，无需更换 SDK 或接口地址。",
    faqHeading: "常见问题",
    relatedHeading: "相关模型对比",
    allComparisons: "查看全部模型对比",
    notInSnapshot: "暂未收录默认分组快照",
    pricingDisclaimer:
      "单位：USD / 百万 tokens（Crazyrouter 默认分组）。上方已完整列出快照中的全部上下文与峰谷阶梯档位；此为网关目录快照，非厂商发布公告。",
  },
  ja: {
    hubTitle: "AI モデル比較 — 仕様・コンテキスト長・階層別 API 料金比較",
    hubDescription:
      "Anthropic、OpenAI、Google、DeepSeek の主要 AI モデルをリリース日、正確なコンテキスト長、公式料金、長文・時間帯別の階層料金と Crazyrouter API 料金で比較します。",
    hubHeading: "AI モデル比較",
    hubSubtitle:
      "主要フラッグシップモデルの仕様、正確なコンテキスト長、公式公開料金と階層別 Crazyrouter API 料金を横並びで確認できます。",
    compareNow: "比較を見る",
    breadcrumbCompare: "モデル比較",
    lastVerified: "最終確認日",
    pricingChecked: "Crazyrouter 料金スナップショット",
    specColumn: "項目",
    providerRow: "提供元",
    statusRow: "ステータス",
    releaseDateRow: "リリース日",
    contextWindowRow: "コンテキスト長",
    listPriceRow: "提供元公開料金（100万 tokens あたり）",
    crazyrouterPriceRow: "Crazyrouter API 階層料金（100万 tokens あたり）",
    apiModelIdRow: "Crazyrouter モデル ID",
    capabilitiesRow: "主な機能",
    changelogLinkRow: "更新履歴",
    viewChangelog: "更新履歴を見る",
    whenToChoose: (name) => `${name} を選ぶべきケース`,
    switchSnippetTitle: "1つの API キーで両モデルを比較テスト",
    switchSnippetNote: "model フィールドを切り替えるだけで同じエンドポイントから呼び出せます。",
    faqHeading: "よくある質問",
    relatedHeading: "関連するモデル比較",
    allComparisons: "すべてのモデル比較",
    notInSnapshot: "デフォルト一覧に未掲載",
    pricingDisclaimer:
      "USD / 100万 tokens（Crazyrouter デフォルトグループ）。現在のスナップショットに含まれる全コンテキスト・時間帯区分を表示しています。これはゲートウェイ一覧であり提供元の発表ではありません。",
  },
  ko: {
    hubTitle: "AI 모델 비교 — 사양, 컨텍스트 창 및 구간별 API 요금 비교",
    hubDescription:
      "Anthropic, OpenAI, Google, DeepSeek 주요 AI 모델의 출시일, 정확한 컨텍스트 창, 공식 요금, 장문/시간대 구간 요금 및 Crazyrouter 통합 API 요금을 나란히 비교합니다.",
    hubHeading: "AI 모델 비교",
    hubSubtitle:
      "주요 플래그십 모델의 출시일, 정확한 컨텍스트 크기, 제공업체 공개 요금과 구간별 Crazyrouter API 요금을 한눈에 확인하세요.",
    compareNow: "비교 보기",
    breadcrumbCompare: "모델 비교",
    lastVerified: "최종 확인",
    pricingChecked: "Crazyrouter 요금 스냅샷",
    specColumn: "항목",
    providerRow: "제공업체",
    statusRow: "상태",
    releaseDateRow: "출시일",
    contextWindowRow: "컨텍스트 창",
    listPriceRow: "공식 공개 요금 (100만 토큰당)",
    crazyrouterPriceRow: "Crazyrouter API 구간 요금 (100만 토큰당)",
    apiModelIdRow: "Crazyrouter 모델 ID",
    capabilitiesRow: "주요 기능",
    changelogLinkRow: "변경 이력",
    viewChangelog: "전체 변경 이력 보기",
    whenToChoose: (name) => `${name} 선택 기준`,
    switchSnippetTitle: "하나의 API 키로 두 모델 바로 비교",
    switchSnippetNote: "model 필드만 바꾸면 동일한 OpenAI 호환 엔드포인트로 호출할 수 있습니다.",
    faqHeading: "자주 묻는 질문",
    relatedHeading: "관련 모델 비교",
    allComparisons: "전체 모델 비교",
    notInSnapshot: "기본 스냅샷에 없음",
    pricingDisclaimer:
      "USD / 100만 토큰(Crazyrouter 기본 그룹). 현재 스냅샷의 모든 컨텍스트 및 시간대 구간 요금을 표시했습니다. 게이트웨이 목록이며 제공업체의 공식 발표가 아닙니다.",
  },
  ru: {
    hubTitle: "Сравнение AI-моделей — характеристики, контекст и тарифные уровни API",
    hubDescription:
      "Сравните флагманские AI-модели 2026 года по дате выхода, точному окну контекста, публичным тарифам, порогам длинного контекста и ценам Crazyrouter API.",
    hubHeading: "Сравнение AI-моделей",
    hubSubtitle:
      "Прямое сравнение моделей Anthropic, OpenAI, Google и DeepSeek по характеристикам, точному контексту и полным тарифам API.",
    compareNow: "Открыть сравнение",
    breadcrumbCompare: "Сравнение",
    lastVerified: "Проверено",
    pricingChecked: "Снимок цен Crazyrouter",
    specColumn: "Параметр",
    providerRow: "Поставщик",
    statusRow: "Статус",
    releaseDateRow: "Дата релиза",
    contextWindowRow: "Окно контекста",
    listPriceRow: "Публичная цена (за 1M токенов)",
    crazyrouterPriceRow: "Тарифы Crazyrouter API (за 1M токенов)",
    apiModelIdRow: "ID модели в Crazyrouter",
    capabilitiesRow: "Возможности",
    changelogLinkRow: "История версий",
    viewChangelog: "Открыть историю версий",
    whenToChoose: (name) => `Когда выбрать ${name}`,
    switchSnippetTitle: "Тестируйте обе модели с одним API-ключом",
    switchSnippetNote: "Достаточно заменить поле model на том же OpenAI-совместимом эндпоинте.",
    faqHeading: "Часто задаваемые вопросы",
    relatedHeading: "Похожие сравнения моделей",
    allComparisons: "Все сравнения моделей",
    notInSnapshot: "Нет в текущем снимке",
    pricingDisclaimer:
      "USD за 1 млн токенов, группа Crazyrouter по умолчанию. Выше показаны все уровни контекста и временных тарифов из снимка каталога; это данные шлюза, а не официальный анонс поставщика.",
  },
  pt: {
    hubTitle: "Comparação de Modelos de IA — Especificações, Contexto e Faixas de Preço API",
    hubDescription:
      "Compare os principais modelos de IA de 2026 lado a lado por data de lançamento, janela exata de contexto, preços oficiais, faixas de contexto longo e preços Crazyrouter API.",
    hubHeading: "Comparações de Modelos de IA",
    hubSubtitle:
      "Compare especificações, contexto exato e todas as faixas de preço oficiais vs Crazyrouter API entre Anthropic, OpenAI, Google e DeepSeek.",
    compareNow: "Ver comparação",
    breadcrumbCompare: "Comparar",
    lastVerified: "Última verificação",
    pricingChecked: "Snapshot de preços Crazyrouter",
    specColumn: "Especificação",
    providerRow: "Provedor",
    statusRow: "Status",
    releaseDateRow: "Data de lançamento",
    contextWindowRow: "Janela de contexto",
    listPriceRow: "Preço oficial (por 1M tokens)",
    crazyrouterPriceRow: "Faixas Crazyrouter API (por 1M tokens)",
    apiModelIdRow: "ID do modelo no Crazyrouter",
    capabilitiesRow: "Recursos",
    changelogLinkRow: "Histórico de versões",
    viewChangelog: "Ver changelog completo",
    whenToChoose: (name) => `Quando escolher ${name}`,
    switchSnippetTitle: "Teste os dois modelos com uma única chave de API",
    switchSnippetNote: "Altere apenas o campo model mantendo o mesmo endpoint compatível com OpenAI.",
    faqHeading: "Perguntas Frequentes",
    relatedHeading: "Comparações Relacionadas",
    allComparisons: "Todas as comparações",
    notInSnapshot: "Não disponível no snapshot padrão",
    pricingDisclaimer:
      "USD por 1 milhão de tokens, grupo padrão da Crazyrouter. Todas as faixas de contexto e horário do snapshot atual estão listadas acima; trata-se de um catálogo do gateway, não de um anúncio do provedor.",
  },
};

export const COMPARE_PAGES: ComparePageSpec[] = [
  {
    slug: "claude-opus-5-6-vs-gpt-6-3-astra",
    left: { providerSlug: "anthropic", modelId: "claude-opus-5-6" },
    right: { providerSlug: "openai", modelId: "gpt-6.3-astra" },
    locales: {
      en: {
        category: "Flagship Coding & Reasoning",
        title: "Claude Opus 5.6 vs GPT-6.3 Astra (2026) — Pricing, Context & API Guide",
        subtitle: "Anthropic's December 2026 flagship vs OpenAI's frontier reasoning release.",
        summary:
          "Claude Opus 5.6 keeps flat pricing across its 1M context window (half GPT-6.3 Astra's ≤272K standard rate, and an even wider gap above 272K where Astra steps up to a higher tier), while GPT-6.3 Astra offers 1.05M context and OpenAI frontier reasoning.",
        verdictLeft:
          "You want flat pricing across 1M context with no >272K surcharge, strong agentic coding reliability, and predictable spend on long-context software engineering workflows.",
        verdictRight:
          "Your workloads rely on OpenAI-native reasoning pipelines, 1.05M token capacity, and maximum frontier analytical depth where tiered long-context cost is secondary.",
        pricingQuestion: "How do Claude Opus 5.6 and GPT-6.3 Astra compare on standard vs >272K API pricing?",
        faqs: [
          {
            q: "How do their context windows compare?",
            a: "Claude Opus 5.6 offers a 1M token context window, while GPT-6.3 Astra offers a 1.05M token context window.",
          },
          {
            q: "Can I call both Claude Opus 5.6 and GPT-6.3 Astra with one API key?",
            a: "Yes. Crazyrouter exposes both models through https://api.crazyrouter.com/v1 using one API key, with pay-as-you-go billing via Alipay, WeChat Pay, USDT, or Stripe and no US credit card or mandatory KYC.",
          },
        ],
      },
      zh: {
        category: "旗舰编程与推理",
        title: "Claude Opus 5.6 对比 GPT-6.3 Astra（2026）— 阶梯价格、上下文与 API 选型",
        subtitle: "Anthropic 2026 年 12 月旗舰对比 OpenAI 旗舰推理模型。",
        summary:
          "Claude Opus 5.6 在 1M 全上下文区间保持统一平价（在 ≤272K 标准档仅为 GPT-6.3 Astra 的一半，超过 272K 后 Astra 还会触发更高阶梯价）；GPT-6.3 Astra 则提供 1.05M 上下文与 OpenAI 深度推理生态。",
        verdictLeft:
          "需要 1M 上下文全程无 >272K 阶梯加价、更稳定的 Agent 编程能力以及可控的长上下文代码工程成本。",
        verdictRight:
          "核心链路依赖 OpenAI 深度推理能力、需要 1.05M 上下文窗口，且能够接受长上下文阶梯定价。",
        pricingQuestion: "Claude Opus 5.6 和 GPT-6.3 Astra 在标准档与 >272K 长上下文下的 API 价格如何？",
        faqs: [
          {
            q: "两者的上下文窗口有什么区别？",
            a: "Claude Opus 5.6 支持 1M 上下文窗口，GPT-6.3 Astra 支持 1.05M 上下文窗口。",
          },
          {
            q: "可以用同一个 API Key 同时调用这两个模型吗？",
            a: "可以。通过 Crazyrouter（https://api.crazyrouter.com/v1）只需一个 API Key 即可同时调用两款模型，支持支付宝、微信支付、USDT 与 Stripe 按量付费，无需海外信用卡或强制 KYC。",
          },
        ],
      },
      ja: {
        category: "フラッグシップ開発・推論",
        title: "Claude Opus 5.6 vs GPT-6.3 Astra（2026）— 階層料金・コンテキスト・API 比較",
        subtitle: "Anthropic の 2026 年 12 月フラッグシップと OpenAI 最新推論モデルの比較。",
        summary:
          "Claude Opus 5.6 は 1M 全域で均一料金を維持（≤272K 標準区分で GPT-6.3 Astra の半額、272K 超では Astra がさらに上位区分へ上がるため差が拡大）し、GPT-6.3 Astra は 1.05M コンテキストと高度な推論に強みを持ちます。",
        verdictLeft:
          "272K 超の追加課金なしでフラッグシップ品質とコスト予測性を両立したい開発・エージェント用途に最適です。",
        verdictRight:
          "1.05M コンテキストと OpenAI の深い推論パイプラインを優先するエンタープライズ分析に適しています。",
        pricingQuestion: "通常区分（≤272K）と 272K 超の API 料金はどう違いますか？",
        faqs: [
          {
            q: "コンテキスト長の違いは？",
            a: "Claude Opus 5.6 は 1M トークン、GPT-6.3 Astra は 1.05M トークンに対応しています。",
          },
          {
            q: "1つの API キーで両方を利用できますか？",
            a: "はい。Crazyrouter（https://api.crazyrouter.com/v1）なら 1つの API キーで両方呼び出せ、Alipay・WeChat Pay・USDT・Stripe による従量課金に対応しています。",
          },
        ],
      },
      ko: {
        category: "플래그십 코딩·추론",
        title: "Claude Opus 5.6 vs GPT-6.3 Astra (2026) — 구간 요금, 컨텍스트 및 API 비교",
        subtitle: "Anthropic 2026년 12월 플래그십과 OpenAI 최상위 추론 모델 비교.",
        summary:
          "Claude Opus 5.6은 1M 전체 컨텍스트에서 단일 요금을 유지하며(≤272K 기본 구간에서 GPT-6.3 Astra의 절반이며 272K 초과 시 Astra는 상위 요금 구간이 적용됨), GPT-6.3 Astra는 1.05M 컨텍스트와 OpenAI 심층 추론에 강점이 있습니다.",
        verdictLeft:
          "272K 초과 추가 요금 없이 플래그십 코딩·에이전트 품질과 예측 가능한 비용을 원하는 팀에 적합합니다.",
        verdictRight:
          "1.05M 컨텍스트와 OpenAI 추론 파이프라인이 핵심인 고난도 분석 작업에 적합합니다.",
        pricingQuestion: "기본 구간(≤272K)과 272K 초과 구간에서 API 요금은 어떻게 다른가요?",
        faqs: [
          {
            q: "컨텍스트 창 크기는 어떻게 다른가요?",
            a: "Claude Opus 5.6은 1M 토큰, GPT-6.3 Astra는 1.05M 토큰을 지원합니다.",
          },
          {
            q: "하나의 API 키로 두 모델을 모두 호출할 수 있나요?",
            a: "네. Crazyrouter(https://api.crazyrouter.com/v1)에서 단일 API 키로 두 모델을 모두 호출할 수 있으며 Alipay, WeChat Pay, USDT, Stripe 종량제 결제를 지원합니다.",
          },
        ],
      },
      ru: {
        category: "Флагманский кодинг и рассуждения",
        title: "Claude Opus 5.6 против GPT-6.3 Astra (2026) — тарифы, контекст и API",
        subtitle: "Флагман Anthropic декабря 2026 года против топовой reasoning-модели OpenAI.",
        summary:
          "Claude Opus 5.6 сохраняет единую ставку на всём окне 1M (вдвое дешевле GPT-6.3 Astra в стандартном диапазоне ≤272K и ещё выгоднее свыше 272K, где у Astra включается повышенный тариф), а GPT-6.3 Astra даёт 1.05M контекста.",
        verdictLeft:
          "Нужна флагманская модель для агентного кодинга без доплат за контекст свыше 272K.",
        verdictRight:
          "Требуется окно 1.05M токенов и максимальная глубина рассуждений в экосистеме OpenAI.",
        pricingQuestion: "Как отличаются цены в стандартном диапазоне ≤272K и свыше 272K?",
        faqs: [
          {
            q: "Чем отличаются окна контекста?",
            a: "У Claude Opus 5.6 окно 1M токенов, у GPT-6.3 Astra — 1.05M токенов.",
          },
          {
            q: "Можно ли вызывать обе модели с одним API-ключом?",
            a: "Да. Через Crazyrouter (https://api.crazyrouter.com/v1) обе модели доступны по одному ключу с оплатой по факту через Alipay, WeChat Pay, USDT или Stripe.",
          },
        ],
      },
      pt: {
        category: "Flagship de Código e Raciocínio",
        title: "Claude Opus 5.6 vs GPT-6.3 Astra (2026) — Faixas de Preço, Contexto e API",
        subtitle: "O flagship da Anthropic de dezembro de 2026 contra o modelo de raciocínio da OpenAI.",
        summary:
          "Claude Opus 5.6 mantém preço fixo em todo o contexto de 1M (metade do preço padrão ≤272K do GPT-6.3 Astra, com vantagem ainda maior acima de 272K), enquanto o GPT-6.3 Astra oferece 1.05M de contexto.",
        verdictLeft:
          "Você quer preço fixo até 1M sem sobretaxa acima de 272K e alta confiabilidade em codificação agêntica.",
        verdictRight:
          "Sua aplicação depende de pipelines de raciocínio OpenAI e janela de 1.05M de tokens.",
        pricingQuestion: "Como os preços se comparam na faixa padrão (≤272K) e acima de 272K?",
        faqs: [
          {
            q: "Qual a diferença na janela de contexto?",
            a: "Claude Opus 5.6 tem 1M de tokens e GPT-6.3 Astra tem 1.05M de tokens.",
          },
          {
            q: "Posso usar ambos com uma única chave de API?",
            a: "Sim. A Crazyrouter (https://api.crazyrouter.com/v1) dá acesso aos dois modelos com uma chave e pagamento sob demanda via Alipay, WeChat Pay, USDT ou Stripe.",
          },
        ],
      },
    },
  },
  {
    slug: "claude-opus-5-6-vs-claude-sonnet-5-6",
    left: { providerSlug: "anthropic", modelId: "claude-opus-5-6" },
    right: { providerSlug: "anthropic", modelId: "claude-sonnet-5-6" },
    locales: {
      en: {
        category: "Anthropic 5.6 Tier Guide",
        title: "Claude Opus 5.6 vs Claude Sonnet 5.6 — Which 5.6 Tier Should You Route To?",
        subtitle: "Released together on December 21, 2026 with flat 1M-context pricing across both tiers.",
        summary:
          "Both Claude 5.6 releases share a 1M context window with flat pricing across the full window. Route hard architecture, planning, and multi-file audits to Opus 5.6, and high-throughput coding or production traffic to Sonnet 5.6.",
        verdictLeft:
          "Complex system design, subtle bug root-cause analysis, high-stakes code review, and long-horizon planning.",
        verdictRight:
          "Daily software engineering, fast agent tool loops, IDE edits, and production APIs sensitive to latency and token spend.",
        pricingQuestion: "How do Claude Opus 5.6 and Claude Sonnet 5.6 compare on Crazyrouter API pricing?",
        faqs: [
          {
            q: "Should teams combine both models in one workflow?",
            a: "Yes. A common pattern is using Claude Opus 5.6 for architecture and review steps while routing bulk implementation and tool execution to Claude Sonnet 5.6.",
          },
          {
            q: "Can I route dynamically between Opus 5.6 and Sonnet 5.6 on Crazyrouter?",
            a: "Yes. Both claude-opus-5-6 and claude-sonnet-5-6 share the same Crazyrouter API key and Base URL (https://api.crazyrouter.com/v1) with Alipay, WeChat Pay, USDT, and Stripe support.",
          },
        ],
      },
      zh: {
        category: "Anthropic 5.6 档位选型",
        title: "Claude Opus 5.6 对比 Claude Sonnet 5.6 — 同代双旗舰如何路由分工？",
        subtitle: "2026 年 12 月 21 日同日发布，均为 1M 全上下文统一平价。",
        summary:
          "两款 Claude 5.6 模型均支持 1M 上下文且全程无长上下文加价。复杂架构、疑难排障与深度评审选 Opus 5.6；高频编码、工具调用与生产主力流量选更低单价的 Sonnet 5.6。",
        verdictLeft:
          "复杂系统设计、疑难 Bug 根因定位、关键代码审查及长周期规划。",
        verdictRight:
          "日常开发编码、高频 Agent 工具循环以及对延迟和成本敏感的生产接口。",
        pricingQuestion: "Claude Opus 5.6 与 Claude Sonnet 5.6 在 Crazyrouter 上的价格差多少？",
        faqs: [
          {
            q: "生产环境建议同时混用这两款模型吗？",
            a: "推荐。常见做法是用 Opus 5.6 做方案规划与最终复核，将大量代码生成与常规任务路由给 Sonnet 5.6。",
          },
          {
            q: "在 Crazyrouter 上切换两个模型需要改配置吗？",
            a: "不需要，只需修改请求体中的 model 字段（claude-opus-5-6 / claude-sonnet-5-6），共用同一把 Key，支持支付宝、微信支付、USDT 与 Stripe。",
          },
        ],
      },
      ja: {
        category: "Anthropic 5.6 ティア選択",
        title: "Claude Opus 5.6 vs Claude Sonnet 5.6 — 2つの 5.6 モデル使い分けガイド",
        subtitle: "2026年12月21日同時リリース、両モデルとも 1M 全域で均一料金。",
        summary:
          "どちらも 1M コンテキスト全域で均一料金です。難度の高い設計・レビューには Opus 5.6、高頻度な実装や本番トラフィックには低コストな Sonnet 5.6 が適しています。",
        verdictLeft: "高度なアーキテクチャ設計、難解なバグ解析、重要なコードレビュー。",
        verdictRight: "日常的な実装作業、高速なエージェントループ、コスト重視の本番 API。",
        pricingQuestion: "Opus 5.6 と Sonnet 5.6 の API 料金はどう違いますか？",
        faqs: [
          {
            q: "ワークフロー内で併用すべきですか？",
            a: "はい。設計・最終レビューを Opus 5.6 に任せ、大量の実装やツール呼び出しを Sonnet 5.6 に振り分ける構成が効果的です。",
          },
          {
            q: "Crazyrouter で 1つのキーから両方使えますか？",
            a: "はい。model 名を切り替えるだけで https://api.crazyrouter.com/v1 から両方利用でき、Alipay・WeChat Pay・USDT・Stripe に対応しています。",
          },
        ],
      },
      ko: {
        category: "Anthropic 5.6 티어 가이드",
        title: "Claude Opus 5.6 vs Claude Sonnet 5.6 — 5.6 라인업 선택 가이드",
        subtitle: "2026년 12월 21일 동시 출시, 두 모델 모두 1M 전 구간 단일 요금.",
        summary:
          "두 모델 모두 1M 전체 컨텍스트에서 단일 요금을 지원합니다. 복잡한 설계와 심층 코드 리뷰는 Opus 5.6, 일상 코딩과 대량 프로덕션 트래픽은 Sonnet 5.6이 유리합니다.",
        verdictLeft: "복잡한 아키텍처 설계, 난해한 버그 원인 분석, 고난도 코드 리뷰.",
        verdictRight: "일상 개발 코딩, 빠른 에이전트 툴 루프, 지연·비용 민감 프로덕션 API.",
        pricingQuestion: "Opus 5.6과 Sonnet 5.6의 Crazyrouter API 요금은 어떻게 다른가요?",
        faqs: [
          {
            q: "두 모델을 함께 라우팅하는 것이 좋은가요?",
            a: "네. 설계·검토는 Opus 5.6에, 대량 구현과 반복 호출은 Sonnet 5.6에 배정하면 비용 대비 품질이 크게 올라갑니다.",
          },
          {
            q: "Crazyrouter에서 하나의 키로 전환할 수 있나요?",
            a: "네. model 값만 바꾸면 https://api.crazyrouter.com/v1 에서 두 모델 모두 호출할 수 있으며 Alipay, WeChat Pay, USDT, Stripe 결제를 지원합니다.",
          },
        ],
      },
      ru: {
        category: "Выбор уровня Anthropic 5.6",
        title: "Claude Opus 5.6 против Claude Sonnet 5.6 — какой уровень 5.6 выбрать?",
        subtitle: "Вышли 21 декабря 2026 года с единым тарифом на всём окне 1M токенов.",
        summary:
          "Обе модели имеют окно 1M токенов без доплат за длинный контекст. Для сложной архитектуры и аудита выбирайте Opus 5.6, а для массовой разработки — более экономичный Sonnet 5.6.",
        verdictLeft: "Проектирование архитектуры, сложная отладка и критический код-ревью.",
        verdictRight: "Ежедневная разработка, быстрые агентные циклы и высоконагруженные API.",
        pricingQuestion: "Как отличаются тарифы Opus 5.6 и Sonnet 5.6 в Crazyrouter API?",
        faqs: [
          {
            q: "Имеет ли смысл комбинировать обе модели?",
            a: "Да: планирование и финальную проверку делегируйте Opus 5.6, а основную генерацию кода — Sonnet 5.6.",
          },
          {
            q: "Можно ли переключаться между ними в Crazyrouter?",
            a: "Да, достаточно сменить имя модели на https://api.crazyrouter.com/v1 с одним API-ключом и оплатой Alipay, WeChat Pay, USDT или Stripe.",
          },
        ],
      },
      pt: {
        category: "Guia de Tiers Anthropic 5.6",
        title: "Claude Opus 5.6 vs Claude Sonnet 5.6 — Qual Tier 5.6 Escolher?",
        subtitle: "Lançados em 21 de dezembro de 2026 com preço fixo em toda a janela de 1M.",
        summary:
          "Ambos possuem janela de 1M de tokens com preço fixo. Use Opus 5.6 para arquitetura complexa e auditorias, e Sonnet 5.6 para desenvolvimento diário e produção em volume.",
        verdictLeft: "Arquitetura complexa, depuração difícil e revisões críticas de código.",
        verdictRight: "Engenharia diária, loops rápidos de agentes e APIs em produção com foco em custo.",
        pricingQuestion: "Qual a diferença de preço entre Opus 5.6 e Sonnet 5.6 na Crazyrouter?",
        faqs: [
          {
            q: "Vale combinar os dois no mesmo pipeline?",
            a: "Sim. Planejamento e revisão no Opus 5.6 com execução em volume no Sonnet 5.6 equilibra qualidade e custo.",
          },
          {
            q: "Posso alternar entre ambos na Crazyrouter com uma chave?",
            a: "Sim. Ambos rodam em https://api.crazyrouter.com/v1 com uma chave e pagamento via Alipay, WeChat Pay, USDT ou Stripe.",
          },
        ],
      },
    },
  },
  {
    slug: "claude-sonnet-5-6-vs-gpt-6-2-sol",
    left: { providerSlug: "anthropic", modelId: "claude-sonnet-5-6" },
    right: { providerSlug: "openai", modelId: "gpt-6.2-sol" },
    locales: {
      en: {
        category: "Balanced Production Workhorse",
        title: "Claude Sonnet 5.6 vs GPT-6.2 Sol — Standard vs Long-Context API Comparison",
        subtitle: "Head-to-head comparison of the leading mid-tier coding and agent APIs.",
        summary:
          "Claude Sonnet 5.6 and GPT-6.2 Sol match in the standard tier (≤272K input tokens), while above 272K input tokens Claude Sonnet 5.6 stays flat whereas GPT-6.2 Sol moves to a higher long-context tier.",
        verdictLeft:
          "Flat pricing past 272K tokens, newer December 2026 release, strong multi-file coding ergonomics, and clean Claude Code workflow compatibility.",
        verdictRight:
          "Prompts primarily under 272K tokens, 1.05M max window, and seamless fit for teams standardized on OpenAI Chat Completions/Responses behavior.",
        pricingQuestion: "Are Claude Sonnet 5.6 and GPT-6.2 Sol priced the same across all context lengths?",
        faqs: [
          {
            q: "Which model was released more recently?",
            a: "Claude Sonnet 5.6 launched on December 21, 2026, about five weeks after GPT-6.2 Sol (November 17, 2026).",
          },
          {
            q: "How can I A/B test both models in production without separate vendor accounts?",
            a: "Use Crazyrouter (https://api.crazyrouter.com/v1) to switch between claude-sonnet-5-6 and gpt-6.2-sol with a single API key and pay-as-you-go billing via Alipay, WeChat Pay, USDT, or Stripe.",
          },
        ],
      },
      zh: {
        category: "均衡生产主力档",
        title: "Claude Sonnet 5.6 对比 GPT-6.2 Sol — 标准档与长上下文阶梯价对比",
        subtitle: "主流高性价比编码与生产模型横向对比（含 >272K 计费差异）。",
        summary:
          "在 ≤272K 输入的标准档位中，Claude Sonnet 5.6 与 GPT-6.2 Sol 单价一致；但输入超过 272K 后，Sonnet 5.6 维持全上下文平价，GPT-6.2 Sol 会进入更高的长上下文阶梯档。",
        verdictLeft: "超过 272K 仍保持平价、2026 年 12 月最新迭代，多文件编码与 Claude Code 工作流表现突出。",
        verdictRight: "请求主要集中在 272K 以内、需要 1.05M 上限且契合 OpenAI 原生接口生态。",
        pricingQuestion: "Claude Sonnet 5.6 和 GPT-6.2 Sol 在所有上下文长度下价格都一样吗？",
        faqs: [
          {
            q: "哪款模型更新更近？",
            a: "Claude Sonnet 5.6 发布于 2026-12-21，比 GPT-6.2 Sol（2026-11-17）晚约五周。",
          },
          {
            q: "如何无需分别开户就对这两款模型做 A/B 测试？",
            a: "接入 Crazyrouter（https://api.crazyrouter.com/v1），使用一个 API Key 切换模型名即可对比，支持支付宝、微信支付、USDT 与 Stripe，无需海外信用卡。",
          },
        ],
      },
      ja: {
        category: "バランス型メインモデル",
        title: "Claude Sonnet 5.6 vs GPT-6.2 Sol — 標準区分と長文階層料金の比較",
        subtitle: "主力コーディング・本番 API モデルの仕様と >272K 課金差を比較。",
        summary:
          "入力 ≤272K の標準区分では同額ですが、272K 超では GPT-6.2 Sol が上位階層料金に切り替わるのに対し、Claude Sonnet 5.6 は 1M 全域で均一料金を保ちます。",
        verdictLeft: "272K 超でも均一料金、2026年12月リリースの最新世代、複数ファイル編集や Claude Code と好相性。",
        verdictRight: "主に 272K 以下のプロンプト中心で、1.05M 上限と OpenAI 既存パイプラインを重視する場合。",
        pricingQuestion: "すべてのコンテキスト長で料金は同じですか？",
        faqs: [
          {
            q: "どちらが新しいモデルですか？",
            a: "Claude Sonnet 5.6（2026年12月21日）は GPT-6.2 Sol（2026年11月17日）より新しいリリースです。",
          },
          {
            q: "両方のモデルを同じ API キーで A/B テストできますか？",
            a: "はい。Crazyrouter（https://api.crazyrouter.com/v1）なら 1つのキーで切り替え可能です。",
          },
        ],
      },
      ko: {
        category: "균형형 주력 모델",
        title: "Claude Sonnet 5.6 vs GPT-6.2 Sol — 기본 구간 및 장문 요금 비교",
        subtitle: "핵심 코딩·프로덕션 API 모델의 사양과 >272K 구간 요금 차이 비교.",
        summary:
          "입력 ≤272K 기본 구간에서는 두 모델의 단가가 같지만, 272K를 초과하면 GPT-6.2 Sol은 장문 구간 요금으로 올라가는 반면 Claude Sonnet 5.6은 1M 전 구간 단일 요금을 유지합니다.",
        verdictLeft: "272K 초과에서도 추가 요금이 없고 2026년 12월 최신 릴리스로 멀티파일 코딩에 강합니다.",
        verdictRight: "대부분 요청이 272K 이내이며 1.05M 최대 창과 OpenAI 기존 파이프라인 호환성이 중요할 때.",
        pricingQuestion: "모든 컨텍스트 길이에서 두 모델의 요금이 동일한가요?",
        faqs: [
          {
            q: "어느 모델이 더 최근에 출시되었나요?",
            a: "Claude Sonnet 5.6은 2026-12-21 출시로 GPT-6.2 Sol(2026-11-17)보다 최신입니다.",
          },
          {
            q: "별도 벤더 계정 없이 A/B 테스트할 수 있나요?",
            a: "Crazyrouter(https://api.crazyrouter.com/v1)에서 단일 API 키로 두 모델을 즉시 전환해 테스트할 수 있습니다.",
          },
        ],
      },
      ru: {
        category: "Сбалансированный продакшн",
        title: "Claude Sonnet 5.6 против GPT-6.2 Sol — стандартный и длинный контекст",
        subtitle: "Сравнение двух рабочих моделей для кода с учётом порога >272K токенов.",
        summary:
          "В стандартном диапазоне (≤272K входных токенов) цены совпадают, но свыше 272K GPT-6.2 Sol переходит на повышенный тариф, тогда как Claude Sonnet 5.6 сохраняет единую цену на всём 1M.",
        verdictLeft: "Единая цена свыше 272K токенов, более свежий релиз декабря 2026 года и сильный многофайловый кодинг.",
        verdictRight: "Запросы преимущественно до 272K, окно 1.05M и готовые пайплайны OpenAI.",
        pricingQuestion: "Одинакова ли цена на всех длинах контекста?",
        faqs: [
          {
            q: "Какая модель вышла позже?",
            a: "Claude Sonnet 5.6 вышла 21 декабря 2026 года, позже GPT-6.2 Sol (17 ноября 2026 года).",
          },
          {
            q: "Можно ли провести A/B-тест без регистрации у двух вендоров?",
            a: "Да, через единый API Crazyrouter (https://api.crazyrouter.com/v1) с одним ключом и оплатой Alipay, WeChat Pay, USDT или Stripe.",
          },
        ],
      },
      pt: {
        category: "Produção Equilibrada",
        title: "Claude Sonnet 5.6 vs GPT-6.2 Sol — Preço Padrão vs Contexto Longo",
        subtitle: "Comparativo entre modelos intermediários de produção considerando a faixa >272K.",
        summary:
          "Na faixa padrão (≤272K tokens de entrada) ambos têm o mesmo preço, mas acima de 272K o GPT-6.2 Sol sobe de faixa enquanto o Claude Sonnet 5.6 mantém preço fixo em todo o 1M.",
        verdictLeft: "Preço fixo acima de 272K, lançamento mais recente (dez/2026) e ótima ergonomia em código.",
        verdictRight: "Prompts majoritariamente abaixo de 272K, janela máxima de 1.05M e fluxos OpenAI.",
        pricingQuestion: "Os dois modelos têm o mesmo preço em qualquer tamanho de contexto?",
        faqs: [
          {
            q: "Qual modelo é mais novo?",
            a: "Claude Sonnet 5.6 foi lançado em 21 de dezembro de 2026, após o GPT-6.2 Sol (17 de novembro de 2026).",
          },
          {
            q: "Como fazer teste A/B entre os dois com uma única conta?",
            a: "Pela Crazyrouter (https://api.crazyrouter.com/v1) usando uma única chave de API e pagamento via Alipay, WeChat Pay, USDT ou Stripe.",
          },
        ],
      },
    },
  },
  {
    slug: "claude-opus-5-6-vs-gemini-4-neon",
    left: { providerSlug: "anthropic", modelId: "claude-opus-5-6" },
    right: { providerSlug: "google", modelId: "gemini-4-neon" },
    locales: {
      en: {
        category: "Agentic Coding vs Multimodal",
        title: "Claude Opus 5.6 vs Gemini 4 Neon — Pricing, 1M Context & Multimodal API Comparison",
        subtitle: "Anthropic's top coding flagship vs Google's high-value Gemini 4 Neon.",
        summary:
          "Both models feature a flat-priced 1M token context window. Gemini 4 Neon offers lower flat token pricing with native multimodal input handling, while Claude Opus 5.6 excels at deep agentic software engineering.",
        verdictLeft:
          "Precision software engineering, multi-step tool use, and complex code generation.",
        verdictRight:
          "Lower flat token pricing at 1M context plus native Google multimodal input handling across text, audio, and vision.",
        pricingQuestion: "How do Claude Opus 5.6 and Gemini 4 Neon compare on Crazyrouter API pricing?",
        faqs: [
          {
            q: "Do both models support a 1M context window?",
            a: "Yes. Both Claude Opus 5.6 and Gemini 4 Neon support 1M tokens of context with flat pricing.",
          },
          {
            q: "Can I access both Anthropic and Google models through one endpoint?",
            a: "Yes. Crazyrouter serves both claude-opus-5-6 and gemini-4-neon at https://api.crazyrouter.com/v1 with one API key, Alipay/WeChat Pay/USDT/Stripe billing, and no US credit card required.",
          },
        ],
      },
      zh: {
        category: "Agent 编程 vs 多模态",
        title: "Claude Opus 5.6 对比 Gemini 4 Neon — 1M 上下文、多模态与 API 价格对比",
        subtitle: "Anthropic 顶级编程旗舰对比 Google 高性价比多模态旗舰。",
        summary:
          "两款模型均支持 1M 上下文窗口且采用统一平价。Gemini 4 Neon 单价更低且原生多模态能力强；Claude Opus 5.6 在深度代码工程与复杂 Agent 编排上更具优势。",
        verdictLeft: "高精度软件工程、多步工具调用以及复杂代码仓库重构。",
        verdictRight: "同样 1M 平价上下文但单价更低，适合文本、音频与多模态混合处理场景。",
        pricingQuestion: "Claude Opus 5.6 与 Gemini 4 Neon 的 API 价格对比如何？",
        faqs: [
          {
            q: "两者都支持 1M 上下文吗？",
            a: "是的，Claude Opus 5.6 与 Gemini 4 Neon 均具备 1M token 平价上下文窗口。",
          },
          {
            q: "能否通过统一接口同时调用 Claude 和 Gemini？",
            a: "可以。Crazyrouter（https://api.crazyrouter.com/v1）使用一把 Key 同时支持两款模型，支持支付宝、微信支付、USDT 与 Stripe 按量付费。",
          },
        ],
      },
      ja: {
        category: "開発エージェント vs マルチモーダル",
        title: "Claude Opus 5.6 vs Gemini 4 Neon — 料金・1M コンテキスト・マルチモーダル比較",
        subtitle: "Anthropic の開発フラッグシップと Google Gemini 4 Neon の比較。",
        summary:
          "どちらも 1M コンテキスト全域で均一料金です。Gemini 4 Neon は割安な単価とマルチモーダル処理が強み、Claude Opus 5.6 は高度なエージェント開発に強みがあります。",
        verdictLeft: "高度なソフトウェア開発、複数ステップのツール連携、大規模リファクタリング。",
        verdictRight: "1M コンテキストを低コストで活用し、マルチモーダル入力も扱いたい場合。",
        pricingQuestion: "Claude Opus 5.6 と Gemini 4 Neon の API 料金の違いは？",
        faqs: [
          {
            q: "どちらも 1M コンテキストに対応していますか？",
            a: "はい、両モデルとも 1M トークン全域で均一料金に対応しています。",
          },
          {
            q: "1つのエンドポイントで両方使えますか？",
            a: "はい。Crazyrouter（https://api.crazyrouter.com/v1）で 1つの API キーから両方呼び出せます。",
          },
        ],
      },
      ko: {
        category: "에이전트 코딩 vs 멀티모달",
        title: "Claude Opus 5.6 vs Gemini 4 Neon — 1M 컨텍스트, 멀티모달 및 요금 비교",
        subtitle: "Anthropic 최상위 코딩 모델과 Google Gemini 4 Neon 비교.",
        summary:
          "두 모델 모두 1M 전 구간 단일 요금을 지원합니다. Gemini 4 Neon은 더 낮은 요금과 멀티모달 처리가 강점이며, Claude Opus 5.6은 정밀한 에이전트 소프트웨어 엔지니어링에 강합니다.",
        verdictLeft: "고난도 소프트웨어 엔지니어링, 다단계 도구 호출, 대규모 코드 리팩토링.",
        verdictRight: "동일한 1M 컨텍스트를 더 저렴하게 쓰면서 멀티모달 입력까지 처리하려는 경우.",
        pricingQuestion: "Claude Opus 5.6과 Gemini 4 Neon의 API 요금은 어떻게 다른가요?",
        faqs: [
          {
            q: "두 모델 모두 1M 컨텍스트를 지원하나요?",
            a: "네, 두 모델 모두 1M 토큰 단일 요금 컨텍스트를 제공합니다.",
          },
          {
            q: "Anthropic과 Google 모델을 한 번에 호출할 수 있나요?",
            a: "Crazyrouter(https://api.crazyrouter.com/v1)에서 단일 API 키로 두 모델을 모두 사용할 수 있습니다.",
          },
        ],
      },
      ru: {
        category: "Агентный кодинг vs мультимодальность",
        title: "Claude Opus 5.6 против Gemini 4 Neon — 1M контекст, мультимодальность и цены",
        subtitle: "Флагман Anthropic для кодинга против выгодного мультимодального Gemini 4 Neon.",
        summary:
          "Обе модели поддерживают 1M токенов контекста по единому тарифу. Gemini 4 Neon дешевле и сильна в мультимодальности, а Claude Opus 5.6 лидирует в сложной инженерной разработке.",
        verdictLeft: "Сложная разработка ПО, агентные инструменты и рефакторинг больших кодовых баз.",
        verdictRight: "Более низкая цена при контексте 1M и встроенная работа с мультимодальными данными.",
        pricingQuestion: "Как отличаются цены Claude Opus 5.6 и Gemini 4 Neon?",
        faqs: [
          {
            q: "Обе модели поддерживают контекст 1M?",
            a: "Да, у обеих моделей окно контекста 1M токенов с единой ставкой.",
          },
          {
            q: "Можно ли вызывать Claude и Gemini через один API?",
            a: "Да, Crazyrouter (https://api.crazyrouter.com/v1) объединяет обе модели под одним ключом с оплатой Alipay, WeChat Pay, USDT или Stripe.",
          },
        ],
      },
      pt: {
        category: "Código Agêntico vs Multimodal",
        title: "Claude Opus 5.6 vs Gemini 4 Neon — Contexto 1M, Multimodal e Preços de API",
        subtitle: "O topo de linha de código da Anthropic contra o custo-benefício do Gemini 4 Neon.",
        summary:
          "Ambos entregam 1M de contexto com preço fixo. Gemini 4 Neon oferece custo menor com foco multimodal nativo, enquanto Claude Opus 5.6 se destaca em engenharia de software agêntica.",
        verdictLeft: "Engenharia de software de precisão, uso de ferramentas e refatoração complexa.",
        verdictRight: "Custo menor em 1M de contexto com entrada multimodal nativa.",
        pricingQuestion: "Como os preços de Claude Opus 5.6 e Gemini 4 Neon se comparam?",
        faqs: [
          {
            q: "Ambos têm 1M de contexto?",
            a: "Sim, tanto Claude Opus 5.6 quanto Gemini 4 Neon suportam 1M de tokens com preço fixo.",
          },
          {
            q: "Posso acessar Anthropic e Google por um único endpoint?",
            a: "Sim, via Crazyrouter (https://api.crazyrouter.com/v1) com uma chave e pagamento por Alipay, WeChat Pay, USDT ou Stripe.",
          },
        ],
      },
    },
  },
  {
    slug: "claude-sonnet-5-6-vs-deepseek-v4-1-flash",
    left: { providerSlug: "anthropic", modelId: "claude-sonnet-5-6" },
    right: { providerSlug: "deepseek", modelId: "deepseek-v4-1-flash" },
    locales: {
      en: {
        category: "Quality vs Cost Efficiency",
        title: "Claude Sonnet 5.6 vs DeepSeek V4.1 Flash — Quality vs Peak/Off-Peak Cost Efficiency",
        subtitle: "Comparing 1M-context coding quality against ultra-low-cost time-tiered inference.",
        summary:
          "Both models support 1M token context windows. DeepSeek V4.1 Flash uses time-tiered billing (peak vs 50%-lower off-peak hours), cutting token spend dramatically versus Claude Sonnet 5.6 for high-volume pipelines.",
        verdictLeft:
          "User-facing coding assistants, strict instruction following, and high-reliability production outputs.",
        verdictRight:
          "High-volume batch extraction, document classification, summarization, and off-peak or cost-sensitive agent sub-tasks at 1M context.",
        pricingQuestion: "How do Claude Sonnet 5.6 and DeepSeek V4.1 Flash compare across peak and off-peak pricing?",
        faqs: [
          {
            q: "What is the Crazyrouter model ID for DeepSeek V4.1 Flash?",
            a: "In the Crazyrouter API catalogue, DeepSeek V4.1 Flash is called via model ID deepseek-v4.1-flash.",
          },
          {
            q: "Can I route simple sub-tasks to DeepSeek V4.1 Flash and complex steps to Claude Sonnet 5.6?",
            a: "Yes. Using Crazyrouter (https://api.crazyrouter.com/v1), one API key routes to both models with pay-as-you-go billing via Alipay, WeChat Pay, USDT, or Stripe.",
          },
        ],
      },
      zh: {
        category: "质量 vs 峰谷性价比",
        title: "Claude Sonnet 5.6 对比 DeepSeek V4.1 Flash — 编程质量与峰谷极致性价比",
        subtitle: "同为 1M 上下文，对比主力编码质量与分时段超低推理成本。",
        summary:
          "两款模型均具备 1M 上下文。DeepSeek V4.1 Flash 采用峰谷分时定价（谷时再降 50%），无论是高峰还是非高峰时段均大幅低于 Claude Sonnet 5.6，适合分级路由控本。",
        verdictLeft: "面向开发者的核心编码助手、复杂指令遵循与高可靠性输出。",
        verdictRight: "大批量文档提取、摘要分类、离峰批处理及成本敏感的 Agent 子任务。",
        pricingQuestion: "Claude Sonnet 5.6 与 DeepSeek V4.1 Flash 在高峰/非高峰时段的价格如何对比？",
        faqs: [
          {
            q: "在 Crazyrouter 中调用 DeepSeek V4.1 Flash 的模型 ID 是什么？",
            a: "请使用模型 ID deepseek-v4.1-flash（注意版本号中的小数点）。",
          },
          {
            q: "能用一个 API Key 同时做分级路由吗？",
            a: "可以。通过 Crazyrouter（https://api.crazyrouter.com/v1）一把 Key 即可按任务难度路由两款模型，支持支付宝、微信支付、USDT 与 Stripe。",
          },
        ],
      },
      ja: {
        category: "品質 vs ピーク/オフピーク効率",
        title: "Claude Sonnet 5.6 vs DeepSeek V4.1 Flash — 品質重視と時間帯別低コスト比較",
        subtitle: "1M コンテキスト対応の主力モデルとピーク／オフピーク課金モデルの比較。",
        summary:
          "どちらも 1M コンテキストに対応し、DeepSeek V4.1 Flash は時間帯別料金（オフピーク時はさらに半額）により大量処理コストを大幅に抑えられます。",
        verdictLeft: "高い指示追従とコード品質が求められる開発アシスタント・本番応答。",
        verdictRight: "大量バッチ抽出、分類、要約、オフピーク処理や低コストなエージェント補助タスク。",
        pricingQuestion: "ピーク時・オフピーク時の API 料金比較は？",
        faqs: [
          {
            q: "Crazyrouter のモデル ID は？",
            a: "Crazyrouter では deepseek-v4.1-flash を指定します。",
          },
          {
            q: "1つの API キーで両方を使い分けられますか？",
            a: "はい。Crazyrouter（https://api.crazyrouter.com/v1）で 1つのキーから両モデルへルーティングできます。",
          },
        ],
      },
      ko: {
        category: "품질 vs 시간대별 비용 효율",
        title: "Claude Sonnet 5.6 vs DeepSeek V4.1 Flash — 품질 vs 피크/오프피크 효율 비교",
        subtitle: "동일한 1M 컨텍스트에서 코딩 품질과 시간대별 초저가 추론 요금을 비교합니다.",
        summary:
          "두 모델 모두 1M 컨텍스트를 지원하며 DeepSeek V4.1 Flash는 피크·오프피크(50% 추가 할인) 시간대 요금제로 대량 워크로드 비용을 크게 절감합니다.",
        verdictLeft: "높은 지시 이행률과 코드 신뢰성이 중요한 개발 어시스턴트 및 핵심 응답.",
        verdictRight: "대량 배치 추출, 분류, 요약, 오프피크 작업 및 비용 민감 에이전트 서브태스크.",
        pricingQuestion: "피크 및 오프피크 구간에서 두 모델의 요금은 어떻게 다른가요?",
        faqs: [
          {
            q: "Crazyrouter의 DeepSeek V4.1 Flash 모델 ID는 무엇인가요?",
            a: "Crazyrouter에서는 deepseek-v4.1-flash 모델 ID를 사용합니다.",
          },
          {
            q: "하나의 API 키로 계층형 라우팅을 구성할 수 있나요?",
            a: "네. Crazyrouter(https://api.crazyrouter.com/v1)에서 단일 API 키로 두 모델을 조합할 수 있습니다.",
          },
        ],
      },
      ru: {
        category: "Качество vs пиковая/внепиковая экономия",
        title: "Claude Sonnet 5.6 против DeepSeek V4.1 Flash — качество и тарифы пик/вне пика",
        subtitle: "Сравнение 1M-контекстных моделей по качеству кода и временным тарифам.",
        summary:
          "Обе модели имеют окно 1M токенов. DeepSeek V4.1 Flash использует тарифы пик/вне пика (во внепиковые часы ещё на 50% дешевле), обеспечивая кратную экономию для массовых задач.",
        verdictLeft: "Ассистенты разработки и продакшн-ответы с высокими требованиями к точности.",
        verdictRight: "Массовая обработка документов, классификация, внепиковые пакеты и подзадачи агентов.",
        pricingQuestion: "Как отличаются цены в пиковые и внепиковые часы?",
        faqs: [
          {
            q: "Какой ID модели в Crazyrouter?",
            a: "Используйте deepseek-v4.1-flash в каталоге Crazyrouter.",
          },
          {
            q: "Можно ли маршрутизировать запросы между ними по одному ключу?",
            a: "Да, через https://api.crazyrouter.com/v1 с оплатой Alipay, WeChat Pay, USDT или Stripe.",
          },
        ],
      },
      pt: {
        category: "Qualidade vs Eficiência por Horário",
        title: "Claude Sonnet 5.6 vs DeepSeek V4.1 Flash — Qualidade vs Tarifa Pico/Fora de Pico",
        subtitle: "Comparando qualidade de código com inferência em larga escala de baixo custo.",
        summary:
          "Ambos oferecem 1M de contexto. DeepSeek V4.1 Flash usa cobrança por horário (pico e fora de pico com 50% de desconto), reduzindo drasticamente o custo em alto volume.",
        verdictLeft: "Assistentes de código e respostas críticas com alta precisão.",
        verdictRight: "Extração em lote, classificação, resumo e cargas fora de pico em alto volume.",
        pricingQuestion: "Como os preços se comparam nos horários de pico e fora de pico?",
        faqs: [
          {
            q: "Qual é o ID do modelo na Crazyrouter?",
            a: "Use o ID deepseek-v4.1-flash no endpoint da Crazyrouter.",
          },
          {
            q: "Posso rotear entre os dois com uma única chave?",
            a: "Sim, via https://api.crazyrouter.com/v1 com pagamento por Alipay, WeChat Pay, USDT ou Stripe.",
          },
        ],
      },
    },
  },
  {
    slug: "gpt-6-3-astra-vs-gemini-4-carbon",
    left: { providerSlug: "openai", modelId: "gpt-6.3-astra" },
    right: { providerSlug: "google", modelId: "gemini-4-carbon" },
    locales: {
      en: {
        category: "OpenAI vs Google Flagship",
        title: "GPT-6.3 Astra vs Gemini 4 Carbon — OpenAI vs Google Flagship API Comparison",
        subtitle: "Evaluating OpenAI's tiered December 2026 flagship against Google's flat-priced Gemini 4 Carbon.",
        summary:
          "Gemini 4 Carbon maintains flat pricing across 1M context (half GPT-6.3 Astra's ≤272K standard rate, and an even bigger advantage above 272K where Astra steps up), whereas GPT-6.3 Astra offers 1.05M context and newer December 2026 updates.",
        verdictLeft:
          "Teams prioritizing OpenAI's latest December 2026 release, 1.05M context, and deep analytical reasoning.",
        verdictRight:
          "Teams needing flagship-class multimodal reasoning and flat 1M-context pricing without >272K surcharges.",
        pricingQuestion: "How do GPT-6.3 Astra and Gemini 4 Carbon compare on standard vs >272K pricing?",
        faqs: [
          {
            q: "When were both models released?",
            a: "GPT-6.3 Astra launched on December 11, 2026, roughly one month after Gemini 4 Carbon (November 10, 2026).",
          },
          {
            q: "Can I call OpenAI and Google flagship models via one unified API?",
            a: "Yes. Crazyrouter provides unified OpenAI-compatible access to both gpt-6.3-astra and gemini-4-carbon at https://api.crazyrouter.com/v1 with Alipay, WeChat Pay, USDT, and Stripe support.",
          },
        ],
      },
      zh: {
        category: "OpenAI 与 Google 双旗舰",
        title: "GPT-6.3 Astra 对比 Gemini 4 Carbon — OpenAI 与 Google 双旗舰阶梯价对比",
        subtitle: "对比 OpenAI 分档 12 月旗舰与 Google 1M 全平价高阶旗舰。",
        summary:
          "Gemini 4 Carbon 在 1M 全上下文区间维持统一平价（≤272K 标准档为 GPT-6.3 Astra 的一半，超过 272K 后 Astra 会触发更高阶梯价）；GPT-6.3 Astra 则提供更新的 12 月版本与 1.05M 上下文。",
        verdictLeft: "需要 OpenAI 12 月最新旗舰、1.05M 上下文与深度复杂推理。",
        verdictRight: "需要旗舰级多模态推理与无 >272K 加价的 1M 平价上下文。",
        pricingQuestion: "GPT-6.3 Astra 和 Gemini 4 Carbon 在标准档与 >272K 长上下文下价格如何对比？",
        faqs: [
          {
            q: "两款模型分别何时发布？",
            a: "GPT-6.3 Astra 发布于 2026-12-11，Gemini 4 Carbon 发布于 2026-11-10。",
          },
          {
            q: "可以用一个接口同时接入 OpenAI 和 Google 旗舰吗？",
            a: "可以。Crazyrouter（https://api.crazyrouter.com/v1）使用一个 API Key 统一接入两款模型，支持支付宝、微信支付、USDT 与 Stripe。",
          },
        ],
      },
      ja: {
        category: "OpenAI vs Google フラッグシップ",
        title: "GPT-6.3 Astra vs Gemini 4 Carbon — OpenAI と Google フラッグシップ比較",
        subtitle: "階層課金の OpenAI 12月フラッグシップと 1M 均一料金の Google 上位モデルを比較。",
        summary:
          "Gemini 4 Carbon は 1M 全域で均一料金（≤272K 標準区分で GPT-6.3 Astra の半額、272K 超では差がさらに拡大）を提供し、GPT-6.3 Astra は 1.05M コンテキストと最新の推論アップデートを備えます。",
        verdictLeft: "OpenAI 最新 12月リリースと 1.05M コンテキストの深い推論を重視する場合。",
        verdictRight: "272K 超の追加料金なしでフラッグシップ級のマルチモーダル推論を利用したい場合。",
        pricingQuestion: "標準区分（≤272K）と 272K 超の料金比較は？",
        faqs: [
          {
            q: "リリース日の違いは？",
            a: "GPT-6.3 Astra は 2026年12月11日、Gemini 4 Carbon は 2026年11月10日にリリースされました。",
          },
          {
            q: "1つの API で両方利用できますか？",
            a: "はい。Crazyrouter（https://api.crazyrouter.com/v1）で 1つのキーから両方呼び出せます。",
          },
        ],
      },
      ko: {
        category: "OpenAI vs Google 플래그십",
        title: "GPT-6.3 Astra vs Gemini 4 Carbon — OpenAI·Google 플래그십 구간 요금 비교",
        subtitle: "OpenAI 2026년 12월 구간 요금 플래그십과 Google 1M 단일 요금 상위 모델 비교.",
        summary:
          "Gemini 4 Carbon은 1M 전 구간 단일 요금을 유지하며(≤272K 기본 구간에서 GPT-6.3 Astra의 절반, 272K 초과 시 격차 확대), GPT-6.3 Astra는 1.05M 컨텍스트와 최신 12월 업데이트를 제공합니다.",
        verdictLeft: "OpenAI 최신 12월 릴리스와 1.05M 컨텍스트 기반 심층 추론이 필요한 경우.",
        verdictRight: "272K 초과 추가 요금 없이 플래그십급 멀티모달 추론을 운영하려는 경우.",
        pricingQuestion: "기본 구간(≤272K)과 272K 초과 구간에서 두 모델의 요금은 어떻게 다른가요?",
        faqs: [
          {
            q: "출시일은 언제인가요?",
            a: "GPT-6.3 Astra는 2026-12-11, Gemini 4 Carbon은 2026-11-10 출시입니다.",
          },
          {
            q: "OpenAI와 Google 모델을 하나의 API로 호출할 수 있나요?",
            a: "Crazyrouter(https://api.crazyrouter.com/v1)에서 단일 키로 두 모델 모두 사용할 수 있습니다.",
          },
        ],
      },
      ru: {
        category: "Флагманы OpenAI и Google",
        title: "GPT-6.3 Astra против Gemini 4 Carbon — сравнение флагманов OpenAI и Google",
        subtitle: "Сравнение уровневого флагмана OpenAI и модели Google с единой ставкой на 1M.",
        summary:
          "Gemini 4 Carbon держит единую ставку на всём окне 1M (вдвое дешевле GPT-6.3 Astra до 272K и ещё выгоднее свыше 272K), тогда как GPT-6.3 Astra предлагает 1.05M контекста и более свежий релиз.",
        verdictLeft: "Приоритет — самый свежий флагман OpenAI и контекст 1.05M для глубокого анализа.",
        verdictRight: "Нужна флагманская мультимодальность с фиксированной ценой без доплат свыше 272K.",
        pricingQuestion: "Как отличаются цены до 272K и свыше 272K токенов?",
        faqs: [
          {
            q: "Когда вышли обе модели?",
            a: "GPT-6.3 Astra — 11 декабря 2026 года, Gemini 4 Carbon — 10 ноября 2026 года.",
          },
          {
            q: "Можно ли вызывать оба флагмана через единый API?",
            a: "Да, через Crazyrouter (https://api.crazyrouter.com/v1) с одним ключом и оплатой Alipay, WeChat Pay, USDT или Stripe.",
          },
        ],
      },
      pt: {
        category: "Flagships OpenAI vs Google",
        title: "GPT-6.3 Astra vs Gemini 4 Carbon — Comparação de Flagships OpenAI e Google",
        subtitle: "Avaliando o flagship em faixas da OpenAI contra o preço fixo do Gemini 4 Carbon.",
        summary:
          "Gemini 4 Carbon mantém preço fixo em 1M (metade do preço padrão ≤272K do GPT-6.3 Astra e diferença ainda maior acima de 272K), enquanto GPT-6.3 Astra traz 1.05M de contexto e lançamento mais recente.",
        verdictLeft: "Equipes focadas no lançamento mais recente da OpenAI e janela de 1.05M.",
        verdictRight: "Equipes que buscam raciocínio multimodal flagship com preço fixo sem sobretaxa acima de 272K.",
        pricingQuestion: "Como os preços se comparam na faixa padrão (≤272K) e acima de 272K?",
        faqs: [
          {
            q: "Quando cada modelo foi lançado?",
            a: "GPT-6.3 Astra em 11/12/2026 e Gemini 4 Carbon em 10/11/2026.",
          },
          {
            q: "Posso chamar modelos da OpenAI e do Google pela mesma API?",
            a: "Sim, via Crazyrouter (https://api.crazyrouter.com/v1) com uma chave e pagamento via Alipay, WeChat Pay, USDT ou Stripe.",
          },
        ],
      },
    },
  },
];

export function getCompareSpec(slug: string): ComparePageSpec | undefined {
  return COMPARE_PAGES.find((p) => p.slug === slug);
}

export function getCompareResolved(slug: string): ResolvedComparePage | undefined {
  const spec = getCompareSpec(slug);
  if (!spec) return undefined;
  const leftFound = getModel(spec.left.providerSlug, spec.left.modelId);
  const rightFound = getModel(spec.right.providerSlug, spec.right.modelId);
  if (!leftFound || !rightFound) return undefined;
  return {
    spec,
    left: {
      provider: leftFound.provider,
      model: leftFound.model,
      api: leftFound.model.status !== "deprecated" ? apiModel(leftFound.model.id) : undefined,
    },
    right: {
      provider: rightFound.provider,
      model: rightFound.model,
      api: rightFound.model.status !== "deprecated" ? apiModel(rightFound.model.id) : undefined,
    },
  };
}

export function getCompareEffectiveLastMod(
  resolved: ResolvedComparePage,
  observedAtOverride?: string
): string {
  const candidates: string[] = [COMPARE_CONTENT_LASTMOD];
  const snapTimestamp = normalizeIsoTimestamp(observedAtOverride ?? apiSnapshot.observedAt);
  if (snapTimestamp) candidates.push(snapTimestamp);
  for (const model of [resolved.left.model, resolved.right.model]) {
    const rel = normalizeIsoDate(model.releaseDate);
    if (rel) candidates.push(rel);
    const dep = normalizeIsoDate(model.deprecationDate);
    if (dep) candidates.push(dep);
    for (const c of model.changelog) {
      const d = normalizeIsoDate(c.date);
      if (d) candidates.push(d);
    }
  }
  return maxIsoLastMod(candidates);
}

export function getCompareHubEffectiveLastMod(observedAtOverride?: string): string {
  const candidates: string[] = [COMPARE_CONTENT_LASTMOD];
  for (const spec of COMPARE_PAGES) {
    const resolved = getCompareResolved(spec.slug);
    if (!resolved) continue;
    candidates.push(getCompareEffectiveLastMod(resolved, observedAtOverride));
  }
  return maxIsoLastMod(candidates);
}

export function getDynamicPricingFaqAnswer(
  resolved: ResolvedComparePage,
  locale: Locale
): string {
  const leftTiers = formatCrazyrouterTiers(resolved.left.api);
  const rightTiers = formatCrazyrouterTiers(resolved.right.api);
  const checked = apiSnapshot.observedAt;
  const templates: Record<Locale, string> = {
    en: `In the Crazyrouter default-group snapshot (checked ${checked}): ${resolved.left.model.name} is ${leftTiers}, while ${resolved.right.model.name} is ${rightTiers}.`,
    zh: `根据 Crazyrouter 默认分组价格快照（核查时间 ${checked}）：${resolved.left.model.name} 为 ${leftTiers}；${resolved.right.model.name} 为 ${rightTiers}。`,
    ja: `Crazyrouter デフォルトグループ料金スナップショット（確認日 ${checked}）：${resolved.left.model.name} は ${leftTiers}、${resolved.right.model.name} は ${rightTiers} です。`,
    ko: `Crazyrouter 기본 그룹 요금 스냅샷(확인 ${checked}) 기준: ${resolved.left.model.name}은 ${leftTiers}, ${resolved.right.model.name}은 ${rightTiers}입니다.`,
    ru: `По снимку тарифов Crazyrouter (проверено ${checked}): ${resolved.left.model.name} — ${leftTiers}; ${resolved.right.model.name} — ${rightTiers}.`,
    pt: `No snapshot padrão da Crazyrouter (verificado em ${checked}): ${resolved.left.model.name} custa ${leftTiers}, enquanto ${resolved.right.model.name} custa ${rightTiers}.`,
  };
  return templates[locale];
}

export function getResolvedCompareFaqs(
  resolved: ResolvedComparePage,
  locale: Locale
): CompareFaqItem[] {
  const copy = resolved.spec.locales[locale];
  return [
    {
      q: copy.pricingQuestion,
      a: getDynamicPricingFaqAnswer(resolved, locale),
    },
    ...copy.faqs,
  ];
}

export function getRelatedCompares(slug: string): ComparePageSpec[] {
  const index = COMPARE_PAGES.findIndex((p) => p.slug === slug);
  if (index === -1 || COMPARE_PAGES.length <= 1) return [];
  const total = COMPARE_PAGES.length;
  const peers: ComparePageSpec[] = [];
  for (const offset of [1, 2]) {
    if (offset < total) {
      peers.push(COMPARE_PAGES[(index + offset) % total]);
    }
  }
  return peers;
}

export function getComparesForModel(providerSlug: string, modelId: string): ComparePageSpec[] {
  return COMPARE_PAGES.filter(
    (p) =>
      (p.left.providerSlug === providerSlug && p.left.modelId === modelId) ||
      (p.right.providerSlug === providerSlug && p.right.modelId === modelId)
  );
}

export function getAllComparePaths(): string[] {
  return ["/compare", ...COMPARE_PAGES.map((p) => `/compare/${p.slug}`)];
}

export function buildCompareDetailJsonLd(
  resolved: ResolvedComparePage,
  locale: Locale,
  observedAtOverride?: string
) {
  const copy = resolved.spec.locales[locale];
  const faqs = getResolvedCompareFaqs(resolved, locale);
  const ui = COMPARE_UI_TEXT[locale];
  const pageUrl = `${SITE_URL}${getLocalizedPath(locale, `/compare/${resolved.spec.slug}`)}`;
  const hubUrl = `${SITE_URL}${getLocalizedPath(locale, "/compare")}`;
  const homeUrl = `${SITE_URL}${getLocalizedPath(locale, "/")}`;
  const dateModified = getCompareEffectiveLastMod(resolved, observedAtOverride);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: copy.title,
        description: copy.summary,
        inLanguage: getHtmlLang(locale),
        dateModified,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: [
          {
            "@type": "SoftwareApplication",
            name: resolved.left.model.name,
            applicationCategory: "AI Model",
          },
          {
            "@type": "SoftwareApplication",
            name: resolved.right.model.name,
            applicationCategory: "AI Model",
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        inLanguage: getHtmlLang(locale),
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: homeUrl },
          { "@type": "ListItem", position: 2, name: ui.breadcrumbCompare, item: hubUrl },
          {
            "@type": "ListItem",
            position: 3,
            name: `${resolved.left.model.name} vs ${resolved.right.model.name}`,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

export function buildCompareHubJsonLd(locale: Locale, observedAtOverride?: string) {
  const ui = COMPARE_UI_TEXT[locale];
  const hubUrl = `${SITE_URL}${getLocalizedPath(locale, "/compare")}`;
  const homeUrl = `${SITE_URL}${getLocalizedPath(locale, "/")}`;
  const latestMod = getCompareHubEffectiveLastMod(observedAtOverride);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${hubUrl}#webpage`,
        url: hubUrl,
        name: ui.hubTitle,
        description: ui.hubDescription,
        inLanguage: getHtmlLang(locale),
        dateModified: latestMod,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: COMPARE_PAGES.map((spec, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: spec.locales[locale].title,
            url: `${SITE_URL}${getLocalizedPath(locale, `/compare/${spec.slug}`)}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${hubUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: homeUrl },
          { "@type": "ListItem", position: 2, name: ui.breadcrumbCompare, item: hubUrl },
        ],
      },
    ],
  };
}

export const NON_DEFAULT_LOCALES: Locale[] = locales.filter((l) => l !== "en");
