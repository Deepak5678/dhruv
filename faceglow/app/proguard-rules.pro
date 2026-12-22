# Keep MediaPipe, Protobuf, Media3, CameraX, and faceglow model classes for R8 release builds
-keep class com.google.mediapipe.** { *; }
-keep class com.google.protobuf.** { *; }
-keep class androidx.media3.** { *; }
-keep class androidx.camera.** { *; }
-keep class com.faceglow.app.model.** { *; }
-keep class com.faceglow.app.ai.** { *; }

-keepattributes Signature,InnerClasses,EnclosingMethod,*Annotation*

-dontwarn com.google.mediapipe.**
-dontwarn com.google.protobuf.**
-dontwarn javax.annotation.**
-dontwarn org.checkerframework.**
-dontwarn com.google.errorprone.annotations.**
-dontwarn com.google.auto.value.**
