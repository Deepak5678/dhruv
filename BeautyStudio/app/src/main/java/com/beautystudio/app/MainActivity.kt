package com.beautystudio.app

import android.Manifest
import android.content.ContentValues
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
import androidx.activity.result.PickVisualMediaRequest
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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
            // Starts on the "BeautyStudio" first display page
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
            ) { /* Permission result handled gracefully by CameraX */ }

            val mediaPicker = rememberLauncherForActivityResult(
                ActivityResultContracts.PickVisualMedia()
            ) { uri: Uri? ->
                if (uri != null) {
                    val mime = contentResolver.getType(uri).orEmpty()
                    if (mime.startsWith("video/")) {
                        selectedVideoUri = uri
                        destination = StudioDestination.VIDEO_EDITOR
                    } else {
                        contentResolver.openInputStream(uri)?.use { stream ->
                            BitmapFactory.decodeStream(stream)?.let { bmp ->
                                currentBitmap = bmp
                                destination = StudioDestination.PHOTO_EDITOR
                            }
                        }
                    }
                }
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
                        onImportMedia = {
                            mediaPicker.launch(
                                PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageAndVideo)
                            )
                        }
                    )
                }

                StudioDestination.PHOTO_EDITOR,
                StudioDestination.VIDEO_EDITOR,
                StudioDestination.CAMERA -> {
                    BeautyStudioEditorScreen(
                        state = beautyState,
                        onStateChange = { next ->
                            undoStack.add(beautyState)
                            redoStack.clear()
                            beautyState = next
                        },
                        onBackHome = {
                            destination = StudioDestination.HOME
                        },
                        onSaveClick = {
                            if (destination == StudioDestination.PHOTO_EDITOR) {
                                currentBitmap?.let { saveBitmapToGallery(it) }
                            } else {
                                Toast.makeText(
                                    this,
                                    "Ready to export via Media3 Transformer",
                                    Toast.LENGTH_SHORT
                                ).show()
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
                        onImportClick = {
                            mediaPicker.launch(
                                PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageAndVideo)
                            )
                        },
                        canUndo = undoStack.isNotEmpty(),
                        canRedo = redoStack.isNotEmpty()
                    ) {
                        when (destination) {
                            StudioDestination.CAMERA -> {
                                BeautyCameraPreview(modifier = Modifier.fillMaxSize())
                            }
                            StudioDestination.VIDEO_EDITOR -> {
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
                                            text = if (selectedVideoUri != null) {
                                                "Video Loaded for BeautyStudio"
                                            } else {
                                                "Import a video to apply BeautyStudio effects"
                                            },
                                            color = Color(0xFFF5F2EE),
                                            fontSize = 14.sp
                                        )
                                        Button(
                                            onClick = {
                                                mediaPicker.launch(
                                                    PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.VideoOnly)
                                                )
                                            },
                                            shape = RoundedCornerShape(12.dp),
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = Color(0xFFE8B4A0)
                                            )
                                        ) {
                                            Text("Select Video", color = Color(0xFF0B0C0F))
                                        }
                                    }
                                }
                            }
                            else -> {
                                currentBitmap?.let { bmp ->
                                    Image(
                                        bitmap = bmp.asImageBitmap(),
                                        contentDescription = "BeautyStudio Preview",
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

    private fun saveBitmapToGallery(bitmap: Bitmap) {
        val filename = "BeautyStudio_${System.currentTimeMillis()}.jpg"
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, filename)
            put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/BeautyStudio")
            }
        }
        val uri = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
        if (uri != null) {
            contentResolver.openOutputStream(uri)?.use { out: OutputStream ->
                bitmap.compress(Bitmap.CompressFormat.JPEG, 96, out)
            }
            Toast.makeText(this, "Saved to Pictures/BeautyStudio", Toast.LENGTH_SHORT).show()
        }
    }
}
