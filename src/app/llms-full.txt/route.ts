import { renderLlmsFullTxt } from "@/lib/geo-facts";

export const dynamic = "force-dynamic";

export async function GET() {
  const body = renderLlmsFullTxt();
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
