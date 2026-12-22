import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet } from './download.js';

// Last known good release: the hardcoded fallback used only when neither
// the GitHub API nor github.com HTML discovery can be reached.
const KNOWN_APK =
  'https://github.com/theSimpleCoder37/PenguinIQAI/releases/download/v1.1.0/PenguinIQAI-v1.1.0.apk';
const V110_APK =
  'https://github.com/theSimpleCoder37/PenguinIQAI/releases/download/v1.1.0/PenguinIQAI-v1.1.0.apk';
const V120_APK =
  'https://github.com/theSimpleCoder37/PenguinIQAI/releases/download/v1.2.0/PenguinIQ-AI-v1.2.0.apk';

function ctx(env = {}) {
  return {
    request: new Request('https://penguiniq.pages.dev/download'),
    env,
    waitUntil() {},
  };
}

function mockFetch(handler) {
  const original = globalThis.fetch;
  globalThis.fetch = handler;
  return () => {
    globalThis.fetch = original;
  };
}

// github.com HTML discovery answers: `releases/latest` redirects to the
// tag page, and `expanded_assets/<tag>` lists the downloadable files.
function htmlDiscovery(tag, assetNames) {
  const links = assetNames
    .map(
      (name) =>
        `<a href="/theSimpleCoder37/PenguinIQAI/releases/download/${tag}/${name}">Download</a>`,
    )
    .join('\n');
  return (url) => {
    const u = String(url);
    if (u.includes('/releases/latest')) {
      return new Response(null, {
        status: 302,
        headers: {
          Location: `https://github.com/theSimpleCoder37/PenguinIQAI/releases/tag/${tag}`,
        },
      });
    }
    if (u.includes('/releases/expanded_assets/')) {
      return new Response(`<html><body>${links}</body></html>`, {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      });
    }
    return new Response('Not Found', { status: 404 });
  };
}

// No usable GitHub answer anywhere: the function must end on the known APK.
function githubUnavailable(url) {
  return new Response('Not Found', { status: 404 });
}

function apiPayload(payload) {
  return (url, fallback = githubUnavailable) => {
    if (String(url).includes('api.github.com')) return Response.json(payload);
    return fallback(url);
  };
}

test('redirects 302 to the newest release APK asset', async () => {
  const restore = mockFetch(
    apiPayload({
      draft: false,
      prerelease: false,
      assets: [
        { name: 'PenguinIQAI-v1.1.0.apk', browser_download_url: V110_APK },
      ],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), V110_APK);
  } finally {
    restore();
  }
});

test('REGRESSION: API rate-limited still serves the newest APK via github.com HTML', async () => {
  // This was the live bug: api.github.com answered 403 (unauthenticated
  // rate limit exhausted on the shared Cloudflare egress IP), the old
  // code fell straight back to the hardcoded v1.0 APK, and visitors
  // never got v1.1.0. HTML discovery must rescue the newest release.
  const html = htmlDiscovery('v1.1.0', ['PenguinIQAI-v1.1.0.apk']);
  const restore = mockFetch(async (url) => {
    if (String(url).includes('api.github.com')) {
      return new Response('API rate limit exceeded', { status: 403 });
    }
    return html(url);
  });
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), V110_APK);
  } finally {
    restore();
  }
});

test('REGRESSION: a stale preferred filename never pins an old release', async () => {
  // EXPECTED_APK_ASSET_NAME still set to the v1.0 filename (e.g. an old
  // Cloudflare env var) while the latest release is v1.1.0: the function
  // must serve the newest release's single APK, not the old file.
  const restore = mockFetch(
    apiPayload({
      draft: false,
      prerelease: false,
      assets: [
        { name: 'PenguinIQAI-v1.1.0.apk', browser_download_url: V110_APK },
      ],
    }),
  );
  try {
    const res = await onRequestGet(
      ctx({ EXPECTED_APK_ASSET_NAME: 'PenguinIQAI-v1.0.apk' }),
    );
    assert.equal(res.headers.get('location'), V110_APK);
  } finally {
    restore();
  }
});

test('falls back to the known APK download when no candidate asset exists', async () => {
  const restore = mockFetch(
    apiPayload({
      draft: false,
      prerelease: false,
      assets: [{ name: 'debug.apk', browser_download_url: V110_APK }],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), KNOWN_APK);
  } finally {
    restore();
  }
});

test('falls back on GitHub API error (404 = no release yet) and no HTML discovery', async () => {
  const restore = mockFetch(async (url) => {
    if (String(url).includes('api.github.com')) {
      return new Response('Not Found', { status: 404 });
    }
    return githubUnavailable(url);
  });
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), KNOWN_APK);
  } finally {
    restore();
  }
});

test('falls back on total network failure / timeout abort', async () => {
  const restore = mockFetch(async () => {
    throw new TypeError('fetch failed');
  });
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), KNOWN_APK);
  } finally {
    restore();
  }
});

test('never redirects to an unexpected host or arbitrary URL', async () => {
  const restore = mockFetch(
    apiPayload({
      draft: false,
      prerelease: false,
      assets: [
        {
          name: 'PenguinIQAI-v1.1.0.apk',
          browser_download_url: 'https://evil.example.com/PenguinIQAI-v1.1.0.apk',
        },
      ],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), KNOWN_APK);
  } finally {
    restore();
  }
});

test('rejects draft / prerelease payloads defensively', async () => {
  const restore = mockFetch(
    apiPayload({
      draft: true,
      prerelease: false,
      assets: [{ name: 'PenguinIQAI-v1.1.0.apk', browser_download_url: V110_APK }],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), KNOWN_APK);
  } finally {
    restore();
  }
});

test('uses the single non-debug APK when the preferred name is absent', async () => {
  const restore = mockFetch(
    apiPayload({
      draft: false,
      prerelease: false,
      assets: [
        { name: 'checksums.txt', browser_download_url: 'https://github.com/x/checksums.txt' },
        { name: 'PenguinIQ-AI-v1.2.0.apk', browser_download_url: V120_APK },
      ],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), V120_APK);
  } finally {
    restore();
  }
});

test('does not guess between multiple candidate APKs', async () => {
  const restore = mockFetch(
    apiPayload({
      draft: false,
      prerelease: false,
      assets: [
        { name: 'PenguinIQ-AI-v1.2.0.apk', browser_download_url: V120_APK },
        { name: 'PenguinIQ-AI-legacy.apk', browser_download_url: V110_APK },
      ],
    }),
  );
  try {
    // API says ambiguous, HTML must also not guess -> known fallback.
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), KNOWN_APK);
  } finally {
    restore();
  }
});

test('env EXPECTED_APK_ASSET_NAME overrides the preferred default', async () => {
  const custom =
    'https://github.com/theSimpleCoder37/PenguinIQAI/releases/download/v9.9.9/custom-name.apk';
  const restore = mockFetch(
    apiPayload({
      draft: false,
      prerelease: false,
      assets: [
        { name: 'PenguinIQAI-v1.1.0.apk', browser_download_url: V110_APK },
        { name: 'custom-name.apk', browser_download_url: custom },
      ],
    }),
  );
  try {
    const res = await onRequestGet(ctx({ EXPECTED_APK_ASSET_NAME: 'custom-name.apk' }));
    assert.equal(res.headers.get('location'), custom);
  } finally {
    restore();
  }
});

test('HTML discovery ignores stray APK links from other releases', async () => {
  const restore = mockFetch(async (url) => {
    const u = String(url);
    if (u.includes('api.github.com')) {
      return new Response('API rate limit exceeded', { status: 403 });
    }
    if (u.includes('/releases/latest')) {
      return new Response(null, {
        status: 302,
        headers: {
          Location:
            'https://github.com/theSimpleCoder37/PenguinIQAI/releases/tag/v1.1.0',
        },
      });
    }
    if (u.includes('/releases/expanded_assets/')) {
      return new Response(
        `<a href="/theSimpleCoder37/PenguinIQAI/releases/download/v1.0/PenguinIQAI-v1.0.apk">old</a>
         <a href="/theSimpleCoder37/PenguinIQAI/releases/download/v1.1.0/PenguinIQAI-v1.1.0.apk">new</a>`,
        { status: 200, headers: { 'Content-Type': 'text/html' } },
      );
    }
    return new Response('Not Found', { status: 404 });
  });
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), V110_APK);
  } finally {
    restore();
  }
});
