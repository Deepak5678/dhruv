# BeautyStudio — Android Studio Project

Standalone, ready-to-open Android Studio project named **BeautyStudio** (`com.beautystudio.app`) whose launcher name and first display page are both titled **BeautyStudio**.

## Open in Android Studio & Build APK / Play Store Bundle

1. Open **Android Studio (Ladybug 2024.2+)** and select **File > Open... > `BeautyStudio`** (this folder directly).
2. Let Gradle sync (JDK 17, Android SDK API 35). MediaPipe models (`face_landmarker.task` and `selfie_multiclass_256x256.tflite`) are already bundled inside `app/src/main/assets/` with `noCompress` enabled.
3. Build a test APK: **Build > Build Bundle(s) / APK(s) > Build APK(s)** → `app/build/outputs/apk/debug/app-debug.apk`.
4. Build a signed Google Play bundle: **Build > Generate Signed Bundle / APK... > Android App Bundle** → `app/release/app-release.aab`.

## Cloud Build via GitHub Actions

Push this repository to GitHub and run **Actions > Build BeautyStudio APK & AAB** (`.github/workflows/build-beautystudio-apk.yml`) to download the compiled `BeautyStudio` APK and AAB artifacts directly without installing Android Studio locally.

## Project Highlights

- **First Display Page (`BeautyStudioHomeScreen.kt`)**: Opens with the prominent **BeautyStudio** header over the elite fair-skinned Indian model showcase (**Aanya**, **Meera**, **Ananya**, **Kavya**) and quick buttons for Photo Studio, Import, Video, and Camera.
- **Full 15-Category Editor (`BeautyStudioEditorScreen.kt`)**: **BeautyStudio** header with Back, Import, Undo, Redo, Reset, and Save; scrollable bottom icon toolbar; ON/OFF toggles, 0–100 sliders, color swatches, style/finish chips, and hairstyle options.
- **Core Engines**: MediaPipe 478-point FaceLandmarker & 6-class skin/hair/body segmentation, OpenGL ES 3.0 shaders, CameraX live capture, and Media3 HD/Full HD/4K video export.
