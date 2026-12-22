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
//    RELEASE_READY is true since v1.0 was published on GitHub Releases.
//    The current release shown on the website is v1.1.0 (see section 2b).
//    Download buttons point to /download, which always resolves the
//    latest stable release's APK file dynamically, so the download
//    itself never needs a website change when a new app version ships.
export const RELEASE_READY = true;

// 2b) Current app release displayed on the website. The download button
//    resolves the newest release live (see functions/download.js), but
//    the version number, date and changelog copy on the page are plain
//    text in index.html, so they must be updated by hand for each new
//    app release. Keep these three values, the hardcoded fallback text
//    in index.html (hero badge, stats, "What's new" section, setup,
//    FAQ and final download section), and KNOWN_APK_URL in
//    functions/download.js in step when a new release ships. main.js
//    syncs every [data-current-version], [data-current-release-date]
//    and [data-current-release-link] element from these constants.
export const CURRENT_APP_VERSION = 'v1.1.0';
export const CURRENT_APP_RELEASE_DATE = '22 December 2026';
export const CURRENT_APP_RELEASE_DATE_ISO = '2026-12-22';
export const CURRENT_APP_RELEASE_URL =
  'https://github.com/theSimpleCoder37/PenguinIQAI/releases/tag/v1.1.0';

// 3) Optional preferred filename of the signed APK asset on GitHub
//    Releases. Leave empty (the normal case): the /download Function
//    then always serves the LATEST stable release's single non-debug
//    .apk, discovered live from GitHub, so publishing a new app release
//    needs no website change at all. Set a name only if a release ever
//    ships several signed APKs and one specific file must win; even
//    then, a name that no longer matches simply falls back to the
//    release's single APK. The same optional override exists on
//    Cloudflare as EXPECTED_APK_ASSET_NAME (see functions/download.js);
//    if it is set there to an old filename, delete it — the Function
//    no longer pins visitors to it.
export const EXPECTED_APK_ASSET_NAME = '';

export const LINKS = {
  releases: 'https://github.com/theSimpleCoder37/PenguinIQAI/releases',
  sourceRepo: 'https://github.com/theSimpleCoder37/PenguinIQAI',
  githubProfile: 'https://github.com/theSimpleCoder37',
  instagram: 'https://www.instagram.com/walkwithrehan',
  linkedin: 'https://www.linkedin.com/in/rehan-sayyed1102',
  whatsapp: 'https://chat.whatsapp.com/D6hEVt2S6wOF2p5bdUp7Q3',
  googleAiStudio: 'https://aistudio.google.com/apikey',
};
