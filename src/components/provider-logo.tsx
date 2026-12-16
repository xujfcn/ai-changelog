export const KNOWN_PROVIDER_LOGOS = [
  "openai",
  "anthropic",
  "google",
  "deepseek",
  "meta",
  "mistral",
] as const;

export type KnownProviderLogo = (typeof KNOWN_PROVIDER_LOGOS)[number];

const KNOWN_SET = new Set<string>(KNOWN_PROVIDER_LOGOS);

export function getProviderLogoPath(providerSlug: string): string | null {
  const key = providerSlug.toLowerCase();
  return KNOWN_SET.has(key) ? `/provider-logos/${key}.svg` : null;
}

export function inferProviderFromModelId(modelId: string): KnownProviderLogo | null {
  const id = modelId.toLowerCase();
  if (
    id.startsWith("gpt-") ||
    id.startsWith("o1") ||
    id.startsWith("o3") ||
    id.startsWith("o4") ||
    id.startsWith("chatgpt") ||
    id.startsWith("dall-e") ||
    id.startsWith("sora") ||
    id.startsWith("whisper") ||
    id.startsWith("tts-") ||
    id.startsWith("text-embedding-")
  ) {
    return "openai";
  }
  if (id.startsWith("claude-")) return "anthropic";
  if (id.startsWith("gemini-") || id.startsWith("gemma-") || id.startsWith("veo-") || id.startsWith("imagen-")) {
    return "google";
  }
  if (id.startsWith("deepseek-")) return "deepseek";
  if (id.startsWith("llama-") || id.startsWith("meta-llama")) return "meta";
  if (
    id.startsWith("mistral-") ||
    id.startsWith("mixtral-") ||
    id.startsWith("codestral") ||
    id.startsWith("pixtral") ||
    id.startsWith("ministral") ||
    id.startsWith("devstral") ||
    id.startsWith("magistral")
  ) {
    return "mistral";
  }
  return null;
}

export function ProviderLogo({
  provider,
  size = 18,
  className = "",
  alt = "",
}: {
  provider: string;
  size?: number;
  className?: string;
  alt?: string;
}) {
  const src = getProviderLogoPath(provider);
  if (!src) return null;
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      aria-hidden={alt === "" ? true : undefined}
      className={`inline-block shrink-0 object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
