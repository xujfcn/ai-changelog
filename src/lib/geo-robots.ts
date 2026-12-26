import { SITE_URL } from "@/lib/geo-utils";

export const ALLOWED_AI_AND_SEARCH_BOTS = [
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "Applebot",
  "Applebot-Extended",
] as const;

export const COMMON_DISALLOW_RULES = [
  "/api/",
  "/*?*q=",
  "/*?*utm_",
] as const;

export function buildRobotsTxt(): string {
  const lines: string[] = [
    `# AI Model Changelog (${SITE_URL}) robots.txt`,
    `# Machine-readable summaries for LLMs and AI search engines:`,
    `# LLMs: ${SITE_URL}/llms.txt`,
    `# LLMs-Full: ${SITE_URL}/llms-full.txt`,
    `# RSS: ${SITE_URL}/feed.xml`,
    "",
    "User-agent: *",
    "Allow: /",
    ...COMMON_DISALLOW_RULES.map((rule) => `Disallow: ${rule}`),
    "",
  ];

  for (const bot of ALLOWED_AI_AND_SEARCH_BOTS) {
    lines.push(`User-agent: ${bot}`);
    lines.push("Allow: /");
    for (const rule of COMMON_DISALLOW_RULES) {
      lines.push(`Disallow: ${rule}`);
    }
    lines.push("");
  }

  lines.push(`Sitemap: ${SITE_URL}/sitemap.xml`);
  lines.push(`Sitemap: ${SITE_URL}/sitemap-recent.xml`);
  lines.push("");

  return lines.join("\n");
}
