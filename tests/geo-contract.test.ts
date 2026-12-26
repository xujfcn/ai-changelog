import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { formatContextWindow, formatDate, getAllProviders, getModel } from "@/lib/data";
import { getHtmlLang, getLocalizedPath, locales } from "@/lib/i18n";
import {
  buildSiteEntityGraphJsonLd,
  formatCrazyrouterTiers,
  formatExactContextWindow,
  formatListPricingSummary,
  getApiSnapshotLastMod,
  getCompareHubLastMod,
  getCompareLastMod,
  getLatestChangelogLastMod,
  getSiteLastMod,
  INDEXNOW_KEY,
  normalizeIsoDate,
  PARENT_ORG_SAME_AS_URLS,
  renderLlmsFullTxt,
  renderLlmsTxt,
  safeJsonLd,
  SITE_URL,
} from "@/lib/geo-facts";
import { ALLOWED_AI_AND_SEARCH_BOTS, buildRobotsTxt, COMMON_DISALLOW_RULES } from "@/lib/geo-robots";
import {
  buildCompareDetailJsonLd,
  buildCompareHubJsonLd,
  COMPARE_PAGES,
  getCompareResolved,
  getRelatedCompares,
  getResolvedCompareFaqs,
} from "@/lib/compare-pages";
import { getRecentSitemapEntries, renderRecentSitemapXml } from "@/lib/recent-sitemap";
import sitemap, { buildSitemapEntries } from "@/app/sitemap";
import {
  decodeXmlEntities,
  isDirectExecution,
  isValidMarker,
  isValidSubmittedUrl,
  loadState,
  parseArgs,
  parseSitemapXml,
  run as runIndexNow,
} from "../scripts/push-indexnow.mjs";

const FORBIDDEN_PATTERNS = [
  /free\s+trial/i,
  /free\s+credits?/i,
  new RegExp("\\u514d\\u8d39\\u989d\\u5ea6"),
];

function assertNoForbiddenCopy(text: string, label: string) {
  for (const re of FORBIDDEN_PATTERNS) {
    assert.equal(re.test(text), false, `${label} matched forbidden pattern ${re}`);
  }
  assert.equal(/\bNaN\b/.test(text), false, `${label} contains NaN`);
  assert.equal(/\bundefined\b/.test(text), false, `${label} contains undefined`);
}

test("formatContextWindow and formatExactContextWindow are unified and never round unsafely", () => {
  const cases: Array<[number, string]> = [
    [1_000_000, "1M"],
    [1_050_000, "1.05M"],
    [1_048_576, "1,048,576"],
    [128_000, "128K"],
    [199_999, "199,999"],
  ];
  for (const [tokens, expected] of cases) {
    assert.equal(formatExactContextWindow(tokens), expected);
    assert.equal(formatContextWindow(tokens), expected);
  }
});

test("formatDate formats date-only strings in UTC without shifting days", () => {
  assert.equal(formatDate("2026-12-21", "en"), "Dec 21, 2026");
  assert.equal(normalizeIsoDate("2026-02-31"), null);
  assert.equal(normalizeIsoDate("2026-12-26"), "2026-12-26");
});

test("safeJsonLd escapes '<' to prevent script breakouts", () => {
  const out = safeJsonLd({ text: "</script><img src=x>" });
  assert.equal(out.includes("<"), false);
  assert.equal(out.includes("\\u003c/script>"), true);
});

test("formatListPricingSummary handles non-token units cleanly (e.g. voxtral-tts)", () => {
  const voxtral = getModel("mistral", "voxtral-tts");
  assert.ok(voxtral, "mistral/voxtral-tts must exist");
  const summary = formatListPricingSummary(voxtral.model);
  assert.equal(summary.includes("chars tokens"), false, `Unexpected unit suffix: ${summary}`);
  assert.ok(summary.includes("per 1K chars"));
});

test("tiered pricing formatter accurately includes >272K and peak/off-peak tiers", () => {
  const solCompare = getCompareResolved("claude-sonnet-5-6-vs-gpt-6-2-sol");
  assert.ok(solCompare);
  const solTiers = formatCrazyrouterTiers(solCompare.right.api);
  assert.ok(solTiers.includes("≤272K: $2.00/$10.00"), solTiers);
  assert.ok(solTiers.includes(">272K: $4.00/$15.00"), solTiers);

  const astraCompare = getCompareResolved("claude-opus-5-6-vs-gpt-6-3-astra");
  assert.ok(astraCompare);
  const astraTiers = formatCrazyrouterTiers(astraCompare.right.api);
  assert.ok(astraTiers.includes("≤272K: $8.00/$40.00"), astraTiers);
  assert.ok(astraTiers.includes(">272K: $16.00/$60.00"), astraTiers);

  const deepseekCompare = getCompareResolved("claude-sonnet-5-6-vs-deepseek-v4-1-flash");
  assert.ok(deepseekCompare);
  const dsTiers = formatCrazyrouterTiers(deepseekCompare.right.api);
  assert.ok(dsTiers.includes("peak:"), dsTiers);
  assert.ok(dsTiers.includes("off-peak:"), dsTiers);
});

test("llms.txt and llms-full.txt include ALL comparison models' tiered pricing (including GPT-6.2 Sol), providers, and zero forbidden copy", () => {
  const llms = renderLlmsTxt();
  const llmsFull = renderLlmsFullTxt();

  for (const [name, content] of [
    ["llms.txt", llms],
    ["llms-full.txt", llmsFull],
  ] as const) {
    assert.ok(content.length > 1000, `${name} should be substantive`);
    assert.ok(content.includes("aichangelog.dev"), `${name} must identify aichangelog.dev`);
    assert.ok(content.includes("Crazyrouter"), `${name} must mention Crazyrouter`);
    assert.ok(content.includes("Alipay"), `${name} must list Alipay`);
    assert.ok(content.includes("WeChat Pay"), `${name} must list WeChat Pay`);
    assert.ok(content.includes("USDT"), `${name} must list USDT`);
    assert.ok(content.includes("Stripe"), `${name} must list Stripe`);
    assert.ok(content.includes("https://api.crazyrouter.com/v1"), `${name} must include API base URL`);
    assert.ok(content.includes("≤272K: $8.00/$40.00; >272K: $16.00/$60.00"), `${name} missing Astra tiers`);
    assert.ok(content.includes("≤272K: $2.00/$10.00; >272K: $4.00/$15.00"), `${name} missing Sol tiers`);
    assert.ok(content.includes("peak:") && content.includes("off-peak:"), `${name} missing DeepSeek peak/off-peak`);
    assert.equal(content.includes("chars tokens"), false, `${name} must not emit 'chars tokens'`);
    assertNoForbiddenCopy(content, name);

    for (const provider of getAllProviders()) {
      assert.ok(
        content.includes(provider.displayName),
        `${name} missing provider ${provider.displayName}`
      );
    }

    for (const spec of COMPARE_PAGES) {
      assert.ok(
        content.includes(`${SITE_URL}/compare/${spec.slug}`),
        `${name} missing compare URL ${spec.slug}`
      );
    }
  }

  assert.ok(llmsFull.length > llms.length + 2000, "llms-full.txt must significantly expand llms.txt");
});

test("robots.txt allows all 14 AI and search bots with full Disallow parity and root-level sitemaps", () => {
  const robots = buildRobotsTxt();
  assert.equal(ALLOWED_AI_AND_SEARCH_BOTS.length, 14);
  for (const bot of ALLOWED_AI_AND_SEARCH_BOTS) {
    const expectedBlock = [
      `User-agent: ${bot}`,
      "Allow: /",
      ...COMMON_DISALLOW_RULES.map((rule) => `Disallow: ${rule}`),
    ].join("\n");
    assert.ok(robots.includes(expectedBlock), `robots.txt missing full block for ${bot}`);
  }
  assert.ok(robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`));
  assert.ok(robots.includes(`Sitemap: ${SITE_URL}/sitemap-recent.xml`));
  assert.ok(robots.includes(`${SITE_URL}/llms.txt`));
  assert.equal(
    fs.existsSync(path.resolve(process.cwd(), "public/robots.txt")),
    false,
    "Static public/robots.txt must be removed so app/robots.txt/route.ts is authoritative"
  );
});

test("compare pages resolve real models, cover all 6 locales, form 0-orphan circular graph, and emit valid JSON-LD with inLanguage", () => {
  assert.equal(COMPARE_PAGES.length, 6);
  const inDegree = new Map<string, number>();
  for (const spec of COMPARE_PAGES) {
    inDegree.set(spec.slug, 0);
  }

  for (const spec of COMPARE_PAGES) {
    const resolved = getCompareResolved(spec.slug);
    assert.ok(resolved, `Compare spec ${spec.slug} failed to resolve real models`);
    assert.equal(resolved.left.model.status, "active");
    assert.equal(resolved.right.model.status, "active");
    assert.ok(resolved.left.api);
    assert.ok(resolved.right.api);

    const peers = getRelatedCompares(spec.slug);
    assert.equal(peers.length, 2);
    for (const peer of peers) {
      assert.notEqual(peer.slug, spec.slug);
      inDegree.set(peer.slug, (inDegree.get(peer.slug) ?? 0) + 1);
    }

    for (const locale of locales) {
      const copy = spec.locales[locale];
      assert.ok(copy);
      assert.ok(copy.category.length > 2);
      assert.ok(copy.title.length > 10);
      assert.ok(copy.summary.length > 20);
      const faqs = getResolvedCompareFaqs(resolved, locale);
      assert.ok(faqs.length >= 3);
      assertNoForbiddenCopy(JSON.stringify({ copy, faqs }), `${spec.slug}:${locale}`);

      const ld = buildCompareDetailJsonLd(resolved, locale);
      const types = ld["@graph"].map((n) => n["@type"]);
      assert.deepEqual(types, ["WebPage", "FAQPage", "BreadcrumbList"]);
      assert.equal((ld["@graph"][0] as { inLanguage: string }).inLanguage, getHtmlLang(locale));
    }
  }

  for (const [slug, deg] of inDegree.entries()) {
    assert.equal(deg, 2, `Compare page ${slug} should have in-degree 2 (0 orphans)`);
  }

  for (const locale of locales) {
    const hubLd = buildCompareHubJsonLd(locale);
    assert.deepEqual(
      hubLd["@graph"].map((n) => n["@type"]),
      ["CollectionPage", "BreadcrumbList"]
    );
    assert.equal((hubLd["@graph"][0] as { inLanguage: string }).inLanguage, getHtmlLang(locale));
  }
});

test("pricing snapshot updates (including same-day and sub-second timestamps) invalidate comparison sitemap and structured-data lastmod markers", () => {
  const snap1 = "2026-12-26T08:00:00.100Z";
  const snap2 = "2026-12-26T08:00:00.900Z";
  assert.notEqual(getCompareHubLastMod(snap1), getCompareHubLastMod(snap2));
  assert.equal(getCompareHubLastMod(snap2), snap2);

  for (const spec of COMPARE_PAGES) {
    assert.equal(getCompareLastMod(spec, snap2), snap2);
  }

  const futureMain = buildSitemapEntries(snap2);
  const futureCompareEntries = futureMain.filter((e) => e.url.includes("/compare"));
  assert.equal(futureCompareEntries.length, 42);
  for (const entry of futureCompareEntries) {
    assert.equal(entry.lastModified, snap2);
  }

  const futureRecent = getRecentSitemapEntries(snap2);
  const futureRecentCompares = futureRecent.filter((e) => e.loc.includes("/compare"));
  assert.equal(futureRecentCompares.length, 42);
  for (const entry of futureRecentCompares) {
    assert.equal(entry.lastmod, snap2);
  }
});

test("recent sitemap and main sitemap use honest per-route lastModified dates and valid routes", () => {
  const sitemapSource = fs.readFileSync(path.resolve(process.cwd(), "src/app/sitemap.ts"), "utf8");
  assert.equal(
    sitemapSource.includes("new Date("),
    false,
    "src/app/sitemap.ts must not use new Date() for lastModified"
  );

  const mainEntries = sitemap();
  const byUrl = new Map(mainEntries.map((e) => [e.url, e]));
  assert.equal(byUrl.get(`${SITE_URL}/changelog`)?.lastModified, getLatestChangelogLastMod());
  assert.equal(byUrl.get(`${SITE_URL}/api-models`)?.lastModified, getApiSnapshotLastMod());

  const siteMax = getSiteLastMod();
  for (const entry of mainEntries) {
    assert.equal(typeof entry.lastModified, "string");
    assert.equal(isValidMarker(entry.lastModified as string), true, `Invalid lastModified: ${entry.lastModified}`);
    assert.ok((entry.lastModified as string).slice(0, 10) <= siteMax.slice(0, 10));
  }

  const xml = renderRecentSitemapXml();
  const recentEntries = getRecentSitemapEntries();
  const parsed = parseSitemapXml(xml);
  assert.equal(parsed.length, recentEntries.length);
  assert.ok(recentEntries.length >= 100);

  for (const entry of recentEntries) {
    assert.ok(byUrl.has(entry.loc), `Recent sitemap entry missing from main sitemap: ${entry.loc}`);
    assert.equal(isValidMarker(entry.lastmod), true, `Invalid recent lastmod: ${entry.lastmod}`);
  }
});

test("sitewide entity graph JSON-LD and UnifiedApiFactStrip have valid schema and zero forbidden copy", () => {
  const graph = buildSiteEntityGraphJsonLd();
  assert.deepEqual(
    graph["@graph"].map((n) => n["@type"]),
    ["Organization", "WebSite", "Dataset"]
  );
  const org = graph["@graph"][0] as {
    description: string;
    sameAs?: string[];
    parentOrganization: { sameAs: string[] };
  };
  assert.equal(org.sameAs, undefined, "Child organization must not conflate parent/personal URLs in sameAs");
  assert.deepEqual(org.parentOrganization.sameAs, [...PARENT_ORG_SAME_AS_URLS]);
  assert.ok(org.description.includes("aichangelog.dev"));
  assertNoForbiddenCopy(JSON.stringify(graph), "entity-graph");

  const stripSource = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/unified-api-fact-strip.tsx"),
    "utf8"
  );
  assertNoForbiddenCopy(stripSource, "unified-api-fact-strip.tsx");
});

test("IndexNow XML parser enforces strict document structure and preserves literal CDATA", () => {
  // Valid CDATA preserves literal &amp; without decoding
  const cdataParsed = parseSitemapXml(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc><![CDATA[https://aichangelog.dev/compare?a=1&amp;b=2]]></loc><lastmod>2026-12-26</lastmod></url></urlset>`
  );
  assert.equal(cdataParsed.length, 1);
  assert.equal(cdataParsed[0].loc, "https://aichangelog.dev/compare?a=1&amp;b=2");

  // Ignores URLs inside XML comments
  const commentParsed = parseSitemapXml(
    `<urlset><!-- <url><loc>https://aichangelog.dev/fake</loc></url> --><url><loc>https://aichangelog.dev/compare</loc><lastmod>2026-12-26</lastmod></url></urlset>`
  );
  assert.equal(commentParsed.length, 1);
  assert.equal(commentParsed[0].loc, "https://aichangelog.dev/compare");

  // Rejects URL outside </urlset>
  assert.throws(
    () =>
      parseSitemapXml(
        `<urlset><url><loc>https://aichangelog.dev/compare</loc></url></urlset><url><loc>https://aichangelog.dev/evil</loc></url>`
      ),
    /Invalid sitemap XML/
  );

  // Rejects valid URL followed by malformed XML
  assert.throws(
    () =>
      parseSitemapXml(
        `<urlset><url><loc>https://aichangelog.dev/compare</loc></url><broken></urlset>`
      ),
    /Invalid sitemap XML/
  );

  // Rejects non-sitemap HTML, unescaped '&', undefined entities, duplicate attrs, nested elements, and invalid/duplicate lastmod
  assert.throws(() => parseSitemapXml("<html><body>not a sitemap</body></html>"), /Invalid sitemap XML/);
  assert.throws(
    () => parseSitemapXml(`<urlset><url><loc>https://aichangelog.dev/compare?a=1&b=2</loc></url></urlset>`),
    /Invalid XML/
  );
  assert.throws(
    () => parseSitemapXml(`<urlset><url><loc>https://aichangelog.dev/&nbsp;</loc></url></urlset>`),
    /Invalid XML entity/
  );
  assert.throws(
    () => parseSitemapXml(`<urlset a="1" a="2"><url><loc>https://aichangelog.dev/compare</loc></url></urlset>`),
    /duplicate attribute/
  );
  assert.throws(
    () => parseSitemapXml(`<urlset xmlns="http://example.com?a=1&b=2"><url><loc>https://aichangelog.dev/compare</loc></url></urlset>`),
    /Invalid XML/
  );
  assert.throws(
    () => parseSitemapXml(`<urlset xmlns="&bogus;"><url><loc>https://aichangelog.dev/compare</loc></url></urlset>`),
    /Invalid XML entity/
  );
  assert.throws(
    () => parseSitemapXml(`<urlset><url><loc>https://aichangelog.dev/<b>compare</b></loc></url></urlset>`),
    /unexpected child element/
  );
  assert.throws(
    () => parseSitemapXml(`<urlset><url><loc>https://aichangelog.dev/compare</loc><lastmod>2026-12-<span>26</span></lastmod></url></urlset>`),
    /unexpected child element/
  );
  assert.throws(
    () => parseSitemapXml(`<urlset><url><loc>https://aichangelog.dev/compare</loc><lastmod>seen</lastmod></url></urlset>`),
    /Invalid sitemap <lastmod>/
  );
  assert.throws(
    () => parseSitemapXml(`<urlset><url><loc>https://aichangelog.dev/compare</loc><lastmod></lastmod></url></urlset>`),
    /Invalid sitemap <lastmod>/
  );
  assert.throws(
    () =>
      parseSitemapXml(
        `<urlset><url><loc>https://aichangelog.dev/compare</loc><lastmod>2026-12-26</lastmod></url><url><loc>https://aichangelog.dev/compare</loc><lastmod>bad-date</lastmod></url></urlset>`
      ),
    /Invalid sitemap <lastmod>/
  );
  assert.throws(
    () =>
      parseSitemapXml(
        `<urlset><url><loc>https://aichangelog.dev/compare</loc><lastmod>bad-date</lastmod><lastmod>2026-12-26</lastmod></url></urlset>`
      ),
    /duplicate <lastmod>/
  );
  assert.throws(() => decodeXmlEntities("&#x110000;"), /Invalid XML numeric character reference/);
  assert.equal(decodeXmlEntities("&amp;lt;tag&amp;gt;"), "&lt;tag&gt;");
  assert.equal(decodeXmlEntities("&#x61;&#98;"), "ab");
});

test("IndexNow script validates args, canonical origin, strict markers, dry-run safety, and lock cleanup", async () => {
  const keyFilePath = path.resolve(process.cwd(), `public/${INDEXNOW_KEY}.txt`);
  assert.equal(fs.existsSync(keyFilePath), true);
  assert.equal(fs.readFileSync(keyFilePath, "utf8").trim(), INDEXNOW_KEY);

  assert.throws(() => parseArgs(["--state", "--dry-run"]), /Missing or invalid value for --state/);
  assert.throws(() => parseArgs(["--sitemap"]), /Missing or invalid value for --sitemap/);
  assert.throws(() => parseArgs(["--batch-size", "0"]), /Invalid --batch-size/);

  assert.equal(isValidSubmittedUrl("https://aichangelog.dev/compare", "aichangelog.dev"), true);
  assert.equal(isValidSubmittedUrl("https://aichangelog.dev:8443/compare", "aichangelog.dev"), false);
  assert.equal(isValidMarker("2026-12-26"), true);
  assert.equal(isValidMarker("2026-12-26T16:12:41Z"), true);
  assert.equal(isValidMarker("2026-02-31"), false);
  assert.equal(isValidMarker("2026-99-99"), false);
  assert.equal(isValidMarker("2026-12-26TABC"), false);
  assert.equal(isValidMarker("bad-date"), false);

  assert.equal(
    isDirectExecution(
      path.resolve("C:/tmp/dir with spaces/push-indexnow.mjs"),
      "file:///C:/tmp/dir%20with%20spaces/push-indexnow.mjs"
    ),
    true
  );

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "aichangelog-indexnow-test-"));
  const statePath = path.join(tmpDir, "nested", "state.json");
  let postCount = 0;
  let sitemapBody = `<?xml version="1.0"?><urlset><url><loc>${SITE_URL}/compare</loc><lastmod>2026-12-26</lastmod></url></urlset>`;

  const mockFetch = async (url: string, init?: { method?: string }) => {
    if (init?.method === "POST") {
      postCount++;
      return { ok: true, status: 200, text: async () => "" };
    }
    if (url.endsWith(`/${INDEXNOW_KEY}.txt`)) {
      return { ok: true, status: 200, text: async () => `${INDEXNOW_KEY}\n` };
    }
    return { ok: true, status: 200, text: async () => sitemapBody };
  };

  try {
    // Dry-run must NEVER issue a POST or create files
    const dryRes = await runIndexNow(["--dry-run", "--state", statePath], {
      fetchImpl: mockFetch,
      log: () => {},
    });
    assert.equal(postCount, 0, "--dry-run must never POST to IndexNow");
    assert.equal(dryRes.changed, 1);
    assert.equal(dryRes.submitted, 0);
    assert.equal(fs.existsSync(statePath), false);
    assert.equal(fs.existsSync(`${statePath}.lock`), false);

    // Invalid incoming sitemap <lastmod> must fail BEFORE submitting or persisting state
    sitemapBody = `<?xml version="1.0"?><urlset><url><loc>${SITE_URL}/compare</loc><lastmod>bad-date</lastmod></url></urlset>`;
    await assert.rejects(
      () => runIndexNow(["--state", statePath], { fetchImpl: mockFetch, log: () => {} }),
      /Invalid sitemap <lastmod> marker/
    );
    assert.equal(postCount, 0, "Invalid lastmod must fail before any POST");
    assert.equal(fs.existsSync(statePath), false, "Invalid lastmod must not persist corrupt state");

    // Lockfile cleanup when writeSync fails (simulated ENOSPC)
    sitemapBody = `<?xml version="1.0"?><urlset><url><loc>${SITE_URL}/compare</loc><lastmod>2026-12-26</lastmod></url></urlset>`;
    const failingFs = {
      ...fs,
      writeSync: () => {
        throw new Error("ENOSPC");
      },
    };
    await assert.rejects(
      () => runIndexNow(["--state", statePath], { fetchImpl: mockFetch, fsImpl: failingFs, log: () => {} }),
      /ENOSPC/
    );
    assert.equal(fs.existsSync(`${statePath}.lock`), false);

    // State validation rejects invalid URLs, custom ports, and bad calendar dates unless --force
    const badStatePath = path.join(tmpDir, "bad-state.json");
    fs.writeFileSync(badStatePath, JSON.stringify({ submitted: { "https://aichangelog.dev:8443/compare": "2026-12-26" } }));
    assert.throws(() => loadState(badStatePath, false, "aichangelog.dev"), /Invalid state\.submitted/);
    fs.writeFileSync(badStatePath, JSON.stringify({ submitted: { "https://aichangelog.dev/compare": "2026-02-31" } }));
    assert.throws(() => loadState(badStatePath, false, "aichangelog.dev"), /Invalid state\.submitted/);
    assert.deepEqual(loadState(badStatePath, true, "aichangelog.dev"), { submitted: {} });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
