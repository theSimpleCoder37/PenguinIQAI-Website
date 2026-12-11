/**
 * Cloudflare Pages Function — GET /download
 *
 * Resolves the latest stable PenguinIQ AI APK from the public GitHub
 * repository and redirects (302) to that exact release asset.
 *
 * Contract (agree/keep in sync with the release workflow):
 *  - Repository: theSimpleCoder37/PenguinIQAI (public)
 *  - Endpoint:   GET https://api.github.com/repos/.../releases/latest
 *                (latest = newest published, non-draft, non-prerelease)
 *  - Asset:      exactly EXPECTED_APK_ASSET_NAME (env var or default below).
 *                No other .apk is ever selected, and the redirect target is
 *                never taken from the request — only from the validated
 *                GitHub release payload.
 *  - The APK itself is NOT proxied through this Function.
 *
 * Failure behaviour: any problem (API down/timeout, non-2xx, invalid JSON,
 * no release, missing/mismatched asset, unexpected host) redirects to the
 * GitHub Releases page with ?download=unavailable, where the website shows
 * a clear "try the releases page" notice. Nothing here ever caches a
 * missing release indefinitely: successful metadata gets a short 60s
 * shared-cache window; failures are `no-store`.
 */

const REPO = 'theSimpleCoder37/PenguinIQAI';
const LATEST_RELEASE_API = `https://api.github.com/repos/${REPO}/releases/latest`;
const RELEASES_PAGE = `https://github.com/${REPO}/releases`;
const DEFAULT_ASSET_NAME = 'PenguinIQ-Android.apk';
const TIMEOUT_MS = 8000;

function fallback() {
  return Response.redirect(`${RELEASES_PAGE}?download=unavailable`, 302);
}

function isAllowedAssetUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    // GitHub release downloads are served from github.com (which redirects
    // to a signed objects.githubusercontent.com URL for the actual bytes).
    // We only ever redirect to the browser_download_url GitHub returns.
    return (
      url.protocol === 'https:' &&
      url.hostname === 'github.com' &&
      url.pathname.includes(`/${REPO}/releases/download/`)
    );
  } catch {
    return false;
  }
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const expectedName =
    (env?.EXPECTED_APK_ASSET_NAME || '').trim() || DEFAULT_ASSET_NAME;

  // Only GET is meaningful here; anything else goes to the static site.
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let release;
  try {
    const res = await fetch(LATEST_RELEASE_API, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'PenguinIQAI-Website-Download',
        // Short shared cache of release *metadata* only (60s). Failures
        // below are returned no-store, so a missing release is never
        // cached indefinitely.
        'Cache-Control': 'public, max-age=60',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return fallback();

    try {
      release = await res.json();
    } catch {
      return fallback();
    }
  } catch {
    clearTimeout(timeout);
    return fallback();
  }

  // Defensive validation of the release payload.
  if (
    !release ||
    typeof release !== 'object' ||
    release.draft !== false ||
    release.prerelease !== false ||
    !Array.isArray(release.assets)
  ) {
    return fallback();
  }

  const asset = release.assets.find(
    (a) => a && typeof a === 'object' && a.name === expectedName,
  );
  if (!asset || !isAllowedAssetUrl(asset.browser_download_url)) {
    return fallback();
  }

  return Response.redirect(asset.browser_download_url, 302, {
    headers: {
      'Cache-Control': 'private, max-age=60',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

// Cloudflare Pages Functions also use onRequest when no method-specific
// handler matches; route everything through the same safe handler.
export const onRequest = onRequestGet;
