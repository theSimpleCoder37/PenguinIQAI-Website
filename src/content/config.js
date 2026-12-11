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
//    RELEASE_READY stays false until the first signed stable APK is published
//    by the release workflow. While false, Download buttons point to the
//    #download section, which honestly shows a release-pending state.
//    Set to true once the signed APK exists on GitHub Releases.
export const RELEASE_READY = false;

// 3) Exact filename of the signed APK asset uploaded to every stable
//    GitHub Release. The /download Function redirects ONLY to an asset with
//    exactly this name — never an arbitrary .apk.
//    Can also be overridden on Cloudflare with the EXPECTED_APK_ASSET_NAME
//    environment variable (see functions/download.js).
export const EXPECTED_APK_ASSET_NAME = 'PenguinIQ-Android.apk';

export const LINKS = {
  releases: 'https://github.com/theSimpleCoder37/PenguinIQAI/releases',
  sourceRepo: 'https://github.com/theSimpleCoder37/PenguinIQAI',
  githubProfile: 'https://github.com/theSimpleCoder37',
  instagram: 'https://www.instagram.com/walkwithrehan',
  linkedin: 'https://www.linkedin.com/in/rehan-sayyed1102',
  whatsapp: 'https://chat.whatsapp.com/D6hEVt2S6wOF2p5bdUp7Q3',
  googleAiStudio: 'https://aistudio.google.com/apikey',
};
