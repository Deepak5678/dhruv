package com.beautystudio.app.video

import android.content.Context
import android.net.Uri
import androidx.annotation.OptIn
import androidx.media3.common.Effect
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.Presentation
import androidx.media3.transformer.Composition
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.Effects
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.Transformer
import java.io.File

enum class ExportResolution(val heightPx: Int) {
    HD_720P(720),
    FULL_HD_1080P(1080),
    ULTRA_HD_4K(2160)
}

@OptIn(UnstableApi::class)
class Media3VideoBeautyExporter(private val context: Context) {

    private var activeTransformer: Transformer? = null

    fun exportVideo(
        inputUri: Uri,
        outputPath: String,
        resolution: ExportResolution,
        beautyGlEffect: Effect,
        videoMimeType: String = MimeTypes.VIDEO_H264,
        onCompleted: () -> Unit,
        onError: (Throwable) -> Unit
    ) {
        // Ensure parent directory exists before Media3 opens the output file
        File(outputPath).parentFile?.mkdirs()

        // Media3 1.5.0 uses Presentation.createForHeight(...) instead of createForShortSide(...)
        val videoEffects: List<Effect> = listOf(
            beautyGlEffect,
            Presentation.createForHeight(resolution.heightPx)
        )

        val editedMediaItem = EditedMediaItem.Builder(MediaItem.fromUri(inputUri))
            .setEffects(Effects(emptyList(), videoEffects))
            .build()

        val transformer = Transformer.Builder(context)
            .setVideoMimeType(videoMimeType)
            .addListener(object : Transformer.Listener {
                override fun onCompleted(composition: Composition, exportResult: ExportResult) {
                    activeTransformer = null
                    onCompleted()
                }

                override fun onError(
                    composition: Composition,
                    exportResult: ExportResult,
                    exportException: ExportException
                ) {
                    activeTransformer = null
                    onError(exportException)
                }
            })
            .build()

        activeTransformer = transformer
        transformer.start(editedMediaItem, outputPath)
    }

    fun cancel() {
        activeTransformer?.cancel()
        activeTransformer = null
    }
}
