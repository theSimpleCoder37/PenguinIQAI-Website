/**
 * Cloudflare Pages Function — GET /download
 *
 * One job: get the visitor straight to the newest stable PenguinIQ AI APK
 * file so the browser download starts immediately. The visitor must never
 * land on the GitHub Releases page in the success path, and must never be
 * silently served an older APK just because one lookup failed.
 *
 * How it resolves the file, in order:
 *  1. GitHub API: GET /repos/{repo}/releases/latest (2 quick attempts,
 *     4s timeout each). From that payload only:
 *       - the preferred asset EXPECTED_APK_ASSET_NAME (env var), when a
 *         non-empty name is configured and present; otherwise
 *       - the release's single non-debug .apk asset.
 *     There is intentionally NO built-in preferred filename any more: a
 *     pinned default like `PenguinIQAI-v1.0.apk` only ever matched the
 *     release it was written for, so every newer release (whose asset has
 *     a new version in its name) missed the pin and relied on luck.
 *  2. GitHub HTML discovery (used whenever the API cannot give a usable
 *     answer — most importantly the unauthenticated API rate limit,
 *     which is routinely exhausted from Cloudflare's shared egress IPs
 *     and was the real reason visitors kept getting the old APK):
 *       - GET /releases/latest with manual redirect handling, read the
 *         tag from the `Location: .../releases/tag/<tag>` header;
 *       - GET /releases/expanded_assets/<tag>, collect the .apk links
 *         that point at this repo's /releases/download/<tag>/ path, and
 *         apply the same preferred/single-candidate selection as (1).
 *     This path uses plain github.com pages, which are not subject to
 *     the api.github.com rate limit.
 *  3. Last resort only: redirect to KNOWN_APK_URL, the direct file URL
 *     of the last known good release. This is reached only when GitHub
 *     itself cannot be reached by either route above. Bump it when a
 *     newer release becomes the current one, so even a total GitHub
 *     outage serves the newest known APK instead of an old one.
 *
 * Every chosen URL is validated (HTTPS, github.com, this repo's
 * /releases/download/ path) and returned as a 302. GitHub then serves
 * the file itself, so the APK is never proxied through this Function.
 * All redirects are `Cache-Control: no-store`, so every click resolves
 * the newest release fresh instead of a cached old file URL.
 */

const REPO = 'theSimpleCoder37/PenguinIQAI';
const LATEST_RELEASE_API = `https://api.github.com/repos/${REPO}/releases/latest`;
const LATEST_RELEASE_PAGE = `https://github.com/${REPO}/releases/latest`;
// No built-in preferred asset name: the newest release's APK is selected
// dynamically (see header). EXPECTED_APK_ASSET_NAME can still be set in
// Cloudflare to pin an exact filename if a release ever ships several
// signed APKs at once; when it does not match, the single-candidate rule
// below still applies, so a stale pin degrades to "newest single APK",
// never to an old file.
const KNOWN_APK_URL =
  'https://github.com/theSimpleCoder37/PenguinIQAI/releases/download/v1.1.0/PenguinIQAI-v1.1.0.apk';
const TIMEOUT_MS = 4000;

function direct(url) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: url,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

function isAllowedAssetUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    // GitHub release downloads live on github.com/.../releases/download/
    // (which then redirects to signed storage for the actual bytes).
    // We only ever redirect to a browser_download_url GitHub returned.
    return (
      url.protocol === 'https:' &&
      url.hostname === 'github.com' &&
      url.pathname.includes(`/${REPO}/releases/download/`)
    );
  } catch {
    return false;
  }
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

// Fetch the latest-release payload via the GitHub API. Returns null on
// any failure (rate limit, timeout, error); the caller then tries HTML
// discovery, and only then the known-APK fallback.
async function fetchLatestRelease() {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetchWithTimeout(LATEST_RELEASE_API, {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'PenguinIQAI-Website-Download',
        },
      });
      if (!res.ok) return null;
      try {
        return await res.json();
      } catch {
        return null;
      }
    } catch {
      // Network hiccup: one quick retry, then the caller moves on.
    }
  }
  return null;
}

// Validate a `/releases/tag/<tag>` URL (from a Location header or a final
// request URL) and return just the tag, or null. Only this repo on
// github.com over HTTPS is ever accepted.
function tagFromReleaseUrl(rawUrl) {
  try {
    const url = new URL(rawUrl, `https://github.com/${REPO}/`);
    const prefix = `/${REPO}/releases/tag/`;
    if (
      url.protocol !== 'https:' ||
      url.hostname !== 'github.com' ||
      !url.pathname.startsWith(prefix)
    ) {
      return null;
    }
    const tag = decodeURIComponent(url.pathname.slice(prefix.length)).split('/')[0];
    if (!tag || tag === 'latest' || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(tag)) {
      return null;
    }
    return tag;
  } catch {
    return null;
  }
}

// Step 2a: discover the latest stable tag from github.com itself.
// `releases/latest` answers with a redirect to `/releases/tag/<tag>`;
// reading that header avoids api.github.com completely, so the API rate
// limit (per-IP, shared on Cloudflare egress) cannot break downloads.
async function fetchLatestTagFromHtml() {
  // Try reading the Location header first (manual redirect). Some
  // runtimes hide redirect headers, so also try letting the fetch
  // follow the redirect and reading the final request URL.
  for (const redirect of ['manual', 'follow']) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetchWithTimeout(LATEST_RELEASE_PAGE, {
          redirect,
          headers: {
            Accept: 'text/html,application/xhtml+xml',
            'User-Agent': 'PenguinIQAI-Website-Download',
          },
        });
        const tag =
          tagFromReleaseUrl(res.headers?.get?.('location') || '') ||
          (res.url ? tagFromReleaseUrl(res.url) : null);
        if (tag) return tag;
        // A definitive answer without a tag (e.g. 404 no release): stop
        // retrying this mode. Thrown network errors still retry above.
        break;
      } catch {
        // Network hiccup: one quick retry, then the next redirect mode.
      }
    }
  }
  return null;
}

// Step 2b: list a release's downloadable assets from its HTML fragment
// and return them in the same {name, browser_download_url} shape the
// API payload uses, so one selection function serves both routes.
async function fetchReleaseAssetsFromHtml(tag) {
  const fragmentUrl =
    `https://github.com/${REPO}/releases/expanded_assets/${encodeURIComponent(tag)}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetchWithTimeout(fragmentUrl, {
        headers: {
          Accept: 'text/html,application/xhtml+xml',
          'User-Agent': 'PenguinIQAI-Website-Download',
        },
      });
      if (!res.ok) return null;
      const html = await res.text();
      const byUrl = new Map();
      for (const match of html.matchAll(/href="([^"]+)"/gi)) {
        const href = match[1].replace(/&amp;/g, '&').trim();
        let absolute = href;
        if (absolute.startsWith('//')) absolute = `https:${absolute}`;
        else if (absolute.startsWith('/')) absolute = `https://github.com${absolute}`;
        if (!isAllowedAssetUrl(absolute)) continue;
        let parsed;
        try {
          parsed = new URL(absolute);
        } catch {
          continue;
        }
        // Only assets of the release we asked about, never stray links
        // to other releases that happen to appear in the page.
        if (!parsed.pathname.includes(`/releases/download/${tag}/`)) continue;
        if (!/\.apk$/i.test(parsed.pathname)) continue;
        const rawName = parsed.pathname.split('/').pop() || '';
        let name = rawName;
        try {
          name = decodeURIComponent(rawName);
        } catch {
          // Keep the raw segment; selection below just won't match it
          // against a configured preferred name.
        }
        const cleanUrl = `${parsed.origin}${parsed.pathname}`;
        byUrl.set(cleanUrl, { name, browser_download_url: cleanUrl });
      }
      return [...byUrl.values()];
    } catch {
      // Network hiccup: one quick retry, then give up to the fallback.
    }
  }
  return null;
}

const isUsableAsset = (a) =>
  a &&
  typeof a === 'object' &&
  typeof a.name === 'string' &&
  isAllowedAssetUrl(a.browser_download_url);

// Pick the ONE asset to serve from a release's asset list, or null when
// there is no safe, unambiguous choice (caller then tries the next
// discovery route / last-resort fallback instead of guessing).
function pickAsset(assets, expectedName) {
  if (!Array.isArray(assets)) return null;

  // Preferred exact asset name first (only when one is configured).
  if (expectedName) {
    const preferred = assets.find(
      (a) => isUsableAsset(a) && a.name === expectedName,
    );
    if (preferred) return preferred;
  }

  // Otherwise: the release's only candidate APK (debug/test/unsigned
  // builds are never served). Ambiguity returns null instead of
  // guessing which file the visitor wanted.
  const candidates = assets.filter(
    (a) =>
      isUsableAsset(a) &&
      /\.apk$/i.test(a.name) &&
      !/debug|test|unsigned/i.test(a.name),
  );
  return candidates.length === 1 ? candidates[0] : null;
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const expectedName = (env?.EXPECTED_APK_ASSET_NAME || '').trim();

  // Only GET/HEAD are meaningful here; anything else is rejected.
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405 });
  }

  // Route 1: GitHub API latest release.
  const release = await fetchLatestRelease();
  if (
    release &&
    typeof release === 'object' &&
    release.draft === false &&
    release.prerelease === false &&
    Array.isArray(release.assets)
  ) {
    const asset = pickAsset(release.assets, expectedName);
    if (asset) return direct(asset.browser_download_url);
  }

  // Route 2: github.com HTML discovery. This is the path that keeps the
  // button on the newest release when api.github.com is rate-limited.
  const tag = await fetchLatestTagFromHtml();
  if (tag) {
    const assets = await fetchReleaseAssetsFromHtml(tag);
    const asset = pickAsset(assets, expectedName);
    if (asset) return direct(asset.browser_download_url);
  }

  // Last resort: the last known good APK (still a direct download,
  // never the Releases page).
  return direct(KNOWN_APK_URL);
}

// Cloudflare Pages Functions also use onRequest when no method-specific
// handler matches; route everything through the same safe handler.
export const onRequest = onRequestGet;
