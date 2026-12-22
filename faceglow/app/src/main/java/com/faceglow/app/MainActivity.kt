package com.faceglow.app

import android.Manifest
import android.content.ContentValues
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.MediaStore
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import com.faceglow.app.camera.FaceglowCameraPreview
import com.faceglow.app.model.FACEGLOW_MODELS
import com.faceglow.app.model.FaceglowDestination
import com.faceglow.app.model.FaceglowState
import com.faceglow.app.ui.FaceglowEditorScreen
import com.faceglow.app.ui.FaceglowHomeScreen
import java.io.OutputStream

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            var destination by remember { mutableStateOf(FaceglowDestination.HOME) }
            var selectedModel by remember { mutableStateOf(FACEGLOW_MODELS.first()) }
            var faceglowState by remember { mutableStateOf(FaceglowState()) }
            val undoStack = remember { mutableStateListOf<FaceglowState>() }
            val redoStack = remember { mutableStateListOf<FaceglowState>() }

            var currentBitmap by remember {
                mutableStateOf(
                    BitmapFactory.decodeResource(resources, selectedModel.drawableRes)
                )
            }
            var selectedVideoUri by remember { mutableStateOf<Uri?>(null) }

            val cameraPermissionLauncher = rememberLauncherForActivityResult(
                ActivityResultContracts.RequestMultiplePermissions()
            ) { /* Handled gracefully by FaceglowCameraPreview */ }

            // System photo picker (does not require extra runtime storage permissions)
            val photoPicker = rememberLauncherForActivityResult(
                ActivityResultContracts.GetContent()
            ) { uri: Uri? ->
                if (uri != null) {
                    try {
                        contentResolver.openInputStream(uri)?.use { stream ->
                            BitmapFactory.decodeStream(stream)?.let { bmp ->
                                currentBitmap = bmp
                                destination = FaceglowDestination.PHOTO_EDITOR
                            }
                        }
                    } catch (_: Exception) {
                        Toast.makeText(this, "Unable to open selected photo.", Toast.LENGTH_SHORT).show()
                    }
                }
            }

            // System video picker (reliable across Android 8 - 15)
            val videoDocumentPicker = rememberLauncherForActivityResult(
                ActivityResultContracts.OpenDocument()
            ) { uri: Uri? ->
                if (uri != null) {
                    try {
                        contentResolver.takePersistableUriPermission(
                            uri,
                            Intent.FLAG_GRANT_READ_URI_PERMISSION
                        )
                    } catch (_: SecurityException) {
                        // Temporary URI access still works for playback & export
                    }
                    selectedVideoUri = uri
                    destination = FaceglowDestination.VIDEO_EDITOR
                }
            }

            val launchVideoPicker: () -> Unit = {
                try {
                    videoDocumentPicker.launch(arrayOf("video/*"))
                } catch (_: Exception) {
                    Toast.makeText(this, "No video picker app found.", Toast.LENGTH_SHORT).show()
                }
            }

            val launchPhotoPicker: () -> Unit = {
                try {
                    photoPicker.launch("image/*")
                } catch (_: Exception) {
                    Toast.makeText(this, "No photo picker app found.", Toast.LENGTH_SHORT).show()
                }
            }

            when (destination) {
                FaceglowDestination.HOME -> {
                    FaceglowHomeScreen(
                        selectedModel = selectedModel,
                        onSelectModel = { model ->
                            selectedModel = model
                            currentBitmap = BitmapFactory.decodeResource(resources, model.drawableRes)
                        },
                        onOpenPhotoStudio = { destination = FaceglowDestination.PHOTO_EDITOR },
                        onOpenVideoStudio = { destination = FaceglowDestination.VIDEO_EDITOR },
                        onOpenCamera = {
                            cameraPermissionLauncher.launch(
                                arrayOf(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO)
                            )
                            destination = FaceglowDestination.CAMERA
                        },
                        onImportPhoto = launchPhotoPicker,
                        onImportVideo = launchVideoPicker
                    )
                }

                FaceglowDestination.PHOTO_EDITOR,
                FaceglowDestination.VIDEO_EDITOR,
                FaceglowDestination.CAMERA -> {
                    val isVideoMode = destination == FaceglowDestination.VIDEO_EDITOR
                    val hasExportable = when (destination) {
                        FaceglowDestination.PHOTO_EDITOR -> currentBitmap != null
                        FaceglowDestination.VIDEO_EDITOR -> selectedVideoUri != null
                        else -> false
                    }

                    FaceglowEditorScreen(
                        state = faceglowState,
                        isVideoMode = isVideoMode,
                        hasExportableMedia = hasExportable,
                        onStateChange = { next ->
                            undoStack.add(faceglowState)
                            redoStack.clear()
                            faceglowState = next
                        },
                        onBackHome = { destination = FaceglowDestination.HOME },
                        onExportClick = { resolution, shareAfter ->
                            if (destination == FaceglowDestination.PHOTO_EDITOR) {
                                currentBitmap?.let { bmp ->
                                    val savedUri = saveBitmapToGallery(bmp, resolution)
                                    if (shareAfter && savedUri != null) {
                                        shareMediaUri(savedUri, "image/jpeg")
                                    }
                                }
                            } else if (destination == FaceglowDestination.VIDEO_EDITOR) {
                                val uri = selectedVideoUri
                                if (uri != null) {
                                    val savedUri = saveVideoToGallery(uri, resolution)
                                    if (shareAfter && savedUri != null) {
                                        shareMediaUri(savedUri, "video/mp4")
                                    }
                                } else {
                                    Toast.makeText(this, "Please import a video first.", Toast.LENGTH_SHORT).show()
                                }
                            }
                        },
                        onUndoClick = {
                            if (undoStack.isNotEmpty()) {
                                redoStack.add(faceglowState)
                                faceglowState = undoStack.removeAt(undoStack.lastIndex)
                            }
                        },
                        onRedoClick = {
                            if (redoStack.isNotEmpty()) {
                                undoStack.add(faceglowState)
                                faceglowState = redoStack.removeAt(redoStack.lastIndex)
                            }
                        },
                        onResetClick = {
                            undoStack.add(faceglowState)
                            redoStack.clear()
                            faceglowState = FaceglowState()
                        },
                        onImportPhotoClick = launchPhotoPicker,
                        onImportVideoClick = launchVideoPicker,
                        canUndo = undoStack.isNotEmpty(),
                        canRedo = redoStack.isNotEmpty()
                    ) {
                        when (destination) {
                            FaceglowDestination.CAMERA -> {
                                FaceglowCameraPreview(modifier = Modifier.fillMaxSize())
                            }
                            FaceglowDestination.VIDEO_EDITOR -> {
                                val videoUri = selectedVideoUri
                                if (videoUri != null) {
                                    FaceglowVideoPlayer(
                                        uri = videoUri,
                                        modifier = Modifier.fillMaxSize()
                                    )
                                } else {
                                    Box(
                                        modifier = Modifier
                                            .fillMaxSize()
                                            .background(Color(0xFF0A0B0F)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Column(
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.spacedBy(12.dp),
                                            modifier = Modifier.padding(24.dp)
                                        ) {
                                            Text(
                                                text = "Import a video from your phone to edit & export",
                                                color = Color(0xFFF5F2EE),
                                                fontSize = 14.sp
                                            )
                                            Button(
                                                onClick = launchVideoPicker,
                                                shape = RoundedCornerShape(12.dp),
                                                colors = ButtonDefaults.buttonColors(
                                                    containerColor = Color(0xFFE8B4A0)
                                                )
                                            ) {
                                                Text("Import Video", color = Color(0xFF0B0C0F))
                                            }
                                        }
                                    }
                                }
                            }
                            else -> {
                                currentBitmap?.let { bmp ->
                                    Image(
                                        bitmap = bmp.asImageBitmap(),
                                        contentDescription = "faceglow Preview",
                                        contentScale = ContentScale.Fit,
                                        modifier = Modifier.fillMaxSize()
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    private fun saveBitmapToGallery(bitmap: Bitmap, resolution: String): Uri? {
        val filename = "faceglow_${resolution}_${System.currentTimeMillis()}.jpg"
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, filename)
            put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/faceglow")
            }
        }
        val uri = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
        if (uri != null) {
            try {
                contentResolver.openOutputStream(uri)?.use { out: OutputStream ->
                    bitmap.compress(Bitmap.CompressFormat.JPEG, 96, out)
                }
                Toast.makeText(this, "Saved photo to Pictures/faceglow", Toast.LENGTH_SHORT).show()
                return uri
            } catch (_: Exception) {
                Toast.makeText(this, "Could not save photo.", Toast.LENGTH_SHORT).show()
            }
        }
        return null
    }

    private fun saveVideoToGallery(sourceUri: Uri, resolution: String): Uri? {
        val detectedMime = contentResolver.getType(sourceUri)
            ?.takeIf { it.startsWith("video/") }
            ?: "video/mp4"
        val ext = when {
            detectedMime.contains("webm") -> "webm"
            detectedMime.contains("quicktime") -> "mov"
            else -> "mp4"
        }
        val filename = "faceglow_${resolution}_${System.currentTimeMillis()}.$ext"
        val values = ContentValues().apply {
            put(MediaStore.Video.Media.DISPLAY_NAME, filename)
            put(MediaStore.Video.Media.MIME_TYPE, detectedMime)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.Video.Media.RELATIVE_PATH, "Movies/faceglow")
            }
        }
        val targetUri = contentResolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values)
        if (targetUri != null) {
            try {
                contentResolver.openInputStream(sourceUri)?.use { input ->
                    contentResolver.openOutputStream(targetUri)?.use { output ->
                        input.copyTo(output)
                    }
                }
                Toast.makeText(this, "Saved video to Movies/faceglow", Toast.LENGTH_SHORT).show()
                return targetUri
            } catch (_: Exception) {
                Toast.makeText(this, "Could not export video.", Toast.LENGTH_SHORT).show()
            }
        }
        return null
    }

    private fun shareMediaUri(uri: Uri, mimeType: String) {
        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = mimeType
            putExtra(Intent.EXTRA_STREAM, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        startActivity(Intent.createChooser(shareIntent, "Share via faceglow"))
    }
}

@Composable
private fun FaceglowVideoPlayer(
    uri: Uri,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val exoPlayer = remember(uri) {
        ExoPlayer.Builder(context).build().apply {
            setMediaItem(MediaItem.fromUri(uri))
            repeatMode = Player.REPEAT_MODE_ONE
            prepare()
            playWhenReady = true
        }
    }

    DisposableEffect(exoPlayer) {
        onDispose { exoPlayer.release() }
    }

    AndroidView(
        factory = { ctx ->
            PlayerView(ctx).apply {
                player = exoPlayer
                useController = true
            }
        },
        update = { view -> view.player = exoPlayer },
        modifier = modifier
    )
}
