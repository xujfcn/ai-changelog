import { NextRequest, NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_LOCALES = new Set(["en", "zh", "ja", "ko", "ru", "pt"]);

// Lightweight per-instance burst limiter (6 requests / 10 min per IP)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 6;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export async function GET() {
  const hasResend = Boolean(process.env.RESEND_API_KEY);
  const hasWebhook = Boolean(process.env.DIGEST_WEBHOOK_URL);
  return NextResponse.json({
    ok: true,
    configured: hasResend || hasWebhook,
    adapters: {
      resend: hasResend,
      webhook: hasWebhook,
    },
    rssUrl: "/feed.xml",
  });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, code: "invalid_json" }, { status: 400 });
  }

  // Silent honeypot drop for bots
  if (typeof body.company === "string" && body.company.trim().length > 0) {
    return NextResponse.json({ ok: true, mode: "subscribed" });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, code: "invalid_email" }, { status: 400 });
  }

  const rawLocale = typeof body.locale === "string" ? body.locale.trim().toLowerCase() : "en";
  const locale = VALID_LOCALES.has(rawLocale) ? rawLocale : "en";
  const source =
    typeof body.source === "string" && body.source.trim().length > 0
      ? body.source.trim().slice(0, 64)
      : "homepage_digest";

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json({ ok: false, code: "rate_limited" }, { status: 429 });
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const resendAudienceId = process.env.RESEND_AUDIENCE_ID?.trim();
  const resendFrom = process.env.RESEND_FROM_EMAIL?.trim();
  const webhookUrl = process.env.DIGEST_WEBHOOK_URL?.trim();

  if (!resendKey && !webhookUrl) {
    return NextResponse.json(
      { ok: false, code: "not_configured", rssUrl: "/feed.xml" },
      { status: 503 }
    );
  }

  const subscribedAt = new Date().toISOString();
  let persisted = false;
  const errors: string[] = [];

  if (resendKey) {
    try {
      const endpoint = resendAudienceId
        ? `https://api.resend.com/audiences/${encodeURIComponent(resendAudienceId)}/contacts`
        : "https://api.resend.com/contacts";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          unsubscribed: false,
        }),
      });
      if (res.ok || res.status === 409) {
        persisted = true;
      } else {
        errors.push(`resend_contact_${res.status}`);
      }

      // Optional confirmation email if sender address is configured
      if (persisted && resendFrom) {
        const subject =
          locale === "zh"
            ? "欢迎订阅 AI Model Changelog 每周模型发布速递"
            : "Welcome to AI Model Changelog Weekly Digest";
        const html =
          locale === "zh"
            ? `<p>感谢订阅 <strong>AI Model Changelog</strong>！</p><p>每周我们会汇总 OpenAI、Anthropic、Google、DeepSeek、Meta 与 Mistral 的最新模型发布、降价与弃用通知。</p><p>想用一把 API Key 立刻测试最新模型？前往 <a href="https://crazyrouter.com/tools/zh/base-url-config-generator/?utm_source=aichangelog&utm_medium=welcome_email&utm_campaign=weekly_digest">Crazyrouter 配置生成器</a> 或 <a href="https://crazyrouter.com/zh/pricing?utm_source=aichangelog&utm_medium=welcome_email&utm_campaign=weekly_digest">实时模型价格页</a>。</p>`
            : `<p>Thanks for subscribing to <strong>AI Model Changelog</strong>!</p><p>Every week we send a concise summary of major model releases, price drops, and deprecations across OpenAI, Anthropic, Google, DeepSeek, Meta, and Mistral.</p><p>Want to test new models right away with one API key? Try the <a href="https://crazyrouter.com/tools/base-url-config-generator/?utm_source=aichangelog&utm_medium=welcome_email&utm_campaign=weekly_digest">Crazyrouter Base URL Config Generator</a> or check <a href="https://crazyrouter.com/en/pricing?utm_source=aichangelog&utm_medium=welcome_email&utm_campaign=weekly_digest">live API pricing</a>.</p>`;
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [email],
            subject,
            html,
          }),
        }).catch(() => undefined);
      }
    } catch {
      errors.push("resend_network_error");
    }
  }

  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "aichangelog.digest.subscribed",
          email,
          locale,
          source,
          subscribedAt,
        }),
      });
      if (res.ok) {
        persisted = true;
      } else {
        errors.push(`webhook_${res.status}`);
      }
    } catch {
      errors.push("webhook_network_error");
    }
  }

  if (!persisted) {
    return NextResponse.json(
      { ok: false, code: "delivery_failed", errors, rssUrl: "/feed.xml" },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, mode: "subscribed", locale });
}
