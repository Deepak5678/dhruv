package com.faceglow.app.ai

import android.content.Context
import android.graphics.Bitmap
import com.google.mediapipe.framework.image.BitmapImageBuilder
import com.google.mediapipe.framework.image.ByteBufferExtractor
import com.google.mediapipe.framework.image.MPImage
import com.google.mediapipe.tasks.components.containers.NormalizedLandmark
import com.google.mediapipe.tasks.core.BaseOptions
import com.google.mediapipe.tasks.core.Delegate
import com.google.mediapipe.tasks.vision.core.RunningMode
import com.google.mediapipe.tasks.vision.facelandmarker.FaceLandmarker
import com.google.mediapipe.tasks.vision.imagesegmenter.ImageSegmenter
import kotlin.math.hypot

data class FaceglowFrameAnalysis(
    val landmarks: List<NormalizedLandmark>?,
    val skinMask: FloatArray?,
    val hairMask: FloatArray?,
    val maskWidth: Int,
    val maskHeight: Int
)

class FaceglowAiEngine(context: Context, isVideoMode: Boolean) {
    private val runningMode = if (isVideoMode) RunningMode.VIDEO else RunningMode.IMAGE

    private val faceLandmarker: FaceLandmarker = run {
        fun buildWith(delegate: Delegate): FaceLandmarker =
            FaceLandmarker.createFromOptions(
                context,
                FaceLandmarker.FaceLandmarkerOptions.builder()
                    .setBaseOptions(
                        BaseOptions.builder()
                            .setModelAssetPath("face_landmarker.task")
                            .setDelegate(delegate)
                            .build()
                    )
                    .setRunningMode(runningMode)
                    .setNumFaces(1)
                    .build()
            )
        try {
            buildWith(Delegate.GPU)
        } catch (_: Throwable) {
            buildWith(Delegate.CPU)
        }
    }

    private val segmenter: ImageSegmenter = run {
        fun buildWith(delegate: Delegate): ImageSegmenter =
            ImageSegmenter.createFromOptions(
                context,
                ImageSegmenter.ImageSegmenterOptions.builder()
                    .setBaseOptions(
                        BaseOptions.builder()
                            .setModelAssetPath("selfie_multiclass_256x256.tflite")
                            .setDelegate(delegate)
                            .build()
                    )
                    .setRunningMode(runningMode)
                    .setOutputConfidenceMasks(true)
                    .build()
            )
        try {
            buildWith(Delegate.GPU)
        } catch (_: Throwable) {
            buildWith(Delegate.CPU)
        }
    }

    private var prevLandmarks: List<NormalizedLandmark>? = null

    fun analyzeImage(bitmap: Bitmap): FaceglowFrameAnalysis {
        val mpImage = BitmapImageBuilder(bitmap).build()
        val faceRes = faceLandmarker.detect(mpImage)
        val landmarks = faceRes.faceLandmarks().firstOrNull()
        val segRes = segmenter.segment(mpImage)
        return buildAnalysis(landmarks, segRes.confidenceMasks().orElse(emptyList()))
    }

    fun analyzeVideoFrame(bitmap: Bitmap, timestampMs: Long): FaceglowFrameAnalysis {
        val mpImage = BitmapImageBuilder(bitmap).build()
        val faceRes = faceLandmarker.detectForVideo(mpImage, timestampMs)
        val smoothed = stabilizeLandmarks(faceRes.faceLandmarks().firstOrNull())
        val segRes = segmenter.segmentForVideo(mpImage, timestampMs)
        return buildAnalysis(smoothed, segRes.confidenceMasks().orElse(emptyList()))
    }

    fun close() {
        try {
            faceLandmarker.close()
        } catch (_: Throwable) {
        }
        try {
            segmenter.close()
        } catch (_: Throwable) {
        }
    }

    private fun buildAnalysis(
        landmarks: List<NormalizedLandmark>?,
        masks: List<MPImage>
    ): FaceglowFrameAnalysis {
        if (masks.size < 5) {
            return FaceglowFrameAnalysis(landmarks, null, null, 0, 0)
        }
        val w = masks[0].width
        val h = masks[0].height
        val count = w * h
        val bgBuf = ByteBufferExtractor.extract(masks[0]).asFloatBuffer()
        val hairBuf = ByteBufferExtractor.extract(masks[1]).asFloatBuffer()
        val bodySkinBuf = ByteBufferExtractor.extract(masks[2]).asFloatBuffer()
        val faceSkinBuf = ByteBufferExtractor.extract(masks[3]).asFloatBuffer()
        val clothesBuf = ByteBufferExtractor.extract(masks[4]).asFloatBuffer()

        val combinedSkin = FloatArray(count)
        val hair = FloatArray(count)
        for (i in 0 until count) {
            val exclusion = (1f - maxOf(clothesBuf.get(i), bgBuf.get(i)) * 1.35f).coerceIn(0f, 1f)
            combinedSkin[i] = ((faceSkinBuf.get(i) + bodySkinBuf.get(i)) * exclusion).coerceIn(0f, 1f)
            hair[i] = (hairBuf.get(i) * (1f - bgBuf.get(i) * 0.6f)).coerceIn(0f, 1f)
        }
        return FaceglowFrameAnalysis(landmarks, combinedSkin, hair, w, h)
    }

    private fun stabilizeLandmarks(
        current: List<NormalizedLandmark>?
    ): List<NormalizedLandmark>? {
        if (current == null) return prevLandmarks
        val prev = prevLandmarks ?: run {
            prevLandmarks = current
            return current
        }
        val stabilized = current.mapIndexed { idx, pt ->
            val p = prev[idx]
            val motion = hypot(pt.x() - p.x(), pt.y() - p.y())
            val alpha = if (motion > 0.018f) 0.72f else 0.42f
            NormalizedLandmark.create(
                p.x() + (pt.x() - p.x()) * alpha,
                p.y() + (pt.y() - p.y()) * alpha,
                p.z() + (pt.z() - p.z()) * alpha
            )
        }
        prevLandmarks = stabilized
        return stabilized
    }
}
