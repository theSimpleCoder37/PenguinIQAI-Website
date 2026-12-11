import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet } from './download.js';

const RELEASES = 'https://github.com/theSimpleCoder37/PenguinIQAI/releases';
const APK_URL =
  'https://github.com/theSimpleCoder37/PenguinIQAI/releases/download/v1.0/PenguinIQAI-v1.0.apk';

function ctx(env = {}) {
  return {
    request: new Request('https://penguiniq.pages.dev/download'),
    env,
    waitUntil() {},
  };
}

function mockFetch(impl) {
  const original = globalThis.fetch;
  globalThis.fetch = impl;
  return () => {
    globalThis.fetch = original;
  };
}

test('redirects 302 to the exact configured APK asset', async () => {
  const restore = mockFetch(async () =>
    Response.json({
      draft: false,
      prerelease: false,
      assets: [
        { name: 'something-else.apk', browser_download_url: 'https://github.com/x/y.apk' },
        { name: 'PenguinIQAI-v1.0.apk', browser_download_url: APK_URL },
      ],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), APK_URL);
  } finally {
    restore();
  }
});

test('falls back to Releases when the expected asset is missing', async () => {
  const restore = mockFetch(async () =>
    Response.json({
      draft: false,
      prerelease: false,
      assets: [{ name: 'debug.apk', browser_download_url: APK_URL }],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), `${RELEASES}?download=unavailable`);
  } finally {
    restore();
  }
});

test('falls back on GitHub API error (404 = no release yet)', async () => {
  const restore = mockFetch(async () => new Response('Not Found', { status: 404 }));
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), `${RELEASES}?download=unavailable`);
  } finally {
    restore();
  }
});

test('falls back on network failure / timeout abort', async () => {
  const restore = mockFetch(async () => {
    throw new TypeError('fetch failed');
  });
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), `${RELEASES}?download=unavailable`);
  } finally {
    restore();
  }
});

test('never redirects to an unexpected host or arbitrary URL', async () => {
  const restore = mockFetch(async () =>
    Response.json({
      draft: false,
      prerelease: false,
      assets: [
        {
          name: 'PenguinIQAI-v1.0.apk',
          browser_download_url: 'https://evil.example.com/PenguinIQAI-v1.0.apk',
        },
      ],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), `${RELEASES}?download=unavailable`);
  } finally {
    restore();
  }
});

test('rejects draft / prerelease payloads defensively', async () => {
  const restore = mockFetch(async () =>
    Response.json({
      draft: true,
      prerelease: false,
      assets: [{ name: 'PenguinIQAI-v1.0.apk', browser_download_url: APK_URL }],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), `${RELEASES}?download=unavailable`);
  } finally {
    restore();
  }
});

test('uses the single non-debug APK when the preferred name is absent', async () => {
  const apk2 =
    'https://github.com/theSimpleCoder37/PenguinIQAI/releases/download/v1.2.0/PenguinIQ-AI-v1.2.0.apk';
  const restore = mockFetch(async () =>
    Response.json({
      draft: false,
      prerelease: false,
      assets: [
        { name: 'checksums.txt', browser_download_url: 'https://github.com/x/checksums.txt' },
        { name: 'PenguinIQ-AI-v1.2.0.apk', browser_download_url: apk2 },
      ],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), apk2);
  } finally {
    restore();
  }
});

test('does not guess between multiple candidate APKs', async () => {
  const restore = mockFetch(async () =>
    Response.json({
      draft: false,
      prerelease: false,
      assets: [
        { name: 'PenguinIQ-AI-v1.2.0.apk', browser_download_url: APK_URL },
        { name: 'PenguinIQ-AI-legacy.apk', browser_download_url: APK_URL },
      ],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), `${RELEASES}?download=unavailable`);
  } finally {
    restore();
  }
});

test('env EXPECTED_APK_ASSET_NAME overrides the preferred default', async () => {
  const custom =
    'https://github.com/theSimpleCoder37/PenguinIQAI/releases/download/v9.9.9/custom-name.apk';
  const restore = mockFetch(async () =>
    Response.json({
      draft: false,
      prerelease: false,
      assets: [
        { name: 'PenguinIQAI-v1.0.apk', browser_download_url: APK_URL },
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
