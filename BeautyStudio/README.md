# AI BeautyStudio — Android Studio Project

Standalone, ready-to-open Android Studio project named **AI BeautyStudio** (`com.beautystudio.app`) whose launcher name and first display page are both titled **AI BeautyStudio**.

## Open in Android Studio & Build APK / Play Store Bundle

1. Open **Android Studio (Ladybug 2024.2+)** and select **File > Open... > `BeautyStudio`** (this folder directly).
2. Let Gradle sync (JDK 17, Android SDK API 35). MediaPipe models (`face_landmarker.task` and `selfie_multiclass_256x256.tflite`) are already bundled inside `app/src/main/assets/` with `noCompress` enabled.
3. Build a test APK: **Build > Build Bundle(s) / APK(s) > Build APK(s)** → `app/build/outputs/apk/debug/app-debug.apk`.
4. Build a signed Google Play bundle: **Build > Generate Signed Bundle / APK... > Android App Bundle** → `app/release/app-release.aab`.

## Cloud Build via GitHub Actions

Push this repository to GitHub and run **Actions > Build AI BeautyStudio APK & AAB** (`.github/workflows/build-beautystudio-apk.yml`) to download the compiled `AI BeautyStudio` APK and AAB artifacts directly without installing Android Studio locally.

## Project Highlights

- **First Display Page (`BeautyStudioHomeScreen.kt`)**: Opens with the prominent **AI BeautyStudio** header over close-up Indian studio models with distinct hairstyles (**Aanya** — High Bun, **Meera** — Side-Parted Waves, **Ananya** — French Bob & Bangs, **Kavya** — Defined Curls) and separate buttons for **Import Photo**, **Import Video**, **Video Studio**, and **Camera**.
- **Full 15-Category Editor (`BeautyStudioEditorScreen.kt`)**: Compact non-overflowing **AI BeautyStudio** top bar with Export dialog (**Download Photo / Download Video** in Original, HD, Full HD, or 4K + Share), prominent preview stage (always >1/3 of screen height), and clipped horizontal bottom toolbar so scrolling never shifts the screen.
- **Reliable Video Import & Playback (`MainActivity.kt`)**: Uses Android's `OpenDocument` / `GetContent` contract with MIME & extension fallback and plays imported videos via Media3 `ExoPlayer` + `PlayerView`, plus real gallery export to `Pictures/AI BeautyStudio` and `Movies/AI BeautyStudio`.
- **Core Engines**: MediaPipe 478-point FaceLandmarker & 6-class skin/hair/body segmentation, OpenGL ES 3.0 shaders, CameraX live capture, and Media3 HD/Full HD/4K video export.
