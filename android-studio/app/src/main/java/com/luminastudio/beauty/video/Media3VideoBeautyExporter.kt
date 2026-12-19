package com.luminastudio.beauty.video

import android.content.Context
import android.net.Uri
import androidx.media3.common.Effect
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.Presentation
import androidx.media3.transformer.Composition
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.Effects
import androidx.media3.transformer.Transformer

enum class ExportResolution(val shortSidePx: Int) {
    HD_720P(720),
    FULL_HD_1080P(1080),
    ULTRA_HD_4K(2160)
}

@UnstableApi
class Media3VideoBeautyExporter(private val context: Context) {

    fun exportVideo(
        inputUri: Uri,
        outputPath: String,
        resolution: ExportResolution,
        beautyGlEffect: Effect,
        onCompleted: () -> Unit,
        onError: (Throwable) -> Unit
    ) {
        val videoEffects = listOf(
            beautyGlEffect,
            Presentation.createForShortSide(resolution.shortSidePx)
        )

        val editedMediaItem = EditedMediaItem.Builder(MediaItem.fromUri(inputUri))
            .setEffects(Effects(emptyList(), videoEffects))
            .build()

        val transformer = Transformer.Builder(context)
            .setVideoMimeType(MimeTypes.VIDEO_H265)
            .addListener(object : Transformer.Listener {
                override fun onCompleted(
                    composition: Composition,
                    exportResult: androidx.media3.transformer.ExportResult
                ) {
                    onCompleted()
                }

                override fun onError(
                    composition: Composition,
                    exportResult: androidx.media3.transformer.ExportResult,
                    exportException: androidx.media3.transformer.ExportException
                ) {
                    onError(exportException)
                }
            })
            .build()

        transformer.start(editedMediaItem, outputPath)
    }
}
