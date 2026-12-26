import { crazyrouterLink, crazyrouterToolLink } from "@/lib/crazyrouter";
import { defaultLocale, type Locale } from "@/lib/i18n";

const STRIP_COPY: Record<
  Locale,
  {
    badge: string;
    heading: string;
    bullets: string[];
    primaryCta: string;
    secondaryCta: string;
  }
> = {
  en: {
    badge: "Unified API Access",
    heading: "Call 600+ AI models with one API key via Crazyrouter",
    bullets: [
      "OpenAI, Anthropic & Gemini compatible endpoint: https://api.crazyrouter.com/v1",
      "Pay-as-you-go via Alipay, WeChat Pay, USDT (crypto), or Stripe cards",
      "No US credit card required · No mandatory KYC",
    ],
    primaryCta: "View Crazyrouter Pricing",
    secondaryCta: "Generate SDK / CLI Config",
  },
  zh: {
    badge: "统一 API 接入",
    heading: "通过 Crazyrouter 一个 API Key 调用 600+ AI 模型",
    bullets: [
      "兼容 OpenAI / Anthropic / Gemini 协议：https://api.crazyrouter.com/v1",
      "支持支付宝、微信支付、USDT 加密货币与 Stripe 按量付费",
      "无需海外信用卡 · 无需强制 KYC",
    ],
    primaryCta: "查看 Crazyrouter 价格",
    secondaryCta: "生成 SDK / CLI 配置",
  },
  ja: {
    badge: "統合 API アクセス",
    heading: "Crazyrouter の 1つの API キーで 600+ AI モデルを利用",
    bullets: [
      "OpenAI・Anthropic・Gemini 互換エンドポイント: https://api.crazyrouter.com/v1",
      "Alipay・WeChat Pay・USDT・Stripe による従量課金に対応",
      "米国クレジットカード不要・強制 KYC なし",
    ],
    primaryCta: "Crazyrouter 料金を見る",
    secondaryCta: "SDK / CLI 設定を作成",
  },
  ko: {
    badge: "통합 API 액세스",
    heading: "Crazyrouter 단일 API 키로 600+ AI 모델 호출",
    bullets: [
      "OpenAI · Anthropic · Gemini 호환 엔드포인트: https://api.crazyrouter.com/v1",
      "Alipay, WeChat Pay, USDT, Stripe 종량제 결제 지원",
      "미국 신용카드 불필요 · 의무 KYC 없음",
    ],
    primaryCta: "Crazyrouter 요금 보기",
    secondaryCta: "SDK / CLI 설정 생성",
  },
  ru: {
    badge: "Единый API-доступ",
    heading: "600+ AI-моделей с одним API-ключом через Crazyrouter",
    bullets: [
      "Совместимость с OpenAI, Anthropic и Gemini: https://api.crazyrouter.com/v1",
      "Оплата по факту: Alipay, WeChat Pay, USDT и карты Stripe",
      "Без карты США · Без обязательного KYC",
    ],
    primaryCta: "Тарифы Crazyrouter",
    secondaryCta: "Сгенерировать конфиг SDK / CLI",
  },
  pt: {
    badge: "Acesso Unificado via API",
    heading: "Acesse 600+ modelos de IA com uma única chave na Crazyrouter",
    bullets: [
      "Endpoint compatível com OpenAI, Anthropic e Gemini: https://api.crazyrouter.com/v1",
      "Pagamento sob demanda via Alipay, WeChat Pay, USDT ou cartões Stripe",
      "Sem cartão dos EUA · Sem KYC obrigatório",
    ],
    primaryCta: "Ver Preços Crazyrouter",
    secondaryCta: "Gerar Config SDK / CLI",
  },
};

export function UnifiedApiFactStrip({
  locale = defaultLocale,
  campaign = "geo_strip",
  placement = "fact_strip",
  modelId = "claude-opus-5-6",
  providerSlug = "anthropic",
}: {
  locale?: Locale;
  campaign?: string;
  placement?: string;
  modelId?: string;
  providerSlug?: string;
}) {
  const copy = STRIP_COPY[locale];
  const pricingHref = crazyrouterLink(locale, `/${locale}/pricing`, campaign, `${placement}_pricing`);
  const toolHref = crazyrouterToolLink(locale, modelId, providerSlug, campaign, `${placement}_config`);

  return (
    <section
      aria-label={copy.badge}
      className="my-8 rounded-xl border border-border bg-card p-5 sm:p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            {copy.badge}
          </span>
          <h2 className="text-lg font-bold tracking-tight text-foreground">{copy.heading}</h2>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {copy.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={pricingHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            {copy.primaryCta} →
          </a>
          <a
            href={toolHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-md border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent"
          >
            {copy.secondaryCta} ↗
          </a>
        </div>
      </div>
    </section>
  );
}
