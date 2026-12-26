#!/usr/bin/env node
/**
 * Incremental IndexNow submitter for https://aichangelog.dev
 *
 * Usage:
 *   node scripts/push-indexnow.mjs
 *   node scripts/push-indexnow.mjs --dry-run
 *   node scripts/push-indexnow.mjs --force
 *   node scripts/push-indexnow.mjs --state path/to/state.json
 *   node scripts/push-indexnow.mjs --sitemap https://aichangelog.dev/sitemap-recent.xml
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const DEFAULT_HOST = "aichangelog.dev";
const DEFAULT_KEY = "b7e4c19a3f824d60a951c3e2f8041d6b";
const DEFAULT_SITEMAP = `https://${DEFAULT_HOST}/sitemap-recent.xml`;
const DEFAULT_STATE_PATH = path.resolve(process.cwd(), ".indexnow-state.json");
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const FETCH_TIMEOUT_MS = 15_000;
const MAX_BATCH_SIZE = 10_000;
const VALID_KEY_RE = /^[A-Za-z0-9-]{8,128}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATETIME_RE =
  /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/;

function isValidIsoCalendarDate(dateStr) {
  if (!ISO_DATE_RE.test(dateStr)) return false;
  const d = new Date(`${dateStr}T00:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === dateStr;
}

export function isValidLastmodDate(value) {
  if (typeof value !== "string" || !value) return false;
  if (ISO_DATE_RE.test(value)) {
    return isValidIsoCalendarDate(value);
  }
  const m = ISO_DATETIME_RE.exec(value);
  if (!m) return false;
  const [, datePart, hh, mm, ss, tz] = m;
  if (!isValidIsoCalendarDate(datePart)) return false;
  if (Number(hh) > 23 || Number(mm) > 59 || Number(ss) > 59) return false;
  if (tz !== "Z") {
    const [tzH, tzM] = tz.slice(1).split(":").map(Number);
    if (tzH > 23 || tzM > 59) return false;
  }
  return Number.isFinite(Date.parse(value));
}

export function isValidMarker(marker) {
  return marker === "seen" || isValidLastmodDate(marker);
}

function decodeNumericCodePoint(cp, raw) {
  if (!Number.isInteger(cp) || cp < 0 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) {
    throw new Error(`Invalid XML numeric character reference: ${raw}`);
  }
  return String.fromCodePoint(cp);
}

export function decodeXmlEntities(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const amp = text.indexOf("&", i);
    if (amp === -1) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, amp);
    const semi = text.indexOf(";", amp + 1);
    if (semi === -1) {
      throw new Error(`Invalid XML: unescaped '&' near "${text.slice(amp, amp + 20)}"`);
    }
    const token = text.slice(amp + 1, semi);
    if (token === "amp") {
      out += "&";
    } else if (token === "lt") {
      out += "<";
    } else if (token === "gt") {
      out += ">";
    } else if (token === "quot") {
      out += '"';
    } else if (token === "apos") {
      out += "'";
    } else if (/^#x[0-9a-fA-F]+$/.test(token)) {
      out += decodeNumericCodePoint(Number.parseInt(token.slice(2), 16), `&${token};`);
    } else if (/^#\d+$/.test(token)) {
      out += decodeNumericCodePoint(Number.parseInt(token.slice(1), 10), `&${token};`);
    } else {
      throw new Error(`Invalid XML entity reference: &${token};`);
    }
    i = semi + 1;
  }
  return out;
}

function localTagName(rawName) {
  const colonIdx = rawName.indexOf(":");
  return colonIdx === -1 ? rawName : rawName.slice(colonIdx + 1);
}

function validateTagAttributes(openName, attrPart) {
  const seenAttrs = new Set();
  const attrRe = /([A-Za-z_][\w:.-]*)\s*=\s*(?:"([^"<]*)"|'([^'<]*)')/g;
  let lastIndex = 0;
  let match;
  while ((match = attrRe.exec(attrPart)) !== null) {
    const between = attrPart.slice(lastIndex, match.index);
    if (between.trim().length > 0) {
      throw new Error(`Invalid sitemap XML: malformed attributes in <${openName}>`);
    }
    const attrName = match[1];
    if (seenAttrs.has(attrName)) {
      throw new Error(`Invalid sitemap XML: duplicate attribute "${attrName}" in <${openName}>`);
    }
    seenAttrs.add(attrName);
    const attrVal = match[2] ?? match[3] ?? "";
    decodeXmlEntities(attrVal);
    lastIndex = attrRe.lastIndex;
  }
  if (attrPart.slice(lastIndex).trim().length > 0 || seenAttrs.size === 0) {
    throw new Error(`Invalid sitemap XML: malformed attributes in <${openName}>`);
  }
}

/**
 * Strict, well-formed XML sitemap parser (zero dependencies):
 * - Ignores XML declarations and comments (rejecting malformed comments).
 * - Rejects unescaped '&', undefined entities, duplicate attributes, nested elements inside <loc>/<lastmod>,
 *   duplicate <loc> or <lastmod> inside <url>, invalid/empty <lastmod>, and content outside <urlset>.
 * - Preserves CDATA text literally without entity decoding.
 */
export function parseSitemapXml(xml) {
  if (typeof xml !== "string" || !xml.trim()) {
    throw new Error("Invalid sitemap XML: empty input");
  }

  let i = xml.charCodeAt(0) === 0xfeff ? 1 : 0;
  const len = xml.length;
  const stack = [];
  let rootSeen = false;
  let rootClosed = false;
  let currentUrl = null;
  let activeField = null;
  let fieldBuffer = "";
  const entries = [];
  const seen = new Set();

  while (i < len) {
    if (xml[i] === "<") {
      if (xml.startsWith("<!--", i)) {
        const end = xml.indexOf("-->", i + 4);
        if (end === -1) throw new Error("Invalid sitemap XML: unclosed comment");
        if (xml.slice(i + 4, end).includes("--")) {
          throw new Error("Invalid sitemap XML: '--' inside comment");
        }
        i = end + 3;
        continue;
      }

      if (xml.startsWith("<![CDATA[", i)) {
        if (stack.length === 0) {
          throw new Error("Invalid sitemap XML: CDATA outside root element");
        }
        const end = xml.indexOf("]]>", i + 9);
        if (end === -1) throw new Error("Invalid sitemap XML: unclosed CDATA section");
        const cdataText = xml.slice(i + 9, end);
        if (activeField) {
          fieldBuffer += cdataText;
        }
        i = end + 3;
        continue;
      }

      if (xml.startsWith("<?", i)) {
        const end = xml.indexOf("?>", i + 2);
        if (end === -1) throw new Error("Invalid sitemap XML: unclosed processing instruction");
        i = end + 2;
        continue;
      }

      if (xml.startsWith("<!", i)) {
        throw new Error("Invalid sitemap XML: unsupported DOCTYPE or declaration");
      }

      const tagEnd = xml.indexOf(">", i + 1);
      if (tagEnd === -1) throw new Error("Invalid sitemap XML: unclosed tag");
      const rawTag = xml.slice(i + 1, tagEnd).trim();
      if (!rawTag) throw new Error("Invalid sitemap XML: empty tag");

      if (rawTag.startsWith("/")) {
        const closeName = rawTag.slice(1).trim();
        if (!/^[A-Za-z_][\w:.-]*$/.test(closeName)) {
          throw new Error(`Invalid sitemap XML: malformed closing tag </${closeName}>`);
        }
        if (stack.length === 0 || stack[stack.length - 1] !== closeName) {
          throw new Error(`Invalid sitemap XML: mismatched closing tag </${closeName}>`);
        }
        stack.pop();
        const local = localTagName(closeName);

        if (activeField && local === activeField && stack.length === 2) {
          const val = fieldBuffer.trim();
          if (activeField === "loc") {
            if (currentUrl.loc !== null) {
              throw new Error("Invalid sitemap XML: duplicate <loc> inside <url>");
            }
            if (!val) {
              throw new Error("Invalid sitemap XML: empty <loc> inside <url>");
            }
            currentUrl.loc = val;
          } else if (activeField === "lastmod") {
            if (currentUrl.hasLastmod) {
              throw new Error("Invalid sitemap XML: duplicate <lastmod> inside <url>");
            }
            currentUrl.hasLastmod = true;
            currentUrl.lastmod = val;
          }
          activeField = null;
          fieldBuffer = "";
        } else if (local === "url" && stack.length === 1 && currentUrl) {
          if (!currentUrl.loc) {
            throw new Error("Invalid sitemap XML: <url> missing <loc>");
          }
          if (currentUrl.hasLastmod && !isValidLastmodDate(currentUrl.lastmod)) {
            throw new Error(
              `Invalid sitemap <lastmod> marker "${currentUrl.lastmod}" for ${currentUrl.loc}`
            );
          }
          if (!seen.has(currentUrl.loc)) {
            seen.add(currentUrl.loc);
            entries.push({
              loc: currentUrl.loc,
              lastmod: currentUrl.hasLastmod ? currentUrl.lastmod : null,
            });
          }
          currentUrl = null;
        } else if (stack.length === 0) {
          rootClosed = true;
        }

        i = tagEnd + 1;
        continue;
      }

      const selfClosing = rawTag.endsWith("/");
      const body = selfClosing ? rawTag.slice(0, -1).trim() : rawTag;
      const nameMatch = /^([A-Za-z_][\w:.-]*)(?:\s+([\s\S]*))?$/.exec(body);
      if (!nameMatch) {
        throw new Error(`Invalid sitemap XML: malformed opening tag <${rawTag}>`);
      }
      const openName = nameMatch[1];
      const attrPart = nameMatch[2] || "";
      if (attrPart) {
        validateTagAttributes(openName, attrPart);
      }

      const local = localTagName(openName);
      if (rootClosed) {
        throw new Error("Invalid sitemap XML: unexpected content after </urlset>");
      }

      if (activeField) {
        throw new Error(
          `Invalid sitemap XML: unexpected child element <${openName}> inside <${activeField}>`
        );
      }

      if (!rootSeen) {
        if (local !== "urlset") {
          throw new Error(`Invalid sitemap XML: expected <urlset> root, got <${openName}>`);
        }
        rootSeen = true;
        if (selfClosing) {
          rootClosed = true;
        } else {
          stack.push(openName);
        }
        i = tagEnd + 1;
        continue;
      }

      if (selfClosing) {
        if (stack.length === 2 && currentUrl && (local === "loc" || local === "lastmod")) {
          throw new Error(`Invalid sitemap XML: empty self-closing <${local}/> inside <url>`);
        }
      } else {
        stack.push(openName);
        if (stack.length === 2 && local === "url") {
          currentUrl = { loc: null, hasLastmod: false, lastmod: null };
        } else if (stack.length === 3 && currentUrl && (local === "loc" || local === "lastmod")) {
          activeField = local;
          fieldBuffer = "";
        }
      }

      i = tagEnd + 1;
      continue;
    }

    const nextLt = xml.indexOf("<", i);
    const chunk = nextLt === -1 ? xml.slice(i) : xml.slice(i, nextLt);
    if (stack.length === 0) {
      if (chunk.trim().length > 0) {
        throw new Error("Invalid sitemap XML: unexpected text outside <urlset>");
      }
    } else {
      const decoded = decodeXmlEntities(chunk);
      if (activeField) {
        fieldBuffer += decoded;
      }
    }
    i = nextLt === -1 ? len : nextLt;
  }

  if (!rootSeen || !rootClosed || stack.length !== 0) {
    throw new Error("Invalid sitemap XML: unclosed elements or missing </urlset>");
  }

  return entries;
}

function readOptionValue(argv, index, flagName) {
  const next = argv[index + 1];
  if (next === undefined || next === "" || next.startsWith("-")) {
    throw new Error(`Missing or invalid value for ${flagName}`);
  }
  return next;
}

export function parseArgs(argv, env = process.env) {
  const opts = {
    dryRun: false,
    force: false,
    sitemap: DEFAULT_SITEMAP,
    statePath: DEFAULT_STATE_PATH,
    host: DEFAULT_HOST,
    key: env.INDEXNOW_KEY || DEFAULT_KEY,
    batchSize: 500,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      opts.dryRun = true;
    } else if (arg === "--force") {
      opts.force = true;
    } else if (arg === "--sitemap") {
      opts.sitemap = readOptionValue(argv, i, "--sitemap");
      i++;
    } else if (arg === "--state") {
      opts.statePath = path.resolve(readOptionValue(argv, i, "--state"));
      i++;
    } else if (arg === "--batch-size") {
      const raw = readOptionValue(argv, i, "--batch-size");
      i++;
      const n = Number.parseInt(raw, 10);
      if (!/^\d+$/.test(raw) || !Number.isInteger(n) || n < 1 || n > MAX_BATCH_SIZE) {
        throw new Error(`Invalid --batch-size: must be 1..${MAX_BATCH_SIZE}`);
      }
      opts.batchSize = n;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!VALID_KEY_RE.test(opts.key)) {
    throw new Error("Invalid IndexNow key format");
  }

  try {
    const parsedSitemap = new URL(opts.sitemap);
    if (parsedSitemap.protocol !== "https:" || parsedSitemap.port !== "") {
      throw new Error("Sitemap URL must use canonical https origin without custom port");
    }
  } catch (err) {
    throw new Error(`Invalid --sitemap URL: ${err.message}`);
  }

  return opts;
}

export function isValidSubmittedUrl(urlStr, expectedHost) {
  try {
    const u = new URL(urlStr);
    return (
      u.protocol === "https:" &&
      u.hostname === expectedHost &&
      u.port === "" &&
      u.username === "" &&
      u.password === ""
    );
  } catch {
    return false;
  }
}

export function loadState(statePath, force, expectedHost = DEFAULT_HOST, fsImpl = fs) {
  if (!fsImpl.existsSync(statePath)) {
    return { submitted: {} };
  }
  const raw = fsImpl.readFileSync(statePath, "utf8");
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    if (force) return { submitted: {} };
    throw new Error(`Corrupt state file ${statePath}: ${err.message} (use --force to reset)`);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    if (force) return { submitted: {} };
    throw new Error(`Invalid state object in ${statePath} (use --force to reset)`);
  }
  const submitted = parsed.submitted;
  if (!submitted || typeof submitted !== "object" || Array.isArray(submitted)) {
    if (force) return { submitted: {} };
    throw new Error(`Invalid state.submitted in ${statePath} (use --force to reset)`);
  }
  for (const [k, v] of Object.entries(submitted)) {
    if (!isValidSubmittedUrl(k, expectedHost) || !isValidMarker(v)) {
      if (force) return { submitted: {} };
      throw new Error(`Invalid state.submitted entry in ${statePath} (use --force to reset)`);
    }
  }
  return { submitted: { ...submitted } };
}

export function saveStateAtomic(statePath, state, fsImpl = fs) {
  const dir = path.dirname(statePath);
  fsImpl.mkdirSync(dir, { recursive: true });
  const tmpPath = `${statePath}.${process.pid}.${Date.now()}.tmp`;
  const payload = JSON.stringify(
    {
      updatedAt: new Date().toISOString(),
      submitted: state.submitted,
    },
    null,
    2
  );
  try {
    fsImpl.writeFileSync(tmpPath, `${payload}\n`, "utf8");
    fsImpl.renameSync(tmpPath, statePath);
  } finally {
    if (fsImpl.existsSync(tmpPath)) {
      try {
        fsImpl.unlinkSync(tmpPath);
      } catch {
        // best-effort temp cleanup
      }
    }
  }
}

async function fetchText(url, fetchImpl) {
  const res = await fetchImpl(url, {
    method: "GET",
    headers: { "User-Agent": "aichangelog-indexnow/1.0" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`GET ${url} failed with HTTP ${res.status}`);
  }
  return await res.text();
}

async function submitBatch(host, key, keyLocation, urlList, fetchImpl) {
  const res = await fetchImpl(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "User-Agent": "aichangelog-indexnow/1.0",
    },
    body: JSON.stringify({
      host,
      key,
      keyLocation,
      urlList,
    }),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  const body = await res.text().catch(() => "");
  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`IndexNow POST failed: HTTP ${res.status} ${body.slice(0, 200)}`);
  }
  return { status: res.status, body };
}

export async function run(argv = process.argv.slice(2), deps = {}) {
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const fsImpl = deps.fsImpl ?? fs;
  const log = deps.log ?? console.log;
  const opts = parseArgs(argv, deps.env ?? process.env);
  const keyLocation = `https://${opts.host}/${opts.key}.txt`;
  const lockPath = `${opts.statePath}.lock`;

  let lockFd = null;
  let lockCreated = false;

  try {
    if (!opts.dryRun) {
      fsImpl.mkdirSync(path.dirname(opts.statePath), { recursive: true });
      try {
        lockFd = fsImpl.openSync(lockPath, "wx");
        lockCreated = true;
      } catch (err) {
        throw new Error(`Unable to acquire lock ${lockPath}: ${err.message}`);
      }
      fsImpl.writeSync(lockFd, `${process.pid} ${new Date().toISOString()}\n`);
    }

    const keyBody = (await fetchText(keyLocation, fetchImpl)).trim();
    if (keyBody !== opts.key) {
      throw new Error(`Key verification mismatch at ${keyLocation}`);
    }

    const xml = await fetchText(opts.sitemap, fetchImpl);
    const entries = parseSitemapXml(xml);

    const validatedEntries = [];
    for (const entry of entries) {
      if (!isValidSubmittedUrl(entry.loc, opts.host)) continue;
      const marker = entry.lastmod === null ? "seen" : entry.lastmod;
      if (entry.lastmod !== null && !isValidLastmodDate(entry.lastmod)) {
        throw new Error(`Invalid sitemap <lastmod> marker "${entry.lastmod}" for ${entry.loc}`);
      }
      validatedEntries.push({ loc: entry.loc, marker });
    }

    const state = loadState(opts.statePath, opts.force, opts.host, fsImpl);
    const toSubmit = [];
    for (const entry of validatedEntries) {
      const prev = Object.hasOwn(state.submitted, entry.loc) ? state.submitted[entry.loc] : undefined;
      if (opts.force || prev !== entry.marker) {
        toSubmit.push(entry);
      }
    }

    log(
      `[indexnow] key verified (${keyLocation}), sitemap=${opts.sitemap}, total=${validatedEntries.length}, changed=${toSubmit.length}`
    );

    if (toSubmit.length === 0) {
      log("[indexnow] nothing changed; skipping submission.");
      return { total: validatedEntries.length, changed: 0, submitted: 0 };
    }

    if (opts.dryRun) {
      log("[indexnow] --dry-run sample:", toSubmit.slice(0, 10).map((x) => x.loc));
      return { total: validatedEntries.length, changed: toSubmit.length, submitted: 0 };
    }

    let submittedCount = 0;
    for (let i = 0; i < toSubmit.length; i += opts.batchSize) {
      const batch = toSubmit.slice(i, i + opts.batchSize);
      const result = await submitBatch(
        opts.host,
        opts.key,
        keyLocation,
        batch.map((b) => b.loc),
        fetchImpl
      );
      submittedCount += batch.length;
      log(
        `[indexnow] batch ${Math.floor(i / opts.batchSize) + 1}: submitted=${batch.length} http=${result.status}`
      );
      for (const item of batch) {
        state.submitted[item.loc] = item.marker;
      }
      saveStateAtomic(opts.statePath, state, fsImpl);
    }

    return { total: validatedEntries.length, changed: toSubmit.length, submitted: submittedCount };
  } finally {
    if (lockFd !== null) {
      try {
        fsImpl.closeSync(lockFd);
      } catch {
        // ignore
      }
    }
    if (lockCreated) {
      try {
        fsImpl.unlinkSync(lockPath);
      } catch {
        // ignore
      }
    }
  }
}

export function isDirectExecution(argv1 = process.argv[1], metaUrl = import.meta.url) {
  if (!argv1) return false;
  return path.resolve(argv1) === path.resolve(fileURLToPath(metaUrl));
}

if (isDirectExecution()) {
  run().catch((err) => {
    console.error(`[indexnow] ERROR: ${err.message}`);
    process.exit(1);
  });
}
