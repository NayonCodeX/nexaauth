# NexaAuth — Android SDK / APK / GitHub status

Updated: 2026-12-07 ~02:00 Dhaka

## GitHub — repo EXISTS ✅
- Repo: https://github.com/NayonCodeX/nexaauth (public)
- Last synced commit: `18ddeefcf7e1e1e8f578164245f8f11358df0cba` (pushed 2026-12-07; see `twofa-authenticator.muse-github-snapshot-sync.json` for the full history)
- **No tags, no releases yet.** First release is prepared as `v1.0.0` (see below).

## APK — NOT BUILT YET ❌ (no APK exists anywhere)
- No APK has ever been built for NexaAuth — not on this VM, not anywhere.
- This VM cannot build it: Gradle downloads fail through the proxy and the
  Gradle daemon loopback is blocked. Do NOT retry a local build here.
- **Solution: GitHub Actions cloud build.** Workflow `.github/workflows/build-apk.yml`
  (written locally 2026-12-07, NOT on GitHub yet — the GitHub API refuses
  workflow-file writes from this integration with 403, so it must be added
  via the browser) builds a DEBUG APK on GitHub's runners when a `v*` tag is
  pushed, uploads it as a workflow artifact, and attaches `app-debug.apk` to the
  Release for that tag. Debug builds install directly — no keystore needed.
- **To get the first APK (browser, in this order):** (1) add
  `.github/workflows/build-apk.yml` to the repo (content is in the local file);
  (2) create Release `v1.0.0` (Releases → Draft a new release → tag `v1.0.0` →
  Publish). The workflow then runs automatically and attaches the APK.
  Exact steps: see `BUILD-APK.md`.
- NEVER create or touch a release keystore for this. Debug builds only.

## Android project checks (2026-12-07)
- `AndroidManifest.xml`: PASS — CAMERA permission only (INTERNET was removed
  2026-12-07 now that the QR library is vendored locally — the app is fully
  offline), camera feature `required=false`, launcher activity with
  MAIN/LAUNCHER, FileProvider, `allowBackup=false` (correct for an
  authenticator — no cloud backup of secrets).
- `build.gradle`: PASS — minSdk 26 (Android 8.0, wide compatibility, NOT raised),
  targetSdk 34, compileSdk 34, versionCode 1, versionName 1.0.0, Java 17.
- **FIXED 2026-12-07: launcher icon was missing.** `res/` had no `mipmap-*`
  folders at all, but the manifest references `@mipmap/ic_launcher` — the
  build would have failed at resource linking. Added a text-only adaptive icon:
  `res/mipmap-anydpi-v26/ic_launcher.xml` + `res/drawable/ic_launcher_foreground.xml`
  (green diamond, matches `www/icon.svg`) + `res/values/colors.xml`.
- No foreground service is used (none is needed for an authenticator).

## PWA (web app)
- `www/manifest.json` was already present; `www/sw.js` added 2026-12-07
  (caches only the static app shell; secrets in localStorage are never cached).
  `www/index.html` now registers the service worker (HTTPS/localhost only).
- QR scanner library is now vendored locally (`www/html5-qrcode.min.js`) —
  no CDN needed, works fully offline. PNG PWA icons (`icon-192.png`,
  `icon-512.png`) were added locally by a sibling worker; they are BINARY and
  could not be pushed via the snapshot tool — they still need a browser upload.
- **Live web app: NOT deployed yet.** The Vercel project `nexaauth` exists
  (prj_GynFD4B80d7cqnNmGZ1LenHxjNTS) but has ZERO deployments — its URL
  https://nexaauth-nayoncodex.vercel.app/ returns 404. The Vercel git-link
  needs a GitHub Login Connection in the Vercel dashboard (not connected),
  and the Vercel inline deploy cannot carry the 375 KB QR library
  (CLI 128 KB argument cap). Fix: enable GitHub Pages for this repo
  (Settings → Pages → main, /www) or connect GitHub in Vercel and deploy
  the `nexaauth` project (root `www`).

## Android SDK on this VM (for reference only)
- JDK: Temurin 17.0.21.1 at `/home/hatch/Android/jdk17`
- cmdline-tools 12.0, platform-tools r37.0.3, platforms android-34, build-tools 34.0.0
- Gradle 8.7 at `/home/hatch/Android/gradle-8.7`
- `android/local.properties` has `sdk.dir=/home/hatch/Android/sdk`
- npm install done; `npx cap sync android` done; TOTP tests 14/14 pass
- `gradlew` does NOT exist in `android/` (wrapper step was never completed).
  The Actions workflow uses `gradle/actions/setup-gradle` + `gradle assembleDebug`
  instead — no wrapper needed.
