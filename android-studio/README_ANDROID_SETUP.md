# Lumina Studio — Android Studio Source Code & APK Build Guide

Complete Android Studio project using **Kotlin**, **Jetpack Compose**, **CameraX**, **Media3**, **MediaPipe Tasks Vision**, and **OpenGL ES 3.0**.

## How to Build the APK in Android Studio

1. Download or open the `/android-studio` directory directly in **Android Studio Ladybug (2024.2+)** (`File > Open... > android-studio`).
2. Allow Gradle sync to download Jetpack Compose, CameraX `1.4.0`, Media3 `1.5.0`, and MediaPipe `0.10.18`.
3. Note that `app/src/main/assets/` already includes `face_landmarker.task` and `selfie_multiclass_256x256.tflite`, and `app/src/main/res/drawable/` includes the studio model portraits.
4. Build the installable APK:
   - **Debug APK**: Click **Build > Build Bundle(s) / APK(s) > Build APK(s)** (output at `app/build/outputs/apk/debug/app-debug.apk`).
   - **Signed Release APK**: Click **Build > Generate Signed Bundle / APK... > APK** and select or create your keystore.
   - **Command Line**: Run `./gradlew assembleDebug` or `./gradlew assembleRelease` inside `/android-studio`.

## Module Architecture

- `app/build.gradle.kts` — Dependencies (Compose, CameraX, Media3 Transformer, MediaPipe)
- `app/src/main/AndroidManifest.xml` — Camera, Audio, Media permissions & OpenGL ES 3.0 requirement
- `app/src/main/java/com/luminastudio/beauty/MainActivity.kt` — Activity entry point, Photo/Video picker, Undo/Redo & Gallery export
- `app/src/main/java/com/luminastudio/beauty/camera/BeautyCameraPreview.kt` — CameraX live preview, photo capture & video recording
- `app/src/main/java/com/luminastudio/beauty/ai/FaceLandmarkAndSegmenter.kt` — 478-point FaceLandmarker & 6-class skin/hair/body segmentation
- `app/src/main/java/com/luminastudio/beauty/gl/BeautyGlRenderer.kt` — OpenGL ES 3.0 beauty & makeup shaders
- `app/src/main/java/com/luminastudio/beauty/video/Media3VideoBeautyExporter.kt` — Media3 HD / Full HD / 4K video export
- `app/src/main/java/com/luminastudio/beauty/ui/BeautyStudioScreen.kt` — Jetpack Compose UI with all 15 beauty tool panels
