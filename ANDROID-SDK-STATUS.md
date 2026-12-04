# NexaAuth — Android SDK / APK / GitHub status

Updated: 2026-12-05 ~02:00 Dhaka (by subagent)

## Android SDK — INSTALLED ✅
- JDK: Temurin 17.0.21.1 at `/home/hatch/Android/jdk17` (`JAVA_HOME`)
- cmdline-tools: 12.0 at `/home/hatch/Android/sdk/cmdline-tools/latest`
- Installed packages (downloaded manually with curl — sdkmanager could not fetch
  manifests through the egress proxy; the egress CA was imported into the JDK
  cacerts truststore): `platform-tools` (r37.0.3), `platforms;android-34`
  (platform-34-ext12_r01), `build-tools;34.0.0`
- Licenses written to `/home/hatch/Android/sdk/licenses/` (android-sdk-license)
- aapt2 verified working; `android.jar` present
- Gradle 8.7 at `/home/hatch/Android/gradle-8.7` (downloaded via services.gradle.org
  redirect to GitHub releases; zip integrity verified)
- Gradle proxy config in `~/.gradle/gradle.properties` (uses the egress proxy)
- `android/local.properties` has `sdk.dir=/home/hatch/Android/sdk`
- npm install done; `npx cap sync android` done (assets in
  `android/app/src/main/assets/public`); TOTP tests 14/14 pass

## APK — NOT BUILT ❌ BLOCKED (needs user approval)
- `gradle wrapper --gradle-version 8.7` in `android/` did NOT complete:
  the action's approval was not answered in time (timed out). `gradlew` does
  not exist. Per instruction, do NOT retry the wrapper step unless the user
  asks to try again — tell the user it still needs their approval.
- No `assembleDebug` was attempted after that block.
- To resume (after user approval): `cd android && ./gradlew assembleDebug`
  with `JAVA_HOME=/home/hatch/Android/jdk17` and
  `ANDROID_HOME=/home/hatch/Android/sdk` set. Expected APK:
  `android/app/build/outputs/apk/debug/app-debug.apk`

## GitHub — repo NOT created ❌ (403, same as WiFi Guard)
- Identity confirmed: NayonCodeX (9 public repos). No `NayonCodeX/nexaauth` exists.
- ONE `create_repository` attempt (public, name `nexaauth`) → 
  `403 Resource not accessible by integration` (approval was granted; the
  GitHub API itself refused). NOT retried.
- User must create the empty public repo himself at https://github.com/new
  (name `nexaauth`, Public, no README/license). After that, push the source
  from `~/workspace/twofa-authenticator/` and attach the APK to a v1.0.0
  release when the build succeeds.
