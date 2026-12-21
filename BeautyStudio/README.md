# AI BeautyStudio — Android Studio Project

Standalone, Google Play–ready Android Studio project named **AI BeautyStudio** (`com.beautystudio.app`) whose launcher name and first display page are both titled **AI BeautyStudio**.

## Fix for `toDerInputStream rejects tag type 74` & `Access is denied`

This error comes from an invalid/corrupted `.jks` keystore file or a PKCS12/JKS format mismatch—**never** from the app source code itself. There are no broken keystores bundled in this project.

To generate a brand-new, Play Store–valid **PKCS12** keystore in a clean unlocked folder and configure automatic Gradle signing:

- **Windows:** Double-click **`create-upload-key.bat`** inside this folder. It creates `C:\AI_BeautyStudio_Keys\ai-beautystudio-upload.jks` (using Android Studio's JDK 17 `keytool`) and writes `keystore.properties` automatically.
- **macOS / Linux:** Run `chmod +x create-upload-key.sh && ./create-upload-key.sh`.

`app/build.gradle.kts` automatically detects the real keystore header bytes (`JKS` vs `PKCS12`) so mismatched store types cannot cause `toDerInputStream rejects tag type 74`.

## Open in Android Studio & Build Signed Play Store Bundle (`.aab`) / APK

1. Fully **extract** the `.zip` into a normal folder (e.g., `C:\Projects\BeautyStudio` — avoid OneDrive, `Desktop`, or `Program Files`).
2. Open **Android Studio (Ladybug 2024.2+)** → **File → Open... → `BeautyStudio`**.
3. Wait for Gradle sync (JDK 17, Android SDK API 35). MediaPipe models (`face_landmarker.task`, `selfie_multiclass_256x256.tflite`) are already bundled with `noCompress`.
4. **Build Signed App Bundle (`.aab`) for Google Play:**
   - **Recommended (after running `create-upload-key.bat`):** Open the **Gradle** panel on the right → **app → Tasks → build → `bundleRelease`**.
   - Output file: `app/build/outputs/bundle/release/app-release.aab` (upload this directly to Google Play Console!).
   - **For a signed release APK:** run **app → Tasks → build → `assembleRelease`** → `app/build/outputs/apk/release/app-release.apk`.
   - **For a debug test APK:** **Build → Build Bundle(s) / APK(s) → Build APK(s)** → `app/build/outputs/apk/debug/app-debug.apk`.
   - **Or use the wizard:** **Build → Generate Signed App Bundle or APK...**, select `C:\AI_BeautyStudio_Keys\ai-beautystudio-upload.jks`, alias `ai_beautystudio`, and set Destination Folder to `C:\AI_BeautyStudio_Keys\`.

## Cloud Build via GitHub Actions

Push this repository to GitHub and run **Actions → Build AI BeautyStudio APK & AAB** (`.github/workflows/build-beautystudio-apk.yml`).

## Included Highlights

- **First Display Page (`BeautyStudioHomeScreen.kt`)**: **AI BeautyStudio** header, 4 close-up Indian studio models with distinct hairstyles (**Aanya** — High Bun, **Meera** — Side-Parted Waves & Smile, **Ananya** — French Bob & Bangs, **Kavya** — Defined Curls), and direct **Import Photo**, **Import Video**, **Video Studio**, and **Live Camera** buttons.
- **Full 15-Category Editor (`BeautyStudioEditorScreen.kt`)**: Compact non-overflowing top bar, visible **Export / Save Photo / Save Video** actions, prominent preview stage, and clipped horizontal bottom toolbar.
- **Reliable Video Import & Export (`MainActivity.kt`, `Media3VideoBeautyExporter.kt`)**: Uses Android `OpenDocument` / `GetContent` (no conflicting permission launches), plays videos with Media3 `ExoPlayer` + `PlayerView`, saves to `Pictures/AI BeautyStudio` & `Movies/AI BeautyStudio`, and uses Media3 `1.5.0`-compatible `Presentation.createForHeight(...)` with `H.264` default encoding.
- **Adaptive Launcher Icons**: Custom dark obsidian & champagne sparkle icons (`ic_launcher` / `ic_launcher_round`).
- **Play Store Packaging**: `bundle` splits enabled (language/density/ABI), hardened ProGuard/R8 rules (`proguard-rules.pro`), and `META-INF` conflict exclusions.
