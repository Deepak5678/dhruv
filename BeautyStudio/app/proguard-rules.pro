# Keep MediaPipe, Protobuf, Media3, CameraX, and app state classes for R8 release bundles
-keep class com.google.mediapipe.** { *; }
-keep class com.google.protobuf.** { *; }
-keep class androidx.media3.** { *; }
-keep class androidx.camera.** { *; }
-keep class com.beautystudio.app.model.** { *; }
-keep class com.beautystudio.app.ai.** { *; }

-keepattributes Signature,InnerClasses,EnclosingMethod,*Annotation*

-dontwarn com.google.mediapipe.**
-dontwarn com.google.protobuf.**
-dontwarn javax.annotation.**
-dontwarn org.checkerframework.**
-dontwarn com.google.errorprone.annotations.**
-dontwarn com.google.auto.value.**
