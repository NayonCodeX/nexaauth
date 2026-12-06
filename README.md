<div align="center">

# ◆ NexaAuth

### Free, offline 2FA authenticator — 6-digit codes, zero servers, zero tracking

[![Version](https://img.shields.io/badge/version-1.0.0-00e676?style=flat-square)](https://github.com/NayonCodeX/nexaauth/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-00e5ff?style=flat-square)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Android%20%7C%20Web%20PWA-00e676?style=flat-square)](#install)
[![TOTP](https://img.shields.io/badge/TOTP-RFC%206238-00e5ff?style=flat-square)](#features)
[![Offline](https://img.shields.io/badge/offline-100%25-00e676?style=flat-square)](#features)

**Your secrets never leave your device. NexaAuth has no server, no account, and no tracking.**

[⬇️ Download source (.zip)](https://github.com/NayonCodeX/nexaauth/archive/refs/heads/main.zip) &nbsp;·&nbsp; [📱 Get the APK — Release v1.0.0](https://github.com/NayonCodeX/nexaauth/releases/tag/v1.0.0) &nbsp;·&nbsp; [📖 How to build the APK](BUILD-APK.md)

> **Live demo:** not hosted yet — the Vercel project `nexaauth` exists but has no deployment (its URL returns 404 for now). Until a hosted copy is live, download the ZIP and open `www/index.html` — or install it as a PWA from the release.

</div>

---

## ✨ Features

- **Correct TOTP** — RFC 6238, HMAC-SHA-1, 30-second period, 6 digits, with a live countdown ring. Verified against all RFC 6238 test vectors (`tests/totp-test.js` — 14/14 pass).
- **Add accounts three ways** — scan the service's QR code with your camera, enter the secret key manually, or paste an `otpauth://` URI. A secret generator is built in.
- **Fully offline** — the QR-scanner library is bundled in the app; there is no CDN, no network call, and the Android app requests **no Internet permission** (Camera only).
- **Tap to copy** — tap any code (or the whole card) to copy it. Codes refresh automatically.
- **Edit and delete** accounts any time.
- **PIN lock** — set a 4–8 digit PIN; the app locks on open. PIN is stored as a SHA-256 hash, on device only.
- **Encrypted backup** — export your accounts as an AES-256-GCM encrypted file (PBKDF2, 100,000 iterations) protected by a password you choose, and import it back later.
- **Installable PWA** — valid manifest + service worker: "Add to Home Screen" on your phone and it works offline.
- **Clean start** — the app starts empty. A demo account is available only as a clearly labelled "TEST ONLY" entry.

## 📸 Screenshot

![NexaAuth on a phone — TEST ONLY demo account with a live 6-digit code](www/screenshot.png)

*Real screenshot of the app (390 px phone view). The demo account is labelled TEST ONLY — never use it for a real account.*

## 📲 Install

### Android app (APK — easiest)

1. Open the [**v1.0.0 Release**](https://github.com/NayonCodeX/nexaauth/releases/tag/v1.0.0) and download **app-debug.apk** (built automatically by GitHub Actions on the `v1.0.0` tag).
2. Open the APK on your phone and tap **Install** (allow "Install unknown apps" for your browser if asked).
3. Open NexaAuth, tap **+ Add account**, and scan the QR code from your service (GitHub, Google, Binance…) or enter the secret manually.

> No APK in the Release yet? The Release is created automatically when the `v1.0.0` tag is pushed — see [BUILD-APK.md](BUILD-APK.md). You can also build it yourself in Android Studio (same file).

### Web app (PWA — no install needed)

1. Download the [source ZIP](https://github.com/NayonCodeX/nexaauth/archive/refs/heads/main.zip) and unzip it.
2. Open `www/index.html` in any browser — no build step, no server.
3. On your phone, use **"Add to Home Screen"** to install it as an app. It works fully offline after that.

### Build from source (Android)

```bash
npm install
npx cap sync android
```

Then open `android/` in Android Studio and run it, or build with Gradle (Android SDK required — see [BUILD-APK.md](BUILD-APK.md)).

- **App ID:** `com.nayoncodex.nexaauth`
- **Minimum Android:** API 26 (Android 8.0)
- **Permissions:** Camera only (QR scanning). No Internet permission.

## 🚀 How to use

1. On the service (for example GitHub → Settings → Password and authentication → Two-factor authentication), choose **Authenticator app**.
2. In NexaAuth, tap **+ Add account** and scan the QR code — or tap **Enter manually** and type the secret key.
3. Enter the 6-digit code from NexaAuth back on the service to confirm.
4. From then on, open NexaAuth and tap a code to copy it when you sign in.

## 🔒 Security notes

- Secrets stay on the device only — NexaAuth never sends them anywhere.
- Never share a code or a secret key with anyone, not even support staff.
- Keep an encrypted backup (Settings → Export backup) and store your services' recovery codes somewhere safe. If you lose this device without a backup, you will need those recovery codes.
- A wrong PIN never deletes anything. There is no "wipe on wrong PIN" behaviour.

## 🧪 Tests

```bash
npm test   # runs tests/totp-test.js
```

The test loads the app's own `totp()` from `www/app.js` (via WebCrypto) and checks it against all RFC 6238 Appendix B SHA-1 vectors, at both 8 and 6 digits, plus the labelled test secret `JBSWY3DPEHPK3PXP` (code `282760` at time 0).

## 🗂️ Project structure

```
nexaauth/
├── www/                  # shared web app (also the Android WebView content)
│   ├── index.html
│   ├── app.js            # TOTP engine, storage, PIN lock, encrypted backup
│   ├── style.css
│   ├── manifest.json     # PWA manifest (installable)
│   ├── sw.js             # service worker (offline app shell)
│   ├── html5-qrcode.min.js  # QR scanner, vendored — no CDN needed
│   ├── icon.svg / icon-192.png / icon-512.png
│   └── screenshot.png
├── android/              # Capacitor Android project
│   └── app/src/main/…    # AndroidManifest, MainActivity, Gradle files
├── .github/workflows/
│   └── build-apk.yml     # cloud APK build on every v* tag → Release
├── tests/
│   └── totp-test.js      # RFC 6238 vector tests for the app's own totp()
├── BUILD-APK.md          # how to get / build the APK
├── capacitor.config.json
└── package.json
```

## 👤 Credit

<div align="center">

**Made by Nayon Ahamed · NayonCodeX**

[![GitHub](https://img.shields.io/badge/GitHub-NayonCodeX-181717?style=flat-square&logo=github)](https://github.com/NayonCodeX)
[![Facebook](https://img.shields.io/badge/Facebook-Nayon_Ahamed-1877F2?style=flat-square&logo=facebook)](https://www.facebook.com/NayonAhamedOfficial)

</div>

## 📄 License

MIT — see `LICENSE`.
