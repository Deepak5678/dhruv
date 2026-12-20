package com.beautystudio.app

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
import com.beautystudio.app.camera.BeautyCameraPreview
import com.beautystudio.app.model.BeautyState
import com.beautystudio.app.model.INDIAN_STUDIO_MODELS
import com.beautystudio.app.model.StudioDestination
import com.beautystudio.app.ui.BeautyStudioEditorScreen
import com.beautystudio.app.ui.BeautyStudioHomeScreen
import java.io.OutputStream

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            // Starts on the "AI BeautyStudio" first display page
            var destination by remember { mutableStateOf(StudioDestination.HOME) }
            var selectedModel by remember { mutableStateOf(INDIAN_STUDIO_MODELS.first()) }
            var beautyState by remember { mutableStateOf(BeautyState()) }
            val undoStack = remember { mutableStateListOf<BeautyState>() }
            val redoStack = remember { mutableStateListOf<BeautyState>() }

            var currentBitmap by remember {
                mutableStateOf(
                    BitmapFactory.decodeResource(resources, selectedModel.drawableRes)
                )
            }
            var selectedVideoUri by remember { mutableStateOf<Uri?>(null) }

            val permissionLauncher = rememberLauncherForActivityResult(
                ActivityResultContracts.RequestMultiplePermissions()
            ) { /* Gracefully continue; system pickers also grant per-URI access */ }

            // Reliable photo picker (works across Android 8 - 15)
            val photoPicker = rememberLauncherForActivityResult(
                ActivityResultContracts.GetContent()
            ) { uri: Uri? ->
                if (uri != null) {
                    try {
                        contentResolver.openInputStream(uri)?.use { stream ->
                            BitmapFactory.decodeStream(stream)?.let { bmp ->
                                currentBitmap = bmp
                                destination = StudioDestination.PHOTO_EDITOR
                            }
                        }
                    } catch (e: Exception) {
                        Toast.makeText(
                            this,
                            "Unable to open selected photo.",
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                }
            }

            // Dedicated document picker for videos — avoids PickVisualMedia MIME bugs on Android ROMs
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
                        // Some providers return temporary grants only — still playable
                    }
                    selectedVideoUri = uri
                    destination = StudioDestination.VIDEO_EDITOR
                }
            }

            val requestMediaAndLaunchVideo: () -> Unit = {
                val perms = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    arrayOf(Manifest.permission.READ_MEDIA_VIDEO)
                } else {
                    arrayOf(Manifest.permission.READ_EXTERNAL_STORAGE)
                }
                permissionLauncher.launch(perms)
                videoDocumentPicker.launch(arrayOf("video/*"))
            }

            val requestMediaAndLaunchPhoto: () -> Unit = {
                val perms = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    arrayOf(Manifest.permission.READ_MEDIA_IMAGES)
                } else {
                    arrayOf(Manifest.permission.READ_EXTERNAL_STORAGE)
                }
                permissionLauncher.launch(perms)
                photoPicker.launch("image/*")
            }

            when (destination) {
                StudioDestination.HOME -> {
                    BeautyStudioHomeScreen(
                        selectedModel = selectedModel,
                        onSelectModel = { model ->
                            selectedModel = model
                            currentBitmap = BitmapFactory.decodeResource(resources, model.drawableRes)
                        },
                        onOpenPhotoStudio = {
                            destination = StudioDestination.PHOTO_EDITOR
                        },
                        onOpenVideoStudio = {
                            destination = StudioDestination.VIDEO_EDITOR
                        },
                        onOpenCamera = {
                            permissionLauncher.launch(
                                arrayOf(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO)
                            )
                            destination = StudioDestination.CAMERA
                        },
                        onImportPhoto = requestMediaAndLaunchPhoto,
                        onImportVideo = requestMediaAndLaunchVideo
                    )
                }

                StudioDestination.PHOTO_EDITOR,
                StudioDestination.VIDEO_EDITOR,
                StudioDestination.CAMERA -> {
                    val isVideoMode = destination == StudioDestination.VIDEO_EDITOR
                    val hasExportable = when (destination) {
                        StudioDestination.PHOTO_EDITOR -> currentBitmap != null
                        StudioDestination.VIDEO_EDITOR -> selectedVideoUri != null
                        else -> false
                    }

                    BeautyStudioEditorScreen(
                        state = beautyState,
                        isVideoMode = isVideoMode,
                        hasExportableMedia = hasExportable,
                        onStateChange = { next ->
                            undoStack.add(beautyState)
                            redoStack.clear()
                            beautyState = next
                        },
                        onBackHome = {
                            destination = StudioDestination.HOME
                        },
                        onExportClick = { resolution, shareAfter ->
                            if (destination == StudioDestination.PHOTO_EDITOR) {
                                currentBitmap?.let { bmp ->
                                    val savedUri = saveBitmapToGallery(bmp, resolution)
                                    if (shareAfter && savedUri != null) {
                                        shareMediaUri(savedUri, "image/jpeg")
                                    }
                                }
                            } else if (destination == StudioDestination.VIDEO_EDITOR) {
                                val uri = selectedVideoUri
                                if (uri != null) {
                                    val savedUri = saveVideoToGallery(uri, resolution)
                                    if (shareAfter && savedUri != null) {
                                        shareMediaUri(savedUri, "video/mp4")
                                    }
                                } else {
                                    Toast.makeText(
                                        this,
                                        "Please import a video first.",
                                        Toast.LENGTH_SHORT
                                    ).show()
                                }
                            }
                        },
                        onUndoClick = {
                            if (undoStack.isNotEmpty()) {
                                redoStack.add(beautyState)
                                beautyState = undoStack.removeAt(undoStack.lastIndex)
                            }
                        },
                        onRedoClick = {
                            if (redoStack.isNotEmpty()) {
                                undoStack.add(beautyState)
                                beautyState = redoStack.removeAt(redoStack.lastIndex)
                            }
                        },
                        onResetClick = {
                            undoStack.add(beautyState)
                            redoStack.clear()
                            beautyState = BeautyState()
                        },
                        onImportPhotoClick = requestMediaAndLaunchPhoto,
                        onImportVideoClick = requestMediaAndLaunchVideo,
                        canUndo = undoStack.isNotEmpty(),
                        canRedo = redoStack.isNotEmpty()
                    ) {
                        when (destination) {
                            StudioDestination.CAMERA -> {
                                BeautyCameraPreview(modifier = Modifier.fillMaxSize())
                            }
                            StudioDestination.VIDEO_EDITOR -> {
                                val videoUri = selectedVideoUri
                                if (videoUri != null) {
                                    VideoPreviewPlayer(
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
                                                onClick = requestMediaAndLaunchVideo,
                                                shape = RoundedCornerShape(12.dp),
                                                colors = ButtonDefaults.buttonColors(
                                                    containerColor = Color(0xFFE8B4A0)
                                                )
                                            ) {
                                                Text(
                                                    "Import Video",
                                                    color = Color(0xFF0B0C0F)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                            else -> {
                                currentBitmap?.let { bmp ->
                                    Image(
                                        bitmap = bmp.asImageBitmap(),
                                        contentDescription = "AI BeautyStudio Preview",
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
        val filename = "AI_BeautyStudio_${resolution}_${System.currentTimeMillis()}.jpg"
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, filename)
            put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/AI BeautyStudio")
            }
        }
        val uri = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
        if (uri != null) {
            try {
                contentResolver.openOutputStream(uri)?.use { out: OutputStream ->
                    bitmap.compress(Bitmap.CompressFormat.JPEG, 96, out)
                }
                Toast.makeText(
                    this,
                    "Saved photo to Pictures/AI BeautyStudio",
                    Toast.LENGTH_SHORT
                ).show()
                return uri
            } catch (e: Exception) {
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
        val filename = "AI_BeautyStudio_${resolution}_${System.currentTimeMillis()}.$ext"
        val values = ContentValues().apply {
            put(MediaStore.Video.Media.DISPLAY_NAME, filename)
            put(MediaStore.Video.Media.MIME_TYPE, detectedMime)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.Video.Media.RELATIVE_PATH, "Movies/AI BeautyStudio")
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
                Toast.makeText(
                    this,
                    "Saved video to Movies/AI BeautyStudio",
                    Toast.LENGTH_SHORT
                ).show()
                return targetUri
            } catch (e: Exception) {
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
        startActivity(Intent.createChooser(shareIntent, "Share via AI BeautyStudio"))
    }
}

@Composable
private fun VideoPreviewPlayer(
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
        onDispose {
            exoPlayer.release()
        }
    }

    AndroidView(
        factory = { ctx ->
            PlayerView(ctx).apply {
                player = exoPlayer
                useController = true
            }
        },
        update = { view ->
            view.player = exoPlayer
        },
        modifier = modifier
    )
}
