package com.luminastudio.beauty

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
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import com.luminastudio.beauty.model.BeautyState
import com.luminastudio.beauty.ui.BeautyStudioScreen
import java.io.OutputStream

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            var beautyState by remember { mutableStateOf(BeautyState()) }
            val undoStack = remember { mutableStateListOf<BeautyState>() }
            val redoStack = remember { mutableStateListOf<BeautyState>() }

            var currentBitmap by remember {
                mutableStateOf(
                    BitmapFactory.decodeResource(resources, R.drawable.model_aanya)
                )
            }

            val cameraPermissionLauncher = rememberLauncherForActivityResult(
                ActivityResultContracts.RequestMultiplePermissions()
            ) { /* Handled by CameraX preview state */ }

            LaunchedEffect(Unit) {
                cameraPermissionLauncher.launch(
                    arrayOf(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO)
                )
            }

            val mediaPicker = rememberLauncherForActivityResult(
                ActivityResultContracts.PickVisualMedia()
            ) { uri: Uri? ->
                if (uri != null) {
                    contentResolver.openInputStream(uri)?.use { stream ->
                        BitmapFactory.decodeStream(stream)?.let { bmp ->
                            currentBitmap = bmp
                        }
                    }
                }
            }

            BeautyStudioScreen(
                state = beautyState,
                onStateChange = { next ->
                    undoStack.add(beautyState)
                    redoStack.clear()
                    beautyState = next
                },
                onSaveClick = {
                    currentBitmap?.let { bmp ->
                        saveBitmapToGallery(bmp)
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
                }
            ) {
                currentBitmap?.let { bmp ->
                    Image(
                        bitmap = bmp.asImageBitmap(),
                        contentDescription = "Beauty Studio Preview",
                        contentScale = ContentScale.Fit,
                        modifier = Modifier.fillMaxSize()
                    )
                }
            }
        }
    }

    private fun saveBitmapToGallery(bitmap: Bitmap) {
        val filename = "LuminaStudio_${System.currentTimeMillis()}.jpg"
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, filename)
            put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/LuminaStudio")
            }
        }
        val uri = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
        if (uri != null) {
            contentResolver.openOutputStream(uri)?.use { out: OutputStream ->
                bitmap.compress(Bitmap.CompressFormat.JPEG, 96, out)
            }
            Toast.makeText(this, "Saved to Pictures/LuminaStudio", Toast.LENGTH_SHORT).show()
        }
    }
}
