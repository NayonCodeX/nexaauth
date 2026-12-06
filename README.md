# NexaAuth — 2FA Authenticator

<p align="center">
  <img src="www/icon.svg" alt="NexaAuth logo" width="120">
</p>

<p align="center"><strong>Your codes. Your device. Nothing else.</strong></p>

<p align="center">
  Free, offline 2FA authenticator — 6-digit TOTP codes every 30 seconds for your own accounts: GitHub, Google, Binance and any service that supports authenticator apps.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-brightgreen" alt="Version 1.0.0">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="License MIT">
  <img src="https://img.shields.io/badge/platform-Android%208.0%2B%20%7C%20Web-informational" alt="Platform Android 8.0+ and Web">
  <img src="https://img.shields.io/badge/PWA-installable-success" alt="PWA installable">
  <img src="https://img.shields.io/badge/offline-100%25-brightgreen" alt="Works offline">
</p>

<p align="center">
  <a href="https://nexaauth-nayoncodex.vercel.app/"><strong>🌐 Try the live web app</strong></a>
  &nbsp;•&nbsp;
  <a href="https://github.com/NayonCodeX/nexaauth/releases"><strong>⬇️ Download the Android APK (v1.0.0 release)</strong></a>
  &nbsp;•&nbsp;
  <a href="https://github.com/NayonCodeX/nexaauth/archive/refs/heads/main.zip"><strong>⬇️ Download source (ZIP)</strong></a>
</p>

> **Your secrets never leave your device.** NexaAuth has no server, no account, and no tracking.

---

## 📥 Download & install

| Way | How |
|---|---|
| **Android app (APK)** | Open the [**v1.0.0 release**](https://github.com/NayonCodeX/nexaauth/releases), download `app-debug.apk`, open it on your phone and tap **Install**. This is a **debug build — it installs directly, no keystore needed**. |
| **Web app (phone)** | Open the [live web app](https://nexaauth-nayoncodex.vercel.app/) on your phone → browser menu → **Add to Home Screen / Install app**. It then works offline like an app. |
| **Web app (computer)** | Open the [live web app](https://nexaauth-nayoncodex.vercel.app/) — no install needed. Or download the [source ZIP](https://github.com/NayonCodeX/nexaauth/archive/refs/heads/main.zip), unzip, and open `www/index.html`. |
| **Build the APK yourself** | See [BUILD-APK.md](BUILD-APK.md) — Android Studio steps, or push a `v*` tag and let GitHub Actions build it in the cloud. |

---

## ✨ Features

- **Add accounts two ways** — scan the service's QR code with your camera, or enter the secret key manually (with account name + issuer).
- **Correct TOTP** — RFC 6238, HMAC-SHA-1, 30-second period, 6 digits, with a live countdown ring. Verified against all RFC 6238 test vectors (see `tests/totp-test.js` — 14/14 pass).
- **Tap to copy** — tap any code to copy it. Codes refresh automatically.
- **Edit and delete** accounts any time.
- **PIN lock** — set a 4–8 digit PIN; the app locks on open.
- **Encrypted backup** — export your accounts as an AES-GCM encrypted file (PBKDF2, 100,000 iterations) protected by a password you choose, and import it back later.
- **Offline only** — works with no internet. Secrets are stored on the device only.
- **Installable PWA** — the web app has a manifest + service worker, so it installs on your phone's home screen and opens offline.
- **Clean start** — the app starts empty. A demo account is available only as a clearly labelled "TEST ONLY" entry.

## 🚀 How to use

1. On the service (for example GitHub → Settings → Password and authentication → Two-factor authentication), choose **Authenticator app**.
2. In NexaAuth, tap **+ Add account** and scan the QR code — or tap **Enter manually** and type the secret key.
3. Enter the 6-digit code from NexaAuth back on the service to confirm.
4. From then on, open NexaAuth and tap a code to copy it when you sign in.

## 🔐 Security notes

- Secrets stay on the device only — NexaAuth never sends them anywhere.
- Never share a code or a secret key with anyone, not even support staff.
- Keep an encrypted backup (Settings → Export backup) and store your services' recovery codes somewhere safe. If you lose this device without a backup, you will need those recovery codes.
- A wrong PIN never deletes anything. There is no "wipe on wrong PIN" behaviour.
- The web app's service worker caches only the static app shell (HTML/CSS/JS). Your secrets live in localStorage and are never cached, never uploaded.

## 🛠️ For developers

### Web version

```bash
# No build step — plain HTML, CSS and JavaScript using WebCrypto.
# Just open www/index.html, or serve the www/ folder.
```

### Android version

NexaAuth is a [Capacitor](https://capacitorjs.com/) app — the same `www/` code runs inside the Android app.

```bash
npm install
npx cap sync android
```

- **App ID:** `com.nayoncodex.nexaauth`
- **Minimum Android:** API 26 (Android 8.0) — wide compatibility, works on most phones
- **Target / compile SDK:** 34
- **Permissions:** Internet (for the QR-scanner library CDN only) and Camera (for QR scanning)

To build the APK, see **[BUILD-APK.md](BUILD-APK.md)** (Android Studio steps + the GitHub Actions cloud build). A release APK needs your own keystore — **never commit a keystore file or its password to this repo.**

### Tests

```bash
npm test   # runs tests/totp-test.js
```

The test loads the app's own `totp()` from `www/app.js` (via WebCrypto) and checks it against all RFC 6238 Appendix B SHA-1 vectors, at both 8 and 6 digits, plus the labelled test secret `JBSWY3DPEHPK3PXP` (code `282760` at time 0).

### Project structure

```
nexaauth/
├── www/                  # shared web app (also the Android WebView content)
│   ├── index.html
│   ├── app.js            # TOTP engine, storage, PIN lock, encrypted backup
│   ├── style.css
│   ├── manifest.json     # PWA manifest
│   ├── sw.js             # PWA service worker (offline shell cache)
│   └── icon.svg
├── android/              # Capacitor Android project
│   └── app/src/main/…    # AndroidManifest, MainActivity, Gradle files
├── .github/workflows/    # build-apk.yml — cloud APK build on v* tags
├── tests/
│   └── totp-test.js      # RFC 6238 vector tests for the app's own totp()
├── BUILD-APK.md          # exact APK build steps (Android Studio + Actions)
├── capacitor.config.json
└── package.json
```

---

## 👤 Credit

**Made by Nayon Ahamed · NayonCodeX**

- GitHub: https://github.com/NayonCodeX
- Facebook: [Nayon Ahamed](https://facebook.com/NayonAhamedOfficial)

## 📄 License

MIT — see `LICENSE`.
