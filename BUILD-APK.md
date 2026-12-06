# Building the NexaAuth APK

There are two ways to get an APK. **No keystore is needed for the debug APK** — it installs directly on any phone.

## Option A — GitHub Actions cloud build (easiest)

1. Make sure the code you want is on the `main` branch.
2. Create a GitHub Release with a tag like `v1.0.0` (Releases → Draft a new release → Choose a tag → `v1.0.0` → Publish).
3. The workflow `.github/workflows/build-apk.yml` runs automatically on the `v*` tag: it checks out the code, sets up JDK 17 + Android SDK, runs `gradle assembleDebug`, and attaches `app-debug.apk` to that Release.
4. Download `app-debug.apk` from the Release page, open it on your phone, tap **Install**.

You can also run the workflow manually: Actions → "Build NexaAuth APK" → Run workflow. (A manual run uploads the APK as a workflow artifact instead of attaching it to a Release — download it from the run's Artifacts section.)

## Option B — Android Studio on your computer

1. Install **Android Studio** (any recent version) and open it.
2. **File → Open** and choose the `android/` folder of this repo.
3. Let Gradle sync finish (it downloads the Android Gradle Plugin and Capacitor libraries — needs internet the first time).
4. **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
   - Or from a terminal, with JDK 17:
     ```bash
     cd android
     gradle assembleDebug
     ```
     (This repo has no Gradle wrapper checked in, so use the `gradle` command from your Android Studio / Gradle install.)
5. The APK is at `android/app/build/outputs/apk/debug/app-debug.apk`.
6. Copy it to your phone and tap it to install — or install over USB:
   ```bash
   adb install android/app/build/outputs/apk/debug/app-debug.apk
   ```

## Release APK (signed, for publishing)

A signed release APK needs **your own keystore**. Create it in Android Studio via **Build → Generate Signed App Bundle / APK** and keep the keystore file and its passwords **on your computer only — never commit them to this repo** (`.gitignore` already blocks `*.apk` and keystores must never be added).

## App details

- **App ID:** `com.nayoncodex.nexaauth`
- **Minimum Android:** API 26 (Android 8.0)
- **Target / compile SDK:** 34
- **Version:** 1.0.0 (`versionCode 1`)
- **Permissions:** Camera (QR scanning) only — no Internet permission. The QR-scanner library is bundled in the app, so everything works fully offline.
- **Launcher icon:** adaptive icon (`mipmap-anydpi-v26/ic_launcher.xml`, diamond mark)
