"use client";

import { FormEvent, useState } from "react";
import { Mail, Rss, CheckCircle2, AlertCircle } from "lucide-react";
import { defaultLocale, Locale } from "@/lib/i18n";

interface DigestCopy {
  badge: string;
  title: string;
  description: string;
  placeholder: string;
  button: string;
  submitting: string;
  success: string;
  invalidEmail: string;
  notConfigured: string;
  rateLimited: string;
  genericError: string;
  rssLabel: string;
  privacyNote: string;
}

const COPY: Record<Locale, DigestCopy> = {
  en: {
    badge: "Weekly Model Digest",
    title: "Get major AI model releases & price drops in one weekly email",
    description:
      "Neutral changelog across OpenAI, Anthropic, Google, DeepSeek, Meta, and Mistral — release dates, context & pricing changes, and deprecation alerts.",
    placeholder: "you@company.com",
    button: "Subscribe",
    submitting: "Subscribing...",
    success: "You're subscribed! Watch your inbox for the next weekly AI model digest.",
    invalidEmail: "Please enter a valid email address.",
    notConfigured: "Email signup is being activated. Follow instant updates via RSS in the meantime.",
    rateLimited: "Too many attempts. Please try again in a few minutes.",
    genericError: "Could not complete signup right now. You can also follow via RSS.",
    rssLabel: "Or follow via RSS",
    privacyNote: "One concise digest per week. No spam, unsubscribe anytime.",
  },
  zh: {
    badge: "每周模型发布速递",
    title: "每周一封邮件，同步六大厂新模型发布、降价与弃用通知",
    description:
      "中立追踪 OpenAI、Anthropic、Google、DeepSeek、Meta 与 Mistral 的重要模型更新，附上下文窗口、价格变化与快速 API 接入参考。",
    placeholder: "输入你的常用邮箱",
    button: "免费订阅",
    submitting: "提交中...",
    success: "订阅成功！下一期 AI 模型周报将直接发到你的邮箱。",
    invalidEmail: "请输入有效的邮箱地址。",
    notConfigured: "邮件订阅通道正在启用中，你也可以先一键订阅 RSS 实时获取更新。",
    rateLimited: "操作过于频繁，请几分钟后再试。",
    genericError: "暂时无法完成订阅，你可以先通过 RSS 实时跟进更新。",
    rssLabel: "或通过 RSS 订阅",
    privacyNote: "每周精选 1 封，无垃圾邮件，随时一键退订。",
  },
  ja: {
    badge: "週刊モデルダイジェスト",
    title: "主要 AI モデルのリリース・値下げ情報を週1回のメールで受信",
    description:
      "OpenAI、Anthropic、Google、DeepSeek、Meta、Mistral の最新リリース、料金改定、廃止予定を中立的にまとめてお届けします。",
    placeholder: "you@company.com",
    button: "登録する",
    submitting: "送信中...",
    success: "登録が完了しました。次回の週刊 AI モデルダイジェストをお楽しみに。",
    invalidEmail: "有効なメールアドレスを入力してください。",
    notConfigured: "メール配信を有効化中です。先に RSS フィードで最新更新を受け取れます。",
    rateLimited: "試行回数が多すぎます。数分後にもう一度お試しください。",
    genericError: "現在登録を完了できません。RSS フィードでも購読できます。",
    rssLabel: "RSS で購読する",
    privacyNote: "週1回の簡潔な配信のみ。いつでも解除可能です。",
  },
  ko: {
    badge: "주간 모델 다이제스트",
    title: "주요 AI 모델 출시와 가격 인하 소식을 주 1회 이메일로 받아보세요",
    description:
      "OpenAI, Anthropic, Google, DeepSeek, Meta, Mistral의 신규 모델 출시, 가격 변동, 지원 종료 일정을 중립적으로 정리해 드립니다.",
    placeholder: "you@company.com",
    button: "구독하기",
    submitting: "구독 중...",
    success: "구독이 완료되었습니다! 다음 주간 AI 모델 다이제스트를 받아보실 수 있습니다.",
    invalidEmail: "올바른 이메일 주소를 입력해 주세요.",
    notConfigured: "이메일 구독을 활성화하는 중입니다. RSS 피드로 실시간 업데이트를 받아보세요.",
    rateLimited: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.",
    genericError: "지금은 구독을 완료할 수 없습니다. RSS 피드를 이용해 보세요.",
    rssLabel: "RSS로 구독",
    privacyNote: "매주 1회 핵심 요약 발송. 스팸 없음, 언제든 해지 가능.",
  },
  ru: {
    badge: "Еженедельный дайджест моделей",
    title: "Главные релизы и снижения цен AI-моделей в одном письме раз в неделю",
    description:
      "Нейтральная сводка обновлений OpenAI, Anthropic, Google, DeepSeek, Meta и Mistral: новые релизы, контекст, цены и сроки устаревания.",
    placeholder: "you@company.com",
    button: "Подписаться",
    submitting: "Отправка...",
    success: "Подписка оформлена! Следующий выпуск придёт на вашу почту.",
    invalidEmail: "Введите корректный адрес электронной почты.",
    notConfigured: "Email-подписка подключается. Пока вы можете следить за обновлениями через RSS.",
    rateLimited: "Слишком много попыток. Попробуйте снова через несколько минут.",
    genericError: "Не удалось оформить подписку прямо сейчас. Попробуйте RSS-ленту.",
    rssLabel: "Или через RSS",
    privacyNote: "Одно короткое письмо в неделю. Без спама, отписка в один клик.",
  },
  pt: {
    badge: "Resumo Semanal de Modelos",
    title: "Receba lançamentos e quedas de preço de modelos de IA toda semana",
    description:
      "Resumo neutro de OpenAI, Anthropic, Google, DeepSeek, Meta e Mistral — lançamentos, preços, janelas de contexto e avisos de descontinuação.",
    placeholder: "voce@empresa.com",
    button: "Inscrever-se",
    submitting: "Enviando...",
    success: "Inscrição confirmada! O próximo resumo semanal chegará na sua caixa de entrada.",
    invalidEmail: "Digite um endereço de e-mail válido.",
    notConfigured: "A inscrição por e-mail está sendo ativada. Enquanto isso, acompanhe via RSS.",
    rateLimited: "Muitas tentativas. Tente novamente em alguns minutos.",
    genericError: "Não foi possível concluir agora. Você também pode assinar via RSS.",
    rssLabel: "Ou assinar via RSS",
    privacyNote: "Um resumo objetivo por semana. Sem spam, cancele quando quiser.",
  },
};

export function NewsletterDigest({
  locale = defaultLocale,
  source = "homepage_digest",
}: {
  locale?: Locale;
  source?: string;
}) {
  const c = COPY[locale];
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setStatus("error");
      setMessage(c.invalidEmail);
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, locale, source, company }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string };

      if (res.ok && data.ok) {
        setStatus("success");
        setMessage(c.success);
        setEmail("");
        return;
      }

      setStatus("error");
      if (data.code === "invalid_email") setMessage(c.invalidEmail);
      else if (data.code === "not_configured") setMessage(c.notConfigured);
      else if (data.code === "rate_limited") setMessage(c.rateLimited);
      else setMessage(c.genericError);
    } catch {
      setStatus("error");
      setMessage(c.genericError);
    }
  }

  return (
    <section
      aria-label={c.badge}
      className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-7"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            <Mail className="h-3.5 w-3.5" />
            {c.badge}
          </div>
          <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            {c.title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {c.description}
          </p>
        </div>

        <div className="w-full max-w-md shrink-0">
          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row" noValidate>
            {/* Anti-bot honeypot */}
            <input
              type="text"
              name="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />
            <label htmlFor={`digest-email-${source}`} className="sr-only">
              {c.placeholder}
            </label>
            <input
              id={`digest-email-${source}`}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={c.placeholder}
              disabled={status === "submitting"}
              className="h-10 flex-1 rounded-md border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-60"
            >
              {status === "submitting" ? c.submitting : c.button}
            </button>
          </form>

          {status === "success" && (
            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-emerald-700" role="status">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{message}</span>
            </p>
          )}
          {status === "error" && (
            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-amber-700" role="alert">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{message}</span>
            </p>
          )}

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{c.privacyNote}</span>
            <a
              href="/feed.xml"
              className="inline-flex items-center gap-1 font-medium text-foreground/80 underline underline-offset-4 hover:text-foreground"
            >
              <Rss className="h-3.5 w-3.5" />
              {c.rssLabel}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
