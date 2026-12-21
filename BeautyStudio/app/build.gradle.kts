import java.io.File
import java.io.FileInputStream
import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

// Optional Play Store signing config loaded from keystore.properties (never commit real passwords).
val keystorePropsFile = rootProject.file("keystore.properties")
val keystoreProps = Properties().apply {
    if (keystorePropsFile.isFile) {
        FileInputStream(keystorePropsFile).use { load(it) }
    }
}

fun resolveKeystoreFile(rawPath: String?): File? {
    if (rawPath.isNullOrBlank()) return null
    val candidate = File(rawPath.trim())
    return if (candidate.isAbsolute) candidate else rootProject.file(rawPath.trim())
}

// Detect true binary keystore format from magic header bytes to avoid
// "toDerInputStream rejects tag type 74" PKCS12/JKS mismatch errors.
fun detectKeystoreType(file: File): String {
    if (!file.isFile || file.length() < 4) {
        throw GradleException(
            "Invalid keystore file: ${file.absolutePath}. " +
                "Run create-upload-key.bat (Windows) or create-upload-key.sh (Mac/Linux) to generate a valid upload keystore."
        )
    }
    val header = ByteArray(4)
    FileInputStream(file).use { stream ->
        val read = stream.read(header)
        if (read < 4) {
            throw GradleException("Keystore file is truncated: ${file.absolutePath}")
        }
    }
    val b0 = header[0].toInt() and 0xFF
    val b1 = header[1].toInt() and 0xFF
    val b2 = header[2].toInt() and 0xFF
    val b3 = header[3].toInt() and 0xFF

    // Java JKS magic header: 0xFE 0xED 0xFE 0xED
    if (b0 == 0xFE && b1 == 0xED && b2 == 0xFE && b3 == 0xED) return "JKS"
    // PKCS12 ASN.1 DER SEQUENCE header: 0x30
    if (b0 == 0x30) return "PKCS12"

    throw GradleException(
        "The selected keystore file (${file.name}) is NOT a valid JKS or PKCS12 keystore " +
            "(first byte = $b0, which causes 'toDerInputStream rejects tag type $b0'). " +
            "Please delete/replace it by running create-upload-key.bat (Windows) or create-upload-key.sh (Mac/Linux)."
    )
}

val releaseStoreFile = resolveKeystoreFile(keystoreProps.getProperty("storeFile"))
val releaseStorePassword = keystoreProps.getProperty("storePassword")
val releaseKeyAlias = keystoreProps.getProperty("keyAlias")
val releaseKeyPassword = keystoreProps.getProperty("keyPassword") ?: releaseStorePassword
val hasReleaseSigning = releaseStoreFile != null &&
    releaseStoreFile.isFile &&
    !releaseStorePassword.isNullOrBlank() &&
    !releaseKeyAlias.isNullOrBlank()

android {
    namespace = "com.beautystudio.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.beautystudio.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    signingConfigs {
        if (hasReleaseSigning && releaseStoreFile != null) {
            create("release") {
                storeFile = releaseStoreFile
                storePassword = releaseStorePassword
                keyAlias = releaseKeyAlias
                keyPassword = releaseKeyPassword
                storeType = keystoreProps.getProperty("storeType")?.takeIf { it.isNotBlank() }
                    ?: detectKeystoreType(releaseStoreFile)
            }
        }
    }

    buildFeatures {
        compose = true
    }

    androidResources {
        noCompress += listOf("task", "tflite")
    }

    packaging {
        resources {
            excludes += listOf(
                "/META-INF/{AL2.0,LGPL2.1}",
                "/META-INF/DEPENDENCIES",
                "/META-INF/LICENSE*",
                "/META-INF/NOTICE*"
            )
        }
    }

    bundle {
        language {
            enableSplit = true
        }
        density {
            enableSplit = true
        }
        abi {
            enableSplit = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            if (hasReleaseSigning) {
                signingConfig = signingConfigs.getByName("release")
            }
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.annotation:annotation:1.9.1")

    val composeBom = platform("androidx.compose:compose-bom:2024.11.00")
    implementation(composeBom)
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")

    // CameraX
    val cameraxVersion = "1.4.0"
    implementation("androidx.camera:camera-core:$cameraxVersion")
    implementation("androidx.camera:camera-camera2:$cameraxVersion")
    implementation("androidx.camera:camera-lifecycle:$cameraxVersion")
    implementation("androidx.camera:camera-video:$cameraxVersion")
    implementation("androidx.camera:camera-view:$cameraxVersion")

    // Media3 Playback & Frame-by-Frame Video Transformer
    val media3Version = "1.5.0"
    implementation("androidx.media3:media3-exoplayer:$media3Version")
    implementation("androidx.media3:media3-ui:$media3Version")
    implementation("androidx.media3:media3-transformer:$media3Version")
    implementation("androidx.media3:media3-effect:$media3Version")
    implementation("androidx.media3:media3-common:$media3Version")

    // MediaPipe Face Landmarker (478 points) & Multiclass Selfie Segmenter
    implementation("com.google.mediapipe:tasks-vision:0.10.18")
}
