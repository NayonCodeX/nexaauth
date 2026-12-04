# NexaAuth — 2FA Authenticator

**NexaAuth** is a free, offline 2FA authenticator. It generates 6-digit codes that change every 30 seconds (TOTP, RFC 6238, SHA-1) for your own accounts — GitHub, Google, Binance and any service that supports authenticator apps.

> Your secrets never leave your device. NexaAuth has no server, no account, and no tracking.

![NexaAuth](www/icon.svg)

## Features

- **Add accounts two ways** — scan the service's QR code with your camera, or enter the secret key manually (with account name + issuer).
- **Correct TOTP** — RFC 6238, HMAC-SHA-1, 30-second period, 6 digits, with a live countdown ring. Verified against all RFC 6238 test vectors (see `tests/totp-test.js`).
- **Tap to copy** — tap any code to copy it. Codes refresh automatically.
- **Edit and delete** accounts any time.
- **PIN lock** — set a 4–8 digit PIN; the app locks on open.
- **Encrypted backup** — export your accounts as an AES-GCM encrypted file (PBKDF2, 100,000 iterations) protected by a password you choose, and import it back later.
- **Offline only** — works with no internet. Secrets are stored on the device only.
- **Clean start** — the app starts empty. A demo account is available only as a clearly labelled "TEST ONLY" entry.

## How to use

1. On the service (for example GitHub → Settings → Password and authentication → Two-factor authentication), choose **Authenticator app**.
2. In NexaAuth, tap **+ Add account** and scan the QR code — or tap **Enter manually** and type the secret key.
3. Enter the 6-digit code from NexaAuth back on the service to confirm.
4. From then on, open NexaAuth and tap a code to copy it when you sign in.

## Web version

Open `www/index.html` in a browser, or use the hosted web app. No build step is needed — the app is plain HTML, CSS and JavaScript using WebCrypto.

## Android version

NexaAuth is a [Capacitor](https://capacitorjs.com/) app — the same `www/` code runs inside the Android app.

```bash
npm install
npx cap sync android
```

Then open `android/` in Android Studio and run it, or build with Gradle (Android SDK required — see below).

- **App ID:** `com.nayoncodex.nexaauth`
- **Minimum Android:** API 26 (Android 8.0)
- **Permissions:** Internet (for the QR-scanner library CDN only) and Camera (for QR scanning).

### Building the APK

The Android SDK is **not** included in this repo. To build an APK you need Android Studio (or the Android command-line tools + platform 34) and JDK 17. Then:

```bash
cd android && ./gradlew assembleDebug   # debug APK
```

For a release APK, create your own keystore and signing config. **Never commit a keystore file or its password to this repo.**

## Security notes

- Secrets stay on the device only — NexaAuth never sends them anywhere.
- Never share a code or a secret key with anyone, not even support staff.
- Keep an encrypted backup (Settings → Export backup) and store your services' recovery codes somewhere safe. If you lose this device without a backup, you will need those recovery codes.
- A wrong PIN never deletes anything. There is no "wipe on wrong PIN" behaviour.

## Tests

```bash
npm test   # runs tests/totp-test.js
```

The test loads the app's own `totp()` from `www/app.js` (via WebCrypto) and checks it against all RFC 6238 Appendix B SHA-1 vectors, at both 8 and 6 digits, plus the labelled test secret `JBSWY3DPEHPK3PXP` (code `282760` at time 0).

## Project structure

```
nexaauth/
├── www/                  # shared web app (also the Android WebView content)
│   ├── index.html
│   ├── app.js            # TOTP engine, storage, PIN lock, encrypted backup
│   ├── style.css
│   ├── manifest.json
│   └── icon.svg
├── android/              # Capacitor Android project
│   └── app/src/main/…    # AndroidManifest, MainActivity, Gradle files
├── tests/
│   └── totp-test.js      # RFC 6238 vector tests for the app's own totp()
├── capacitor.config.json
└── package.json
```

## Credit

**Made by Nayon Ahamed (NayonCodeX)**

- GitHub: https://github.com/NayonCodeX
- Facebook: Nayon Ahamed

## License

MIT — see `LICENSE`.
