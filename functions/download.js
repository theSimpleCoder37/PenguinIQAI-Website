/**
 * Cloudflare Pages Function — GET /download
 *
 * One job: get the visitor straight to the newest stable PenguinIQ AI APK
 * file so the browser download starts immediately. The visitor must never
 * land on the GitHub Releases page in the success path.
 *
 * How it resolves the file:
 *  1. Ask the GitHub API for the latest stable release (2 quick attempts,
 *     4s timeout each). From that payload only:
 *       - the preferred asset EXPECTED_APK_ASSET_NAME (env var or default),
 *         when present; otherwise
 *       - the release's single non-debug .apk asset.
 *     The chosen URL is validated (HTTPS, github.com, this repo's
 *     /releases/download/ path) and returned as a 302. GitHub then serves
 *     the file itself, so the APK is never proxied through this Function.
 *  2. If the API cannot give a usable answer (rate limit, timeout, error,
 *     no release, ambiguous assets, unexpected host), redirect to
 *     KNOWN_APK_URL: the direct file URL of the current known release.
 *     This keeps the button working in every situation and still starts
 *     a direct download. It never sends anyone to the Releases page.
 *
 * All redirects are `Cache-Control: no-store`, so every click resolves
 * the newest release fresh instead of a cached old file URL.
 */

const REPO = 'theSimpleCoder37/PenguinIQAI';
const LATEST_RELEASE_API = `https://api.github.com/repos/${REPO}/releases/latest`;
const DEFAULT_ASSET_NAME = 'PenguinIQAI-v1.0.apk';
// Direct file URL of the current release. Used only when the GitHub API
// lookup above cannot answer; bump this when a newer release is the one
// every visitor should get during an API outage.
const KNOWN_APK_URL =
  'https://github.com/theSimpleCoder37/PenguinIQAI/releases/download/v1.0/PenguinIQAI-v1.0.apk';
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

// Fetch the latest-release payload. Returns null on any failure; the
// caller then uses the known-APK fallback, so null is a normal outcome.
async function fetchLatestRelease() {
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(LATEST_RELEASE_API, {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'PenguinIQAI-Website-Download',
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) return null;
      try {
        return await res.json();
      } catch {
        return null;
      }
    } catch {
      clearTimeout(timeout);
      // Network hiccup: one quick retry, then the caller falls back.
    }
  }
  return null;
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const expectedName =
    (env?.EXPECTED_APK_ASSET_NAME || '').trim() || DEFAULT_ASSET_NAME;

  // Only GET/HEAD are meaningful here; anything else is rejected.
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405 });
  }

  const release = await fetchLatestRelease();

  // Defensive validation of the release payload.
  if (
    !release ||
    typeof release !== 'object' ||
    release.draft !== false ||
    release.prerelease !== false ||
    !Array.isArray(release.assets)
  ) {
    return direct(KNOWN_APK_URL);
  }

  const isUsable = (a) =>
    a &&
    typeof a === 'object' &&
    typeof a.name === 'string' &&
    isAllowedAssetUrl(a.browser_download_url);

  // Preferred exact asset name first (contract with the release workflow).
  let asset = release.assets.find(
    (a) => isUsable(a) && a.name === expectedName,
  );

  // Otherwise: the latest release's only candidate APK (debug/test/
  // unsigned builds are never served). Ambiguity uses the known fallback
  // instead of guessing which file the visitor wanted.
  if (!asset) {
    const candidates = release.assets.filter(
      (a) =>
        isUsable(a) &&
        /\.apk$/i.test(a.name) &&
        !/debug|test|unsigned/i.test(a.name),
    );
    asset = candidates.length === 1 ? candidates[0] : null;
  }

  return direct(asset ? asset.browser_download_url : KNOWN_APK_URL);
}

// Cloudflare Pages Functions also use onRequest when no method-specific
// handler matches; route everything through the same safe handler.
export const onRequest = onRequestGet;
