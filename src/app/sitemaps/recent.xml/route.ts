import { renderRecentSitemapXml } from "@/lib/recent-sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const xml = renderRecentSitemapXml();
  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
