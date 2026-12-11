/**
 * PenguinIQ AI website — central configuration.
 *
 * EDIT THESE VALUES AS THE RELEASE PIPELINE LANDS:
 */

// 1) YouTube tutorial ("How to get a free Gemini API key").
//    Supplied by the owner. The same URL is hardcoded in index.html (setup
//    step 2) so the button works there even before JS runs; main.js keeps
//    it in sync from this constant. Keep the two in step if it ever changes.
export const TUTORIAL_URL = 'https://youtube.com/shorts/evXCdiNwEiQ';

// 2) Android APK download.
//    RELEASE_READY is true since v1.0 (`PenguinIQAI-v1.0.apk`) was
//    published on GitHub Releases. Download buttons point to /download,
//    which always resolves the latest stable release's APK file.
export const RELEASE_READY = true;

// 3) Preferred filename of the signed APK asset on GitHub Releases. The
//    /download Function always resolves the LATEST stable release: it uses
//    this exact asset name when present, otherwise the release's single
//    non-debug .apk, and redirects straight to that file so the browser
//    downloads the APK immediately (never via the Releases page).
//    Can also be overridden on Cloudflare with the EXPECTED_APK_ASSET_NAME
//    environment variable (see functions/download.js).
export const EXPECTED_APK_ASSET_NAME = 'PenguinIQAI-v1.0.apk';

export const LINKS = {
  releases: 'https://github.com/theSimpleCoder37/PenguinIQAI/releases',
  sourceRepo: 'https://github.com/theSimpleCoder37/PenguinIQAI',
  githubProfile: 'https://github.com/theSimpleCoder37',
  instagram: 'https://www.instagram.com/walkwithrehan',
  linkedin: 'https://www.linkedin.com/in/rehan-sayyed1102',
  whatsapp: 'https://chat.whatsapp.com/D6hEVt2S6wOF2p5bdUp7Q3',
  googleAiStudio: 'https://aistudio.google.com/apikey',
};
