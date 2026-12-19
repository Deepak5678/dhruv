import {
  FaceLandmarker,
  FilesetResolver,
  ImageSegmenter,
} from '@mediapipe/tasks-vision';

export interface NormalizedPoint {
  x: number;
  y: number;
  z: number;
}

export interface SegmentationResult {
  width: number;
  height: number;
  // Float32 [0..1] per pixel at segmentation resolution (256x256)
  hairMask: Float32Array;
  skinMask: Float32Array; // Combined face-skin + body-skin (neck + uncovered chest)
  faceSkinMask: Float32Array;
  bodySkinMask: Float32Array;
}

export interface FaceAnalysisResult {
  landmarks: NormalizedPoint[] | null; // 478 points
  segmentation: SegmentationResult | null;
  timestamp: number;
}

let consoleFilterInstalled = false;

function installMediaPipeLogFilter(): void {
  if (consoleFilterInstalled || typeof console === 'undefined') return;
  consoleFilterInstalled = true;

  const originalError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    const first = args[0];
    if (typeof first === 'string') {
      const isBenignMediaPipeInfo =
        first.startsWith('INFO:') ||
        first.includes('Created TensorFlow Lite XNNPACK delegate for CPU') ||
        first.includes('GL version:') ||
        first.includes('OpenGL error checking') ||
        /^I\d{4}\s/.test(first) ||
        /^W\d{4}\s/.test(first);
      if (isBenignMediaPipeInfo) {
        console.debug(...args);
        return;
      }
    }
    originalError(...args);
  };
}

class FaceAiEngine {
  private imageFaceLandmarker: FaceLandmarker | null = null;
  private videoFaceLandmarker: FaceLandmarker | null = null;
  private imageSegmenter: ImageSegmenter | null = null;
  private videoSegmenter: ImageSegmenter | null = null;

  private initPromise: Promise<void> | null = null;
  private videoInitPromise: Promise<void> | null = null;
  private isReady = false;
  private isVideoReady = false;

  // Temporal stabilization state for video mode
  private prevLandmarks: NormalizedPoint[] | null = null;
  private prevHairMask: Float32Array | null = null;
  private prevSkinMask: Float32Array | null = null;
  private lastVideoTimestamp = -1;

  public async ensureImageModels(): Promise<void> {
    if (this.isReady) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      installMediaPipeLogFilter();
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');

      this.imageFaceLandmarker = await this.createLandmarkerWithFallback(
        vision,
        'IMAGE'
      );
      this.imageSegmenter = await this.createSegmenterWithFallback(
        vision,
        'IMAGE'
      );
      this.isReady = true;
    })();

    return this.initPromise;
  }

  public async ensureVideoModels(): Promise<void> {
    if (this.isVideoReady) return;
    if (this.videoInitPromise) return this.videoInitPromise;

    this.videoInitPromise = (async () => {
      installMediaPipeLogFilter();
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');

      this.videoFaceLandmarker = await this.createLandmarkerWithFallback(
        vision,
        'VIDEO'
      );
      this.videoSegmenter = await this.createSegmenterWithFallback(
        vision,
        'VIDEO'
      );
      this.isVideoReady = true;
    })();

    return this.videoInitPromise;
  }

  private async createLandmarkerWithFallback(
    vision: Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>>,
    runningMode: 'IMAGE' | 'VIDEO'
  ): Promise<FaceLandmarker> {
    try {
      return await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/models/face_landmarker.task',
          delegate: 'GPU',
        },
        runningMode,
        numFaces: 1,
        minFaceDetectionConfidence: 0.45,
        minFacePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
      });
    } catch {
      return await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/models/face_landmarker.task',
          delegate: 'CPU',
        },
        runningMode,
        numFaces: 1,
      });
    }
  }

  private async createSegmenterWithFallback(
    vision: Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>>,
    runningMode: 'IMAGE' | 'VIDEO'
  ): Promise<ImageSegmenter> {
    try {
      return await ImageSegmenter.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/models/selfie_multiclass_256x256.tflite',
          delegate: 'GPU',
        },
        runningMode,
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    } catch {
      return await ImageSegmenter.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/models/selfie_multiclass_256x256.tflite',
          delegate: 'CPU',
        },
        runningMode,
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    }
  }

  public resetTemporalState(): void {
    this.prevLandmarks = null;
    this.prevHairMask = null;
    this.prevSkinMask = null;
    this.lastVideoTimestamp = -1;
  }

  public async analyzeImage(
    source: HTMLImageElement | HTMLCanvasElement
  ): Promise<FaceAnalysisResult> {
    await this.ensureImageModels();

    let landmarks: NormalizedPoint[] | null = null;
    if (this.imageFaceLandmarker) {
      const result = this.imageFaceLandmarker.detect(source);
      if (result.faceLandmarks && result.faceLandmarks.length > 0) {
        landmarks = result.faceLandmarks[0].map((p) => ({
          x: p.x,
          y: p.y,
          z: p.z,
        }));
      }
    }

    let segmentation: SegmentationResult | null = null;
    if (this.imageSegmenter) {
      const segResult = this.imageSegmenter.segment(source);
      segmentation = this.extractSegmentationMasks(segResult);
      segResult.close();
    }

    return {
      landmarks,
      segmentation,
      timestamp: performance.now(),
    };
  }

  public analyzeVideoFrame(
    source: HTMLVideoElement | HTMLCanvasElement,
    timestampMs: number
  ): FaceAnalysisResult {
    if (!this.isVideoReady || !this.videoFaceLandmarker || !this.videoSegmenter) {
      return { landmarks: this.prevLandmarks, segmentation: null, timestamp: timestampMs };
    }

    // MediaPipe VIDEO mode requires strictly monotonically increasing timestamps
    const safeTs =
      timestampMs <= this.lastVideoTimestamp
        ? this.lastVideoTimestamp + 1
        : Math.round(timestampMs);
    this.lastVideoTimestamp = safeTs;

    let rawLandmarks: NormalizedPoint[] | null = null;
    const faceRes = this.videoFaceLandmarker.detectForVideo(source, safeTs);
    if (faceRes.faceLandmarks && faceRes.faceLandmarks.length > 0) {
      rawLandmarks = faceRes.faceLandmarks[0].map((p) => ({
        x: p.x,
        y: p.y,
        z: p.z,
      }));
    }

    // Temporal EMA smoothing on landmarks to prevent makeup jitter
    let smoothedLandmarks = rawLandmarks;
    if (rawLandmarks && this.prevLandmarks && rawLandmarks.length === this.prevLandmarks.length) {
      smoothedLandmarks = rawLandmarks.map((pt, i) => {
        const prev = this.prevLandmarks![i];
        const dx = Math.abs(pt.x - prev.x);
        const dy = Math.abs(pt.y - prev.y);
        // Adaptive alpha: responsive on fast head turns, ultra-steady when still
        const motion = Math.hypot(dx, dy);
        const alpha = motion > 0.018 ? 0.72 : 0.42;
        return {
          x: prev.x + (pt.x - prev.x) * alpha,
          y: prev.y + (pt.y - prev.y) * alpha,
          z: prev.z + (pt.z - prev.z) * alpha,
        };
      });
    }
    if (smoothedLandmarks) {
      this.prevLandmarks = smoothedLandmarks;
    }

    const segRes = this.videoSegmenter.segmentForVideo(source, safeTs);
    const segmentation = this.extractSegmentationMasks(segRes, true);
    segRes.close();

    return {
      landmarks: smoothedLandmarks || this.prevLandmarks,
      segmentation,
      timestamp: safeTs,
    };
  }

  private extractSegmentationMasks(
    segResult: { confidenceMasks?: { width: number; height: number; getAsFloat32Array: () => Float32Array }[] },
    temporalSmooth = false
  ): SegmentationResult | null {
    const masks = segResult.confidenceMasks;
    if (!masks || masks.length < 4) return null;

    // Classes: 0=background, 1=hair, 2=body-skin (neck/chest/arms), 3=face-skin, 4=clothes, 5=others
    const width = masks[0].width;
    const height = masks[0].height;
    const len = width * height;

    const rawHair = masks[1].getAsFloat32Array();
    const rawBodySkin = masks[2].getAsFloat32Array();
    const rawFaceSkin = masks[3].getAsFloat32Array();
    const rawClothes = masks.length > 4 ? masks[4].getAsFloat32Array() : null;
    const rawBg = masks[0].getAsFloat32Array();

    const hairMask = new Float32Array(len);
    const skinMask = new Float32Array(len);
    const faceSkinMask = new Float32Array(len);
    const bodySkinMask = new Float32Array(len);

    for (let i = 0; i < len; i++) {
      const clothesProb = rawClothes ? rawClothes[i] : 0;
      const bgProb = rawBg[i];

      // Strictly exclude clothes and background from skin mask
      const exclusion = Math.max(0, 1 - Math.max(clothesProb, bgProb) * 1.35);
      const faceVal = rawFaceSkin[i];
      const bodyVal = rawBodySkin[i];

      // Combine face-skin and body-skin seamlessly so face, neck & uncovered chest match naturally
      const combinedSkin = Math.min(1, (faceVal + bodyVal) * exclusion);

      faceSkinMask[i] = faceVal;
      bodySkinMask[i] = bodyVal;
      skinMask[i] = combinedSkin;
      hairMask[i] = Math.min(1, rawHair[i] * Math.max(0, 1 - bgProb * 0.6));
    }

    if (temporalSmooth) {
      if (this.prevHairMask && this.prevHairMask.length === len) {
        for (let i = 0; i < len; i++) {
          hairMask[i] = this.prevHairMask[i] * 0.4 + hairMask[i] * 0.6;
        }
      }
      if (this.prevSkinMask && this.prevSkinMask.length === len) {
        for (let i = 0; i < len; i++) {
          skinMask[i] = this.prevSkinMask[i] * 0.45 + skinMask[i] * 0.55;
        }
      }
      this.prevHairMask = new Float32Array(hairMask);
      this.prevSkinMask = new Float32Array(skinMask);
    }

    return {
      width,
      height,
      hairMask,
      skinMask,
      faceSkinMask,
      bodySkinMask,
    };
  }
}

export const faceAiEngine = new FaceAiEngine();
