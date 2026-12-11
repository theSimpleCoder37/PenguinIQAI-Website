import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet } from './download.js';

const RELEASES = 'https://github.com/theSimpleCoder37/PenguinIQAI/releases';
const APK_URL =
  'https://github.com/theSimpleCoder37/PenguinIQAI/releases/download/v1.0.0/PenguinIQ-Android.apk';

function ctx() {
  return {
    request: new Request('https://penguiniq.pages.dev/download'),
    env: {},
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
        { name: 'PenguinIQ-Android.apk', browser_download_url: APK_URL },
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
          name: 'PenguinIQ-Android.apk',
          browser_download_url: 'https://evil.example.com/PenguinIQ-Android.apk',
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
      assets: [{ name: 'PenguinIQ-Android.apk', browser_download_url: APK_URL }],
    }),
  );
  try {
    const res = await onRequestGet(ctx());
    assert.equal(res.headers.get('location'), `${RELEASES}?download=unavailable`);
  } finally {
    restore();
  }
});
