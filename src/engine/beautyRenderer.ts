import { LANDMARKS } from '../data/beautyCatalog';
import { BeautySettings } from '../types/beauty';
import { FaceAnalysisResult, NormalizedPoint } from './faceAiEngine';
import { meshWarpEngine } from './meshWarpEngine';

interface RGB {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean, 16);
  if (Number.isNaN(num)) return { r: 180, g: 40, b: 60 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) * 0.5;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

// Reusable offscreen buffers for zero-allocation 60fps rendering
class BeautyRenderer {
  private workCanvas = document.createElement('canvas');
  private blurCanvas = document.createElement('canvas');
  private maskCanvas = document.createElement('canvas');
  private upscaledMaskCanvas = document.createElement('canvas');
  private hairMaskCanvas = document.createElement('canvas');
  private upscaledHairMaskCanvas = document.createElement('canvas');
  private overlayCanvas = document.createElement('canvas');

  private buildPolygonPath(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    indices: number[],
    w: number,
    h: number
  ): void {
    if (indices.length === 0) return;
    ctx.beginPath();
    for (let i = 0; i < indices.length; i++) {
      const pt = landmarks[indices[i]];
      if (!pt) continue;
      if (i === 0) ctx.moveTo(pt.x * w, pt.y * h);
      else ctx.lineTo(pt.x * w, pt.y * h);
    }
    ctx.closePath();
  }

  private buildSmoothSplinePath(
    ctx: CanvasRenderingContext2D,
    points: { x: number; y: number }[],
    closed = true
  ): void {
    if (points.length < 3) return;
    ctx.beginPath();
    if (closed) {
      const startMidX = (points[points.length - 1].x + points[0].x) * 0.5;
      const startMidY = (points[points.length - 1].y + points[0].y) * 0.5;
      ctx.moveTo(startMidX, startMidY);
      for (let i = 0; i < points.length; i++) {
        const curr = points[i];
        const next = points[(i + 1) % points.length];
        const midX = (curr.x + next.x) * 0.5;
        const midY = (curr.y + next.y) * 0.5;
        ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
      }
      ctx.closePath();
    } else {
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length - 1; i++) {
        const midX = (points[i].x + points[i + 1].x) * 0.5;
        const midY = (points[i].y + points[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
      }
      const last = points[points.length - 1];
      ctx.lineTo(last.x, last.y);
    }
  }

  public renderFrame(
    targetCanvas: HTMLCanvasElement,
    source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
    analysis: FaceAnalysisResult,
    settings: BeautySettings,
    options: { isInteractiveDrag?: boolean } = {}
  ): void {
    const srcW =
      source instanceof HTMLVideoElement
        ? source.videoWidth
        : source instanceof HTMLImageElement
        ? source.naturalWidth
        : source.width;
    const srcH =
      source instanceof HTMLVideoElement
        ? source.videoHeight
        : source instanceof HTMLImageElement
        ? source.naturalHeight
        : source.height;

    if (!srcW || !srcH) return;

    if (targetCanvas.width !== srcW || targetCanvas.height !== srcH) {
      targetCanvas.width = srcW;
      targetCanvas.height = srcH;
    }

    const ctx = targetCanvas.getContext('2d', { willReadFrequently: false });
    if (!ctx) return;

    // 1. Geometric Mesh Displacement (Face Shape, Lip Size, Eye Enlargement)
    const forces = meshWarpEngine.computeForces(analysis.landmarks, settings);
    const warpedCanvas =
      forces.length > 0
        ? meshWarpEngine.renderWarped(source, srcW, srcH, forces)
        : null;

    const baseSource = warpedCanvas || source;
    ctx.clearRect(0, 0, srcW, srcH);
    ctx.drawImage(baseSource, 0, 0, srcW, srcH);

    const landmarks = meshWarpEngine.warpLandmarks(analysis.landmarks, forces);

    // 2. Pixel-level Skin, Blemish, Smoothness, Complexion & Hair Colour Engine
    const needsSkinPixelPass =
      settings.skin.brightness.enabled ||
      settings.skin.whitening.enabled ||
      settings.skin.tone.enabled ||
      settings.skin.faceShineControl.enabled ||
      settings.glow.facialGlow.enabled ||
      settings.glow.naturalRetouch.enabled ||
      settings.glow.skinTexture.enabled ||
      settings.freckles.frecklesRemoval.enabled ||
      settings.freckles.blemishRemoval.enabled ||
      settings.freckles.acneRemoval.enabled ||
      settings.freckles.darkSpotRemoval.enabled ||
      settings.smooth.skinSmoothness.enabled ||
      settings.smooth.wrinkleReduction.enabled ||
      settings.smooth.fineLineReduction.enabled ||
      settings.complexion.enabled;

    const needsHairColorPass = settings.hairColour.enabled;

    if ((needsSkinPixelPass || needsHairColorPass) && (analysis.segmentation || landmarks)) {
      this.applySkinAndHairPixelPass(
        ctx,
        baseSource,
        srcW,
        srcH,
        analysis,
        landmarks,
        settings,
        needsSkinPixelPass,
        needsHairColorPass,
        options.isInteractiveDrag ? 540 : 900
      );
    }

    // 3. Landmark-driven Makeup, Lenses, Teeth, Contour & Hairstyle Layers
    if (landmarks && landmarks.length >= 468) {
      // Under-eye dark circle removal
      if (settings.smooth.underEyeRemoval.enabled && settings.smooth.underEyeRemoval.value > 0) {
        this.applyUnderEyeConcealer(ctx, landmarks, srcW, srcH, settings.smooth.underEyeRemoval.value);
      }

      // Cheek Enhancement (Natural blush & sculpt)
      if (settings.faceShape.cheekEnhancement.enabled && settings.faceShape.cheekEnhancement.value > 0) {
        this.applyCheekEnhancement(ctx, landmarks, srcW, srcH, settings.faceShape.cheekEnhancement.value);
      }

      // Nose Bridge sculpt
      if (settings.faceShape.noseBridge.enabled && settings.faceShape.noseBridge.value > 0) {
        this.applyNoseBridgeSculpt(ctx, landmarks, srcW, srcH, settings.faceShape.noseBridge.value);
      }

      // Teeth Whitening & Brightness
      if (
        (settings.teeth.whitening.enabled && settings.teeth.whitening.value > 0) ||
        (settings.teeth.brightness.enabled && settings.teeth.brightness.value > 0)
      ) {
        this.applyTeethWhitening(ctx, landmarks, srcW, srcH, settings);
      }

      // Eye Brightness (sclera)
      if (settings.eyeshadow.eyeBrightness.enabled && settings.eyeshadow.eyeBrightness.value > 0) {
        this.applyEyeBrightness(ctx, landmarks, srcW, srcH, settings.eyeshadow.eyeBrightness.value);
      }

      // Contact Lenses (Eye Lens)
      if (settings.eyeLens.enabled && settings.eyeLens.intensity > 0 && landmarks.length >= 478) {
        this.applyContactLenses(ctx, landmarks, srcW, srcH, settings);
      }

      // Eyeshadow & Eyebrows
      if (settings.eyeshadow.enabled && settings.eyeshadow.intensity > 0) {
        this.applyEyeshadow(ctx, landmarks, srcW, srcH, settings);
      }
      if (settings.eyeshadow.eyebrowEnabled) {
        this.applyEyebrows(ctx, landmarks, srcW, srcH, settings);
      }

      // Eyeliner & Under-eye makeup
      if (
        (settings.eyeliner.enabled && settings.eyeliner.intensity > 0) ||
        (settings.eyeliner.underEyeMakeup.enabled && settings.eyeliner.underEyeMakeup.value > 0)
      ) {
        this.applyEyeliner(ctx, landmarks, srcW, srcH, settings);
      }

      // Mascara (Curved Eyelashes)
      if (settings.mascara.enabled && settings.mascara.intensity > 0) {
        this.applyMascara(ctx, landmarks, srcW, srcH, settings);
      }

      // Lipstick & Lip Beauty
      if (
        (settings.lipstick.enabled && settings.lipstick.intensity > 0) ||
        (settings.lipstick.brightness.enabled && settings.lipstick.brightness.value > 0) ||
        (settings.lipstick.smoothness.enabled && settings.lipstick.smoothness.value > 0)
      ) {
        this.applyLipstick(ctx, landmarks, srcW, srcH, settings);
      }

      // AI Hairstyle Changer
      if (settings.hairstyle.enabled && settings.hairstyle.styleId !== 'none') {
        this.applyHairstyle(ctx, landmarks, srcW, srcH, settings);
      }
    }
  }

  private applySkinAndHairPixelPass(
    targetCtx: CanvasRenderingContext2D,
    source: HTMLCanvasElement | HTMLImageElement | HTMLVideoElement,
    fullW: number,
    fullH: number,
    analysis: FaceAnalysisResult,
    landmarks: NormalizedPoint[] | null,
    settings: BeautySettings,
    doSkin: boolean,
    doHair: boolean,
    maxDim: number
  ): void {
    const scale = Math.min(1, maxDim / Math.max(fullW, fullH));
    const w = Math.max(64, Math.round(fullW * scale));
    const h = Math.max(64, Math.round(fullH * scale));

    if (this.workCanvas.width !== w || this.workCanvas.height !== h) {
      this.workCanvas.width = w;
      this.workCanvas.height = h;
      this.blurCanvas.width = w;
      this.blurCanvas.height = h;
      this.upscaledMaskCanvas.width = w;
      this.upscaledMaskCanvas.height = h;
      this.upscaledHairMaskCanvas.width = w;
      this.upscaledHairMaskCanvas.height = h;
    }

    const workCtx = this.workCanvas.getContext('2d', { willReadFrequently: true })!;
    const blurCtx = this.blurCanvas.getContext('2d', { willReadFrequently: true })!;

    workCtx.clearRect(0, 0, w, h);
    workCtx.drawImage(source, 0, 0, w, h);

    // Smooth blur radius scales cleanly with resolution for frequency separation
    const smoothVal = settings.smooth.skinSmoothness.enabled ? settings.smooth.skinSmoothness.value : 0;
    const wrinkleVal = settings.smooth.wrinkleReduction.enabled ? settings.smooth.wrinkleReduction.value : 0;
    const fineLineVal = settings.smooth.fineLineReduction.enabled ? settings.smooth.fineLineReduction.value : 0;
    const spotVal = Math.max(
      settings.freckles.frecklesRemoval.enabled ? settings.freckles.frecklesRemoval.value : 0,
      settings.freckles.blemishRemoval.enabled ? settings.freckles.blemishRemoval.value : 0,
      settings.freckles.acneRemoval.enabled ? settings.freckles.acneRemoval.value : 0,
      settings.freckles.darkSpotRemoval.enabled ? settings.freckles.darkSpotRemoval.value : 0
    );

    const blurRadius = Math.max(
      2.5,
      (Math.max(smoothVal, wrinkleVal, spotVal) / 100) * 6.5 * (w / 540)
    );
    blurCtx.clearRect(0, 0, w, h);
    blurCtx.filter = `blur(${blurRadius.toFixed(1)}px)`;
    blurCtx.drawImage(this.workCanvas, 0, 0, w, h);
    blurCtx.filter = 'none';

    const imgData = workCtx.getImageData(0, 0, w, h);
    const blurData = blurCtx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const bData = blurData.data;

    // Build feathered Skin+Neck+Chest mask & Hair mask from MediaPipe Multiclass Segmenter
    let skinAlphaBytes: Uint8ClampedArray | null = null;
    let hairAlphaBytes: Uint8ClampedArray | null = null;

    const seg = analysis.segmentation;
    if (seg) {
      if (this.maskCanvas.width !== seg.width || this.maskCanvas.height !== seg.height) {
        this.maskCanvas.width = seg.width;
        this.maskCanvas.height = seg.height;
        this.hairMaskCanvas.width = seg.width;
        this.hairMaskCanvas.height = seg.height;
      }

      if (doSkin) {
        const mCtx = this.maskCanvas.getContext('2d')!;
        const mImg = mCtx.createImageData(seg.width, seg.height);
        for (let i = 0; i < seg.skinMask.length; i++) {
          const idx = i * 4;
          const v = clampByte(seg.skinMask[i] * 255);
          mImg.data[idx] = 255;
          mImg.data[idx + 1] = 255;
          mImg.data[idx + 2] = 255;
          mImg.data[idx + 3] = v;
        }
        mCtx.putImageData(mImg, 0, 0);

        const umCtx = this.upscaledMaskCanvas.getContext('2d', { willReadFrequently: true })!;
        umCtx.clearRect(0, 0, w, h);
        umCtx.filter = `blur(${Math.max(4, Math.round(w * 0.012))}px)`;
        umCtx.drawImage(this.maskCanvas, 0, 0, w, h);
        umCtx.filter = 'none';

        // Protect eyes, eyebrows, and lips from skin smoothing/whitening
        if (landmarks && landmarks.length >= 468) {
          umCtx.save();
          umCtx.globalCompositeOperation = 'destination-out';
          umCtx.filter = 'blur(2px)';
          umCtx.fillStyle = 'rgba(0,0,0,1)';
          this.buildPolygonPath(umCtx, landmarks, LANDMARKS.LEFT_EYE_CONTOUR, w, h);
          umCtx.fill();
          this.buildPolygonPath(umCtx, landmarks, LANDMARKS.RIGHT_EYE_CONTOUR, w, h);
          umCtx.fill();
          this.buildPolygonPath(umCtx, landmarks, LANDMARKS.LIPS_OUTER, w, h);
          umCtx.fill();
          this.buildPolygonPath(umCtx, landmarks, LANDMARKS.LEFT_EYEBROW, w, h);
          umCtx.fill();
          this.buildPolygonPath(umCtx, landmarks, LANDMARKS.RIGHT_EYEBROW, w, h);
          umCtx.fill();
          umCtx.restore();
        }
        skinAlphaBytes = umCtx.getImageData(0, 0, w, h).data;
      }

      if (doHair) {
        const hCtx = this.hairMaskCanvas.getContext('2d')!;
        const hImg = hCtx.createImageData(seg.width, seg.height);
        for (let i = 0; i < seg.hairMask.length; i++) {
          const idx = i * 4;
          const v = clampByte(seg.hairMask[i] * 255);
          hImg.data[idx] = 255;
          hImg.data[idx + 1] = 255;
          hImg.data[idx + 2] = 255;
          hImg.data[idx + 3] = v;
        }
        hCtx.putImageData(hImg, 0, 0);

        const uhCtx = this.upscaledHairMaskCanvas.getContext('2d', { willReadFrequently: true })!;
        uhCtx.clearRect(0, 0, w, h);
        uhCtx.filter = `blur(${Math.max(2, Math.round(w * 0.004))}px)`;
        uhCtx.drawImage(this.hairMaskCanvas, 0, 0, w, h);
        uhCtx.filter = 'none';
        hairAlphaBytes = uhCtx.getImageData(0, 0, w, h).data;
      }
    }

    // Precompute skin tuning constants
    const brightAmt = settings.skin.brightness.enabled ? (settings.skin.brightness.value / 100) * 0.34 : 0;
    const whiteAmt = settings.skin.whitening.enabled ? (settings.skin.whitening.value / 100) * 0.28 : 0;
    const toneDelta = settings.skin.tone.enabled
      ? ((settings.skin.tone.value - 50) / 50) * (settings.skin.toneStrength / 100)
      : 0;
    const shineAmt = settings.skin.faceShineControl.enabled
      ? (settings.skin.faceShineControl.value / 100) * 0.65
      : 0;
    const glowAmt = settings.glow.facialGlow.enabled ? (settings.glow.facialGlow.value / 100) * 0.38 : 0;
    const retouchAmt = settings.glow.naturalRetouch.enabled ? (settings.glow.naturalRetouch.value / 100) * 0.26 : 0;
    const textureAmt = settings.glow.skinTexture.enabled ? (settings.glow.skinTexture.value / 100) * 0.55 : 0;

    const frecklesAmt = settings.freckles.frecklesRemoval.enabled ? settings.freckles.frecklesRemoval.value / 100 : 0;
    const blemishAmt = settings.freckles.blemishRemoval.enabled ? settings.freckles.blemishRemoval.value / 100 : 0;
    const acneAmt = settings.freckles.acneRemoval.enabled ? settings.freckles.acneRemoval.value / 100 : 0;
    const darkSpotAmt = settings.freckles.darkSpotRemoval.enabled ? settings.freckles.darkSpotRemoval.value / 100 : 0;

    const totalSmooth = Math.min(
      0.88,
      (smoothVal / 100) * 0.62 + (wrinkleVal / 100) * 0.35 + (fineLineVal / 100) * 0.28
    );

    const complexionAmt = settings.complexion.enabled ? (settings.complexion.intensity / 100) * 0.42 : 0;
    const complexionRgb = hexToRgb(settings.complexion.toneColor);

    // Precompute hair colour tuning constants
    const hairRgb = hexToRgb(settings.hairColour.color);
    const [hairH, hairS] = rgbToHsl(hairRgb.r, hairRgb.g, hairRgb.b);
    const rootRgb = hexToRgb(settings.hairColour.rootColor);
    const [rootH, rootS] = rgbToHsl(rootRgb.r, rootRgb.g, rootRgb.b);
    const secRgb = hexToRgb(settings.hairColour.secondaryColor);
    const [secH, secS] = rgbToHsl(secRgb.r, secRgb.g, secRgb.b);

    const hairIntensity = settings.hairColour.intensity / 100;
    const rootEnabled = settings.hairColour.rootAdjustment.enabled;
    const rootAmt = settings.hairColour.rootAdjustment.value / 100;
    const multiEnabled = settings.hairColour.multiColor.enabled;
    const multiAmt = settings.hairColour.multiColor.value / 100;
    const hairHighlightAmt = settings.hairColour.highlight.enabled ? (settings.hairColour.highlight.value / 100) * 0.35 : 0;
    const hairLowlightAmt = settings.hairColour.lowlight.enabled ? (settings.hairColour.lowlight.value / 100) * 0.32 : 0;
    const hairShineAmt = settings.hairColour.shine.enabled ? (settings.hairColour.shine.value / 100) * 0.4 : 0;
    const hairBrightDelta = settings.hairColour.brightness.enabled
      ? ((settings.hairColour.brightness.value - 50) / 50) * 0.25
      : 0;

    // Hair vertical bounds from landmarks for root & ombre gradient
    const headTopY = landmarks ? Math.max(0, landmarks[LANDMARKS.FOREHEAD_TOP].y - 0.14) : 0.1;
    const chinY = landmarks ? landmarks[LANDMARKS.CHIN_TIP].y : 0.65;

    const totalPixels = w * h;
    for (let i = 0; i < totalPixels; i++) {
      const idx = i * 4;
      let r = data[idx];
      let g = data[idx + 1];
      let b = data[idx + 2];

      const sAlpha = skinAlphaBytes ? skinAlphaBytes[idx + 3] / 255 : 0;
      const hAlpha = hairAlphaBytes ? hairAlphaBytes[idx + 3] / 255 : 0;

      // ---- SKIN, NECK & DÉCOLLETAGE PROCESSING ----
      if (doSkin && sAlpha > 0.02) {
        const br = bData[idx];
        const bg = bData[idx + 1];
        const bb = bData[idx + 2];

        let sr = r;
        let sg = g;
        let sb = b;

        const origLuma = 0.299 * sr + 0.587 * sg + 0.114 * sb;
        const blurLuma = 0.299 * br + 0.587 * bg + 0.114 * bb;
        const lumaDiff = blurLuma - origLuma;

        // 1. Edge-preserving Skin Smoothness / Wrinkles / Fine-Lines
        if (totalSmooth > 0) {
          const edgeDiff = Math.abs(sr - br) + Math.abs(sg - bg) + Math.abs(sb - bb);
          const edgeWeight = Math.exp(-(edgeDiff * edgeDiff) / 1400);
          const blend = totalSmooth * edgeWeight;
          sr = sr + (br - sr) * blend;
          sg = sg + (bg - sg) * blend;
          sb = sb + (bb - sb) * blend;
        }

        // 2. Freckles & Dark Spot Removal (targets darker small spots vs local neighborhood)
        if (frecklesAmt > 0 || darkSpotAmt > 0) {
          if (lumaDiff > 3.5) {
            const spotStrength = Math.min(1, (lumaDiff - 3.5) / 24);
            const heal = Math.min(0.95, (frecklesAmt * 0.85 + darkSpotAmt * 0.75) * spotStrength);
            sr = sr + (br - sr) * heal;
            sg = sg + (bg - sg) * heal;
            sb = sb + (bb - sb) * heal;
          }
        }

        // 3. Acne, Pimple & Blemish Removal (targets localized red/high-variance spikes)
        if (acneAmt > 0 || blemishAmt > 0) {
          const localRed = (sr - sg) - (br - bg);
          const localContrast = Math.abs(lumaDiff);
          if (localRed > 3 || localContrast > 7) {
            const redWeight = Math.min(1, Math.max(localRed / 18, localContrast / 28));
            const heal = Math.min(0.96, (acneAmt * 0.9 + blemishAmt * 0.82) * redWeight);
            sr = sr + (br - sr) * heal;
            sg = sg + (bg - sg) * heal;
            sb = sb + (bb - sb) * heal;
          }
        }

        // 4. Skin Texture Preservation / Enhancement (micro high-pass)
        if (textureAmt > 0) {
          const hpR = r - br;
          const hpG = g - bg;
          const hpB = b - bb;
          sr = clampByte(sr + hpR * textureAmt * 0.45);
          sg = clampByte(sg + hpG * textureAmt * 0.45);
          sb = clampByte(sb + hpB * textureAmt * 0.45);
        }

        // 5. Face Shine Control (tames harsh oily specular highlights on skin)
        if (shineAmt > 0 && origLuma > 185) {
          const shineWeight = Math.min(1, (origLuma - 185) / 65) * shineAmt;
          sr = sr + (br * 0.93 - sr) * shineWeight;
          sg = sg + (bg * 0.93 - sg) * shineWeight;
          sb = sb + (bb * 0.93 - sb) * shineWeight;
        }

        // 6. Skin Complexion Evening
        if (complexionAmt > 0) {
          const cLuma = 0.299 * complexionRgb.r + 0.587 * complexionRgb.g + 0.114 * complexionRgb.b;
          const curLuma = 0.299 * sr + 0.587 * sg + 0.114 * sb;
          const ratio = cLuma > 1 ? curLuma / cLuma : 1;
          const targetR = clampByte(complexionRgb.r * (0.35 + 0.65 * ratio));
          const targetG = clampByte(complexionRgb.g * (0.35 + 0.65 * ratio));
          const targetB = clampByte(complexionRgb.b * (0.35 + 0.65 * ratio));
          sr = sr + (targetR - sr) * complexionAmt;
          sg = sg + (targetG - sg) * complexionAmt;
          sb = sb + (targetB - sb) * complexionAmt;
        }

        // 7. Brightness, Whitening, Natural Retouch & Facial Glow
        if (brightAmt > 0 || whiteAmt > 0 || retouchAmt > 0 || glowAmt > 0) {
          const curLuma = (0.299 * sr + 0.587 * sg + 0.114 * sb) / 255;
          // Nonlinear curve so shadows lift softly without blowing out highlights
          const lift =
            (brightAmt + retouchAmt * 0.65) * (1 - curLuma * 0.55) +
            glowAmt * (0.4 + 0.6 * curLuma) * (1 - curLuma * 0.35);
          sr = clampByte(sr + lift * 95);
          sg = clampByte(sg + lift * 95);
          sb = clampByte(sb + lift * 92);

          if (whiteAmt > 0) {
            // Neutralize excessive yellow/orange cast slightly + lift ivory brightness
            const wLift = whiteAmt * (1 - curLuma * 0.45);
            sr = clampByte(sr + wLift * 62);
            sg = clampByte(sg + wLift * 66);
            sb = clampByte(sb + wLift * 78);
          }
        }

        // 8. Skin Tone Warm/Cool Shift (applied uniformly to face, neck, and uncovered chest)
        if (toneDelta !== 0) {
          sr = clampByte(sr + toneDelta * 26);
          sg = clampByte(sg + toneDelta * 6);
          sb = clampByte(sb - toneDelta * 28);
        }

        r = r + (sr - r) * sAlpha;
        g = g + (sg - g) * sAlpha;
        b = b + (sb - b) * sAlpha;
      }

      // ---- HAIR COLOUR STUDIO PROCESSING ----
      if (doHair && hAlpha > 0.04) {
        const [, origS, origL] = rgbToHsl(r, g, b);
        const yNorm = Math.floor(i / w) / h;

        // Determine local target hue/saturation (Root -> Main -> Multi-color tips)
        let targetH = hairH;
        let targetS = hairS;
        let targetLumBias = 0;

        const targetLuminance = (0.299 * hairRgb.r + 0.587 * hairRgb.g + 0.114 * hairRgb.b) / 255;

        if (rootEnabled && yNorm < chinY) {
          const rootZone = Math.max(0, 1 - Math.max(0, yNorm - headTopY) / 0.18) * rootAmt;
          targetH = targetH + (rootH - targetH) * rootZone;
          targetS = targetS + (rootS - targetS) * rootZone;
          targetLumBias -= rootZone * 0.14;
        }

        if (multiEnabled && yNorm > headTopY + 0.22) {
          const tipZone = Math.min(1, (yNorm - (headTopY + 0.22)) / 0.35) * multiAmt;
          targetH = targetH + (secH - targetH) * tipZone;
          targetS = targetS + (secS - targetS) * tipZone;
        }

        // Preserve natural hair strand contrast while shifting toward target brightness
        let newL = origL + (targetLuminance - 0.35) * 0.42 * hairIntensity + hairBrightDelta + targetLumBias;

        // Highlights & Lowlights
        if (hairHighlightAmt > 0 && origL > 0.28) {
          newL += (origL - 0.28) * hairHighlightAmt * 0.9;
        }
        if (hairLowlightAmt > 0 && origL < 0.32) {
          newL -= (0.32 - origL) * hairLowlightAmt * 0.7;
        }
        // Specular Hair Shine
        if (hairShineAmt > 0 && origL > 0.34) {
          newL += Math.pow((origL - 0.34) / 0.66, 1.4) * hairShineAmt * 0.55;
        }

        newL = Math.max(0.03, Math.min(0.95, newL));
        const blendedS = Math.min(0.92, origS * (1 - hairIntensity * 0.75) + targetS * (hairIntensity * 0.95));

        const [hr, hg, hb] = hslToRgb(targetH, blendedS, newL);
        const blend = hairIntensity * hAlpha;
        r = r + (hr - r) * blend;
        g = g + (hg - g) * blend;
        b = b + (hb - b) * blend;
      }

      data[idx] = clampByte(r);
      data[idx + 1] = clampByte(g);
      data[idx + 2] = clampByte(b);
    }

    workCtx.putImageData(imgData, 0, 0);

    // Composite processed pixels cleanly back at full output resolution
    targetCtx.save();
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.imageSmoothingQuality = 'high';
    targetCtx.drawImage(this.workCanvas, 0, 0, fullW, fullH);
    targetCtx.restore();
  }

  private applyUnderEyeConcealer(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    value: number
  ): void {
    const alpha = (value / 100) * 0.36;
    ctx.save();
    ctx.filter = `blur(${Math.max(4, Math.round(w * 0.012))}px)`;
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(255, 224, 206, ${alpha.toFixed(3)})`;

    this.buildPolygonPath(ctx, landmarks, LANDMARKS.LEFT_UNDER_EYE, w, h);
    ctx.fill();
    this.buildPolygonPath(ctx, landmarks, LANDMARKS.RIGHT_UNDER_EYE, w, h);
    ctx.fill();
    ctx.restore();
  }

  private applyCheekEnhancement(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    value: number
  ): void {
    const faceW = Math.hypot(
      (landmarks[454].x - landmarks[234].x) * w,
      (landmarks[454].y - landmarks[234].y) * h
    );
    const radius = faceW * 0.16;
    const alpha = (value / 100) * 0.24;

    const drawCheek = (pt: NormalizedPoint) => {
      const cx = pt.x * w;
      const cy = pt.y * h;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, `rgba(222, 112, 114, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(222, 112, 114, ${(alpha * 0.4).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(222, 112, 114, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    drawCheek(landmarks[LANDMARKS.LEFT_CHEEK_CENTER]);
    drawCheek(landmarks[LANDMARKS.RIGHT_CHEEK_CENTER]);
    ctx.restore();
  }

  private applyNoseBridgeSculpt(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    value: number
  ): void {
    const faceW = Math.hypot(
      (landmarks[454].x - landmarks[234].x) * w,
      (landmarks[454].y - landmarks[234].y) * h
    );
    const pts = LANDMARKS.NOSE_BRIDGE.map((i) => ({
      x: landmarks[i].x * w,
      y: landmarks[i].y * h,
    }));
    const alpha = (value / 100) * 0.22;

    ctx.save();
    ctx.filter = `blur(${Math.max(3, Math.round(faceW * 0.015))}px)`;
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = `rgba(255, 244, 234, ${alpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(3, faceW * 0.032);
    ctx.lineCap = 'round';
    this.buildSmoothSplinePath(ctx, pts, false);
    ctx.stroke();
    ctx.restore();
  }

  private applyTeethWhitening(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    settings: BeautySettings
  ): void {
    const innerPts = LANDMARKS.LIPS_INNER.map((i) => ({
      x: landmarks[i].x * w,
      y: landmarks[i].y * h,
    }));

    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (const p of innerPts) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }

    const mouthHeight = maxY - minY;
    const mouthWidth = maxX - minX;
    // Only apply if mouth is meaningfully open (teeth visible)
    if (mouthHeight < mouthWidth * 0.07 || mouthWidth < 8) return;

    const rx = Math.max(0, Math.floor(minX) - 2);
    const ry = Math.max(0, Math.floor(minY) - 2);
    const rw = Math.min(w - rx, Math.ceil(maxX - rx) + 4);
    const rh = Math.min(h - ry, Math.ceil(maxY - ry) + 4);
    if (rw <= 0 || rh <= 0) return;

    const whiteAmt = settings.teeth.whitening.enabled ? settings.teeth.whitening.value / 100 : 0;
    const brightAmt = settings.teeth.brightness.enabled ? settings.teeth.brightness.value / 100 : 0;

    // Mask mouth cavity polygon on temporary overlay
    if (this.overlayCanvas.width !== rw || this.overlayCanvas.height !== rh) {
      this.overlayCanvas.width = rw;
      this.overlayCanvas.height = rh;
    }
    const oCtx = this.overlayCanvas.getContext('2d', { willReadFrequently: true })!;
    oCtx.clearRect(0, 0, rw, rh);
    oCtx.save();
    oCtx.beginPath();
    innerPts.forEach((p, i) => {
      if (i === 0) oCtx.moveTo(p.x - rx, p.y - ry);
      else oCtx.lineTo(p.x - rx, p.y - ry);
    });
    oCtx.closePath();
    oCtx.clip();
    oCtx.drawImage(ctx.canvas, rx, ry, rw, rh, 0, 0, rw, rh);
    oCtx.restore();

    const region = oCtx.getImageData(0, 0, rw, rh);
    const d = region.data;

    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 20) continue;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;

      // Select tooth enamel pixels (bright & lower saturation than lips/gums/tongue)
      if (luma > 95 && sat < 0.44 && r - b < 78) {
        const toothMask = Math.min(1, (luma - 95) / 55) * Math.min(1, (0.44 - sat) / 0.22);
        const avg = (r + g + b) / 3;
        const wFactor = whiteAmt * 0.65 * toothMask;
        let nr = r + (avg - r) * wFactor + brightAmt * 42 * toothMask;
        let ng = g + (avg - g) * wFactor + brightAmt * 44 * toothMask;
        let nb = b + (avg * 1.05 - b) * wFactor + brightAmt * 48 * toothMask;
        // Subtle cool-white lift
        nr += whiteAmt * 18 * toothMask;
        ng += whiteAmt * 20 * toothMask;
        nb += whiteAmt * 26 * toothMask;
        d[i] = clampByte(nr);
        d[i + 1] = clampByte(ng);
        d[i + 2] = clampByte(nb);
      } else {
        d[i + 3] = 0;
      }
    }

    oCtx.putImageData(region, 0, 0);
    ctx.save();
    ctx.drawImage(this.overlayCanvas, rx, ry);
    ctx.restore();
  }

  private applyEyeBrightness(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    value: number
  ): void {
    const alpha = (value / 100) * 0.22;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(235, 244, 255, ${alpha.toFixed(3)})`;
    ctx.filter = 'blur(2px)';

    for (const [contour, irisIdx] of [
      [LANDMARKS.LEFT_EYE_CONTOUR, LANDMARKS.LEFT_IRIS_CENTER],
      [LANDMARKS.RIGHT_EYE_CONTOUR, LANDMARKS.RIGHT_IRIS_CENTER],
    ] as const) {
      ctx.beginPath();
      contour.forEach((idx, i) => {
        const pt = landmarks[idx];
        if (i === 0) ctx.moveTo(pt.x * w, pt.y * h);
        else ctx.lineTo(pt.x * w, pt.y * h);
      });
      ctx.closePath();

      if (landmarks[irisIdx]) {
        const ic = landmarks[irisIdx];
        const ring = landmarks[irisIdx + 1];
        const rad = Math.hypot((ring.x - ic.x) * w, (ring.y - ic.y) * h) * 1.05;
        ctx.moveTo(ic.x * w + rad, ic.y * h);
        ctx.arc(ic.x * w, ic.y * h, rad, 0, Math.PI * 2, true);
      }
      ctx.fill('evenodd');
    }
    ctx.restore();
  }

  private applyContactLenses(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    settings: BeautySettings
  ): void {
    const { selection, color, rightColor, style, transparency, intensity } = settings.eyeLens;
    const baseAlpha = (intensity / 100) * (1 - (transparency / 100) * 0.65);
    if (baseAlpha <= 0.02) return;

    const renderSingleEye = (
      contourIndices: number[],
      centerIdx: number,
      ringIndices: number[],
      lensHex: string
    ) => {
      const center = landmarks[centerIdx];
      if (!center) return;

      // Measure eye opening height to skip cleanly when blinking in video
      const upperMid = landmarks[contourIndices[4]];
      const lowerMid = landmarks[contourIndices[12]];
      const openH = Math.hypot((upperMid.x - lowerMid.x) * w, (upperMid.y - lowerMid.y) * h);

      let radSum = 0;
      for (const rIdx of ringIndices) {
        const rp = landmarks[rIdx];
        radSum += Math.hypot((rp.x - center.x) * w, (rp.y - center.y) * h);
      }
      const irisRadius = radSum / ringIndices.length;
      if (irisRadius < 3 || openH < irisRadius * 0.45) return;

      const cx = center.x * w;
      const cy = center.y * h;
      const rgb = hexToRgb(lensHex);

      ctx.save();
      // Clip strictly to open eyelid polygon
      this.buildPolygonPath(ctx, landmarks, contourIndices, w, h);
      ctx.clip();

      // Clip out pupil so central pupil stays authentically dark
      ctx.beginPath();
      ctx.arc(cx, cy, irisRadius * 0.98, 0, Math.PI * 2);
      ctx.arc(cx, cy, irisRadius * 0.36, 0, Math.PI * 2, true);
      ctx.clip('evenodd');

      // Iris radial color gradient
      const grad = ctx.createRadialGradient(
        cx,
        cy,
        irisRadius * 0.34,
        cx,
        cy,
        irisRadius
      );
      const innerColor =
        style === 'starburst'
          ? `rgba(${Math.min(255, rgb.r + 55)}, ${Math.min(255, rgb.g + 45)}, ${Math.min(255, rgb.b + 20)}, ${(baseAlpha * 0.9).toFixed(3)})`
          : `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(baseAlpha * 0.72).toFixed(3)})`;
      const midColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(baseAlpha * 0.88).toFixed(3)})`;
      const outerLimbal =
        style === 'limbal'
          ? `rgba(${Math.round(rgb.r * 0.25)}, ${Math.round(rgb.g * 0.25)}, ${Math.round(rgb.b * 0.25)}, ${(baseAlpha * 0.95).toFixed(3)})`
          : `rgba(${Math.round(rgb.r * 0.35)}, ${Math.round(rgb.g * 0.35)}, ${Math.round(rgb.b * 0.35)}, ${(baseAlpha * 0.82).toFixed(3)})`;

      grad.addColorStop(0, innerColor);
      grad.addColorStop(0.68, midColor);
      grad.addColorStop(0.92, outerLimbal);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.globalCompositeOperation = 'color';
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, irisRadius, 0, Math.PI * 2);
      ctx.fill();

      // Add subtle luminance/fiber tint so dark brown eyes shift visibly to blue/green/violet/hazel
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(baseAlpha * 0.48).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, irisRadius * 0.94, 0, Math.PI * 2);
      ctx.fill();

      // Procedural radial iris fibers
      ctx.globalCompositeOperation = 'overlay';
      ctx.strokeStyle =
        style === 'shimmer'
          ? `rgba(255, 255, 255, ${(baseAlpha * 0.45).toFixed(3)})`
          : `rgba(${Math.min(255, rgb.r + 65)}, ${Math.min(255, rgb.g + 65)}, ${Math.min(255, rgb.b + 65)}, ${(baseAlpha * 0.35).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.7, irisRadius * 0.045);
      const fiberCount = 24;
      for (let f = 0; f < fiberCount; f++) {
        const angle = (f / fiberCount) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(
          cx + Math.cos(angle) * irisRadius * 0.38,
          cy + Math.sin(angle) * irisRadius * 0.38
        );
        ctx.lineTo(
          cx + Math.cos(angle) * irisRadius * 0.88,
          cy + Math.sin(angle) * irisRadius * 0.88
        );
        ctx.stroke();
      }

      // Outer limbal ring stroke
      ctx.globalCompositeOperation = 'multiply';
      ctx.strokeStyle = `rgba(12, 14, 18, ${(baseAlpha * (style === 'limbal' ? 0.72 : 0.4)).toFixed(3)})`;
      ctx.lineWidth = Math.max(1, irisRadius * (style === 'limbal' ? 0.14 : 0.08));
      ctx.beginPath();
      ctx.arc(cx, cy, irisRadius * 0.93, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();

      // Natural catchlight specular reflection
      ctx.save();
      this.buildPolygonPath(ctx, landmarks, contourIndices, w, h);
      ctx.clip();
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.35 * baseAlpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx - irisRadius * 0.28, cy - irisRadius * 0.28, Math.max(1.2, irisRadius * 0.13), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    if (selection === 'both' || selection === 'left') {
      renderSingleEye(
        LANDMARKS.LEFT_EYE_CONTOUR,
        LANDMARKS.LEFT_IRIS_CENTER,
        LANDMARKS.LEFT_IRIS_RING,
        color
      );
    }
    if (selection === 'both' || selection === 'right') {
      renderSingleEye(
        LANDMARKS.RIGHT_EYE_CONTOUR,
        LANDMARKS.RIGHT_IRIS_CENTER,
        LANDMARKS.RIGHT_IRIS_RING,
        selection === 'right' ? rightColor : color
      );
    }
  }

  private applyEyeshadow(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    settings: BeautySettings
  ): void {
    const { palette, color, secondaryColor, intensity, blending, upperEyelid, lowerEyelid } =
      settings.eyeshadow;
    const rgb = hexToRgb(color);
    const secRgb = hexToRgb(secondaryColor);
    const baseAlpha = (intensity / 100) * 0.58;
    const blurPx = Math.max(4, Math.round((blending / 100) * (w * 0.016)));

    const drawLidShadow = (zoneIndices: number[], upperIndices: number[], lowerIndices: number[]) => {
      const pts = zoneIndices.map((i) => ({ x: landmarks[i].x * w, y: landmarks[i].y * h }));
      const upperMid = landmarks[upperIndices[4]];
      const eyeW = Math.hypot(
        (landmarks[upperIndices[0]].x - landmarks[upperIndices[upperIndices.length - 1]].x) * w,
        (landmarks[upperIndices[0]].y - landmarks[upperIndices[upperIndices.length - 1]].y) * h
      );

      if (upperEyelid.enabled && upperEyelid.value > 0) {
        const uAlpha = baseAlpha * (upperEyelid.value / 100);
        ctx.save();
        ctx.filter = `blur(${blurPx}px)`;
        ctx.globalCompositeOperation = palette === 'smoky' ? 'multiply' : 'soft-light';

        const grad = ctx.createRadialGradient(
          upperMid.x * w,
          upperMid.y * h - eyeW * 0.14,
          eyeW * 0.12,
          upperMid.x * w,
          upperMid.y * h - eyeW * 0.14,
          eyeW * 0.85
        );
        grad.addColorStop(0, `rgba(${secRgb.r}, ${secRgb.g}, ${secRgb.b}, ${(uAlpha * 0.95).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(uAlpha * 0.85).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);

        this.buildPolygonPath(ctx, landmarks, zoneIndices, w, h);
        ctx.fillStyle = grad;
        ctx.fill();

        // Rich pigment pass
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(uAlpha * 0.42).toFixed(3)})`;
        ctx.fill();
        ctx.restore();

        // Metallic / Glitter / Party micro-shimmer
        if (palette === 'glitter' || palette === 'metallic' || palette === 'party') {
          ctx.save();
          this.buildPolygonPath(ctx, landmarks, zoneIndices, w, h);
          ctx.clip();
          const shimmerAlpha = uAlpha * (palette === 'glitter' ? 0.85 : 0.45);
          ctx.fillStyle = `rgba(255, 240, 220, ${shimmerAlpha.toFixed(3)})`;
          for (let s = 0; s < pts.length; s++) {
            const p = pts[s];
            const sx = p.x + Math.sin(s * 7.3) * eyeW * 0.08;
            const sy = p.y - eyeW * 0.06 + Math.cos(s * 5.1) * eyeW * 0.05;
            ctx.beginPath();
            ctx.arc(sx, sy, Math.max(0.8, eyeW * (palette === 'glitter' ? 0.025 : 0.015)), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (lowerEyelid.enabled && lowerEyelid.value > 0) {
        const lAlpha = baseAlpha * (lowerEyelid.value / 100) * 0.55;
        const lPts = lowerIndices.map((i) => ({ x: landmarks[i].x * w, y: landmarks[i].y * h }));
        ctx.save();
        ctx.filter = `blur(${Math.max(2, Math.round(blurPx * 0.5))}px)`;
        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${lAlpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(2, eyeW * 0.11);
        ctx.lineCap = 'round';
        this.buildSmoothSplinePath(ctx, lPts, false);
        ctx.stroke();
        ctx.restore();
      }
    };

    drawLidShadow(LANDMARKS.LEFT_EYESHADOW_ZONE, LANDMARKS.LEFT_UPPER_EYELID, LANDMARKS.LEFT_LOWER_EYELID);
    drawLidShadow(LANDMARKS.RIGHT_EYESHADOW_ZONE, LANDMARKS.RIGHT_UPPER_EYELID, LANDMARKS.RIGHT_LOWER_EYELID);
  }

  private applyEyebrows(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    settings: BeautySettings
  ): void {
    const rgb = hexToRgb(settings.eyeshadow.eyebrowColor);
    const thickFactor = 0.5 + (settings.eyeshadow.eyebrowThickness / 100) * 1.1;
    const archLift = ((settings.eyeshadow.eyebrowShape - 50) / 50) * 0.008;

    const drawBrow = (indices: number[]) => {
      const pts = indices.map((idx, i) => ({
        x: landmarks[idx].x * w,
        y: (landmarks[idx].y - (i >= 1 && i <= 3 ? archLift : 0)) * h,
      }));
      ctx.save();
      ctx.filter = 'blur(1.5px)';
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(0.42 * thickFactor).toFixed(3)})`;
      this.buildSmoothSplinePath(ctx, pts, true);
      ctx.fill();
      ctx.restore();
    };

    drawBrow(LANDMARKS.LEFT_EYEBROW);
    drawBrow(LANDMARKS.RIGHT_EYEBROW);
  }

  private applyEyeliner(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    settings: BeautySettings
  ): void {
    const { enabled, style, color, thickness, intensity, underEyeMakeup } = settings.eyeliner;
    const rgb = hexToRgb(color);
    const eyeWidth = Math.hypot(
      (landmarks[33].x - landmarks[133].x) * w,
      (landmarks[33].y - landmarks[133].y) * h
    );

    if (enabled && intensity > 0) {
      const alpha = (intensity / 100) * 0.92;
      const baseWidth =
        Math.max(1.2, eyeWidth * 0.05) *
        (0.45 + (thickness / 100) * 1.2) *
        (style === 'thin' ? 0.6 : style === 'thick' ? 1.55 : style === 'natural' ? 0.75 : 1.1);

      const drawUpperLiner = (upperIndices: number[], isLeft: boolean) => {
        const pts = upperIndices.map((i) => ({ x: landmarks[i].x * w, y: landmarks[i].y * h }));
        // Outer corner is index 0 for left eye (33), last index for right eye (263)
        const outer = isLeft ? pts[0] : pts[pts.length - 1];
        const inner = isLeft ? pts[pts.length - 1] : pts[0];
        const dirX = outer.x - inner.x;
        const dirY = outer.y - inner.y;
        const len = Math.hypot(dirX, dirY) || 1;
        const ux = dirX / len;
        const uy = dirY / len;

        ctx.save();
        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha.toFixed(3)})`;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = baseWidth;
        this.buildSmoothSplinePath(ctx, pts, false);
        ctx.stroke();

        // Wing / Cat-eye extension
        if (style === 'winged' || style === 'catEye') {
          const wingLen = eyeWidth * (style === 'catEye' ? 0.34 : 0.23);
          const wingEnd = {
            x: outer.x + ux * wingLen,
            y: outer.y + uy * wingLen - wingLen * (style === 'catEye' ? 0.48 : 0.36),
          };
          const anchor = isLeft ? pts[2] : pts[pts.length - 3];

          ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(outer.x, outer.y + baseWidth * 0.2);
          ctx.quadraticCurveTo(
            outer.x + ux * wingLen * 0.45,
            outer.y - wingLen * 0.08,
            wingEnd.x,
            wingEnd.y
          );
          ctx.lineTo(anchor.x, anchor.y - baseWidth * 0.65);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      };

      drawUpperLiner(LANDMARKS.LEFT_UPPER_EYELID, true);
      drawUpperLiner(LANDMARKS.RIGHT_UPPER_EYELID, false);
    }

    if (underEyeMakeup.enabled && underEyeMakeup.value > 0) {
      const uAlpha = (underEyeMakeup.value / 100) * 0.48;
      ctx.save();
      ctx.filter = 'blur(1px)';
      ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${uAlpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(1, eyeWidth * 0.045);
      ctx.lineCap = 'round';
      for (const indices of [LANDMARKS.LEFT_LOWER_EYELID, LANDMARKS.RIGHT_LOWER_EYELID]) {
        const pts = indices.slice(0, 6).map((i) => ({ x: landmarks[i].x * w, y: landmarks[i].y * h }));
        this.buildSmoothSplinePath(ctx, pts, false);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private applyMascara(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    settings: BeautySettings
  ): void {
    const { color, intensity, length, thickness, volume, curl } = settings.mascara;
    const rgb = hexToRgb(color);
    const alpha = (intensity / 100) * 0.88;
    const eyeWidth = Math.hypot(
      (landmarks[33].x - landmarks[133].x) * w,
      (landmarks[33].y - landmarks[133].y) * h
    );

    const lashLenBase = eyeWidth * (0.14 + (length / 100) * 0.28);
    const lashWidth = Math.max(0.8, eyeWidth * (0.014 + (thickness / 100) * 0.024));
    const lashCount = Math.round(14 + (volume / 100) * 20);
    const curlFactor = 0.2 + (curl / 100) * 0.65;

    const drawLashesForEye = (upperIndices: number[], isLeft: boolean) => {
      const pts = upperIndices.map((i) => ({ x: landmarks[i].x * w, y: landmarks[i].y * h }));
      // Order from inner to outer corner
      const ordered = isLeft ? [...pts].reverse() : pts;
      const outerDir = isLeft ? -1 : 1;

      ctx.save();
      ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha.toFixed(3)})`;
      ctx.lineCap = 'round';
      ctx.lineWidth = lashWidth;

      for (let i = 0; i < lashCount; i++) {
        const t = i / (lashCount - 1);
        const segFloat = t * (ordered.length - 1);
        const idx = Math.min(ordered.length - 2, Math.floor(segFloat));
        const frac = segFloat - idx;
        const bx = ordered[idx].x + (ordered[idx + 1].x - ordered[idx].x) * frac;
        const by = ordered[idx].y + (ordered[idx + 1].y - ordered[idx].y) * frac;

        // Longer toward outer two-thirds of eye
        const lenScale = 0.55 + Math.sin(t * Math.PI * 0.85) * 0.55 + t * 0.25;
        const lLen = lashLenBase * lenScale;
        const splayX = outerDir * (0.15 + t * 0.65) * lLen;
        const tipY = by - lLen * (0.78 + curlFactor * 0.35);

        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(
          bx + splayX * 0.35,
          by - lLen * 0.45,
          bx + splayX,
          tipY
        );
        ctx.stroke();
      }
      ctx.restore();
    };

    drawLashesForEye(LANDMARKS.LEFT_UPPER_EYELID, true);
    drawLashesForEye(LANDMARKS.RIGHT_UPPER_EYELID, false);
  }

  private applyLipstick(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    settings: BeautySettings
  ): void {
    const { enabled, color, intensity, finish, brightness, smoothness } = settings.lipstick;
    const outerPts = LANDMARKS.LIPS_OUTER.map((i) => ({ x: landmarks[i].x * w, y: landmarks[i].y * h }));
    const innerPts = LANDMARKS.LIPS_INNER.map((i) => ({ x: landmarks[i].x * w, y: landmarks[i].y * h }));

    const lipW = Math.hypot(
      (landmarks[61].x - landmarks[291].x) * w,
      (landmarks[61].y - landmarks[291].y) * h
    );
    const feather = Math.max(1.5, Math.round(lipW * 0.032));

    const clipLipArea = () => {
      ctx.beginPath();
      // Outer lip spline
      const startMidX = (outerPts[outerPts.length - 1].x + outerPts[0].x) * 0.5;
      const startMidY = (outerPts[outerPts.length - 1].y + outerPts[0].y) * 0.5;
      ctx.moveTo(startMidX, startMidY);
      for (let i = 0; i < outerPts.length; i++) {
        const curr = outerPts[i];
        const next = outerPts[(i + 1) % outerPts.length];
        ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) * 0.5, (curr.y + next.y) * 0.5);
      }
      ctx.closePath();

      // Subtract inner mouth cavity (teeth/tongue)
      const inStartX = (innerPts[innerPts.length - 1].x + innerPts[0].x) * 0.5;
      const inStartY = (innerPts[innerPts.length - 1].y + innerPts[0].y) * 0.5;
      ctx.moveTo(inStartX, inStartY);
      for (let i = innerPts.length - 1; i >= 0; i--) {
        const curr = innerPts[i];
        const next = innerPts[(i - 1 + innerPts.length) % innerPts.length];
        ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) * 0.5, (curr.y + next.y) * 0.5);
      }
      ctx.closePath();
    };

    // Lip Smoothness pass
    if (smoothness.enabled && smoothness.value > 0) {
      ctx.save();
      clipLipArea();
      ctx.clip('evenodd');
      ctx.filter = `blur(${(1 + (smoothness.value / 100) * 2.5).toFixed(1)}px)`;
      ctx.globalAlpha = (smoothness.value / 100) * 0.65;
      ctx.drawImage(ctx.canvas, 0, 0);
      ctx.restore();
    }

    if (enabled && intensity > 0) {
      const rgb = hexToRgb(color);
      const baseAlpha =
        (intensity / 100) *
        (finish === 'tint' ? 0.44 : finish === 'matte' ? 0.84 : finish === 'gloss' ? 0.52 : 0.72);

      // Pigment base (multiply for natural lip crease retention + color layer)
      ctx.save();
      clipLipArea();
      ctx.clip('evenodd');
      ctx.filter = `blur(${feather}px)`;
      ctx.globalCompositeOperation = finish === 'matte' ? 'multiply' : 'color';
      ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Math.min(0.95, baseAlpha * 1.1).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(baseAlpha * 0.58).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);

      // Glossy / Satin / Metallic / Lip Gloss specular highlights
      if (finish === 'glossy' || finish === 'gloss' || finish === 'satin' || finish === 'metallic') {
        const lowerLipTop = landmarks[14];
        const lowerLipBot = landmarks[17];
        const specX = ((lowerLipTop.x + lowerLipBot.x) * 0.5) * w;
        const specY = (lowerLipTop.y * 0.42 + lowerLipBot.y * 0.58) * h;
        const specAlpha =
          (finish === 'gloss' ? 0.55 : finish === 'glossy' ? 0.45 : finish === 'metallic' ? 0.35 : 0.22) *
          (intensity / 100);

        ctx.globalCompositeOperation = 'screen';
        const glossGrad = ctx.createRadialGradient(
          specX,
          specY,
          lipW * 0.02,
          specX,
          specY,
          lipW * 0.34
        );
        glossGrad.addColorStop(
          0,
          finish === 'metallic'
            ? `rgba(${Math.min(255, rgb.r + 95)}, ${Math.min(255, rgb.g + 95)}, ${Math.min(255, rgb.b + 95)}, ${specAlpha.toFixed(3)})`
            : `rgba(255, 250, 248, ${specAlpha.toFixed(3)})`
        );
        glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glossGrad;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.restore();
    }

    // Lip Brightness
    if (brightness.enabled && brightness.value > 0) {
      ctx.save();
      clipLipArea();
      ctx.clip('evenodd');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(255, 240, 240, ${((brightness.value / 100) * 0.22).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  private applyHairstyle(
    ctx: CanvasRenderingContext2D,
    landmarks: NormalizedPoint[],
    w: number,
    h: number,
    settings: BeautySettings
  ): void {
    const { styleId, size, offsetX, offsetY, opacity } = settings.hairstyle;
    if (styleId === 'none' || opacity <= 0) return;

    const leftTemple = landmarks[LANDMARKS.LEFT_TEMPLE];
    const rightTemple = landmarks[LANDMARKS.RIGHT_TEMPLE];
    const forehead = landmarks[LANDMARKS.FOREHEAD_TOP];
    const chin = landmarks[LANDMARKS.CHIN_TIP];
    const leftEye = landmarks[LANDMARKS.LEFT_IRIS_CENTER] || landmarks[33];
    const rightEye = landmarks[LANDMARKS.RIGHT_IRIS_CENTER] || landmarks[263];

    const faceW = Math.hypot((rightTemple.x - leftTemple.x) * w, (rightTemple.y - leftTemple.y) * h);
    const faceH = Math.hypot((chin.x - forehead.x) * w, (chin.y - forehead.y) * h);
    const rollAngle = Math.atan2((rightEye.y - leftEye.y) * h, (rightEye.x - leftEye.x) * w);

    const scaleFactor = 0.72 + (size / 100) * 0.56; // 50 -> 1.0x
    const shiftX = ((offsetX - 50) / 50) * faceW * 0.28;
    const shiftY = ((offsetY - 50) / 50) * faceH * 0.28;

    const anchorX = forehead.x * w + shiftX;
    const anchorY = forehead.y * h + shiftY;

    const baseColorHex = settings.hairColour.enabled ? settings.hairColour.color : '#2B1E19';
    const baseRgb = hexToRgb(baseColorHex);
    const darkRgb = {
      r: Math.round(baseRgb.r * 0.48),
      g: Math.round(baseRgb.g * 0.48),
      b: Math.round(baseRgb.b * 0.48),
    };
    const hiRgb = {
      r: Math.min(255, Math.round(baseRgb.r * 1.42 + 28)),
      g: Math.min(255, Math.round(baseRgb.g * 1.42 + 24)),
      b: Math.min(255, Math.round(baseRgb.b * 1.42 + 22)),
    };

    ctx.save();
    ctx.globalAlpha = opacity / 100;

    // Exclude the face oval so hair frames the face naturally (except bangs/fringe which drape over upper forehead)
    if (styleId !== 'bangs') {
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      const facePts = LANDMARKS.FACE_OVAL.map((i) => ({ x: landmarks[i].x * w, y: landmarks[i].y * h }));
      // Slightly inset face oval at hairline for seamless forehead blend
      ctx.moveTo(facePts[0].x, facePts[0].y + faceH * 0.03);
      for (let i = facePts.length - 1; i >= 0; i--) {
        const pt = facePts[i];
        const yOff = i < 4 || i > facePts.length - 4 ? faceH * 0.025 : 0;
        ctx.lineTo(pt.x, pt.y + yOff);
      }
      ctx.closePath();
      ctx.clip('evenodd');
    }

    ctx.translate(anchorX, anchorY);
    ctx.rotate(rollAngle);
    ctx.scale(scaleFactor, scaleFactor);

    const hw = faceW * 0.68;
    const hh = faceH * 1.15;

    const grad = ctx.createLinearGradient(0, -hh * 0.42, 0, hh * 1.45);
    grad.addColorStop(0, `rgb(${darkRgb.r}, ${darkRgb.g}, ${darkRgb.b})`);
    grad.addColorStop(0.32, `rgb(${baseRgb.r}, ${baseRgb.g}, ${baseRgb.b})`);
    grad.addColorStop(0.75, `rgb(${darkRgb.r}, ${darkRgb.g}, ${darkRgb.b})`);
    grad.addColorStop(1, `rgba(${darkRgb.r}, ${darkRgb.g}, ${darkRgb.b}, 0.92)`);

    ctx.fillStyle = grad;

    const drawVolumeAndStrands = (
      leftOuterX: number,
      bottomY: number,
      waveAmp: number,
      strandCount: number,
      isUpdo = false,
      isPixie = false
    ) => {
      ctx.beginPath();
      if (isUpdo) {
        // Crown sleek wrap
        ctx.moveTo(-hw * 0.88, hh * 0.25);
        ctx.bezierCurveTo(-hw * 0.95, -hh * 0.22, -hw * 0.5, -hh * 0.42, 0, -hh * 0.42);
        ctx.bezierCurveTo(hw * 0.5, -hh * 0.42, hw * 0.95, -hh * 0.22, hw * 0.88, hh * 0.25);
        ctx.bezierCurveTo(hw * 0.78, -hh * 0.08, -hw * 0.78, -hh * 0.08, -hw * 0.88, hh * 0.25);
        ctx.closePath();
        ctx.fill();

        if (styleId === 'bun') {
          ctx.beginPath();
          ctx.ellipse(0, -hh * 0.54, hw * 0.44, hh * 0.24, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (styleId === 'ponytail') {
          ctx.beginPath();
          ctx.moveTo(-hw * 0.22, -hh * 0.44);
          ctx.bezierCurveTo(-hw * 0.92, -hh * 0.65, -hw * 1.15, hh * 0.1, -hw * 0.96, hh * 0.95);
          ctx.quadraticCurveTo(-hw * 0.65, hh * 0.45, -hw * 0.55, -hh * 0.15);
          ctx.closePath();
          ctx.fill();
        }
      } else if (isPixie) {
        ctx.moveTo(-hw * 0.92, hh * 0.36);
        ctx.bezierCurveTo(-hw * 1.02, -hh * 0.26, -hw * 0.5, -hh * 0.46, 0, -hh * 0.46);
        ctx.bezierCurveTo(hw * 0.5, -hh * 0.46, hw * 1.02, -hh * 0.26, hw * 0.92, hh * 0.36);
        ctx.bezierCurveTo(hw * 0.72, hh * 0.02, hw * 0.25, -hh * 0.04, 0, -hh * 0.14);
        ctx.bezierCurveTo(-hw * 0.25, -hh * 0.04, -hw * 0.72, hh * 0.02, -hw * 0.92, hh * 0.36);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.moveTo(-hw * leftOuterX, bottomY);
        ctx.bezierCurveTo(-hw * (leftOuterX + 0.14), hh * 0.25, -hw * 1.04, -hh * 0.32, 0, -hh * 0.44);
        ctx.bezierCurveTo(hw * 1.04, -hh * 0.32, hw * (leftOuterX + 0.14), hh * 0.25, hw * leftOuterX, bottomY);
        ctx.quadraticCurveTo(hw * (leftOuterX * 0.72), bottomY + hh * 0.08, hw * 0.64, hh * 0.22);
        ctx.bezierCurveTo(hw * 0.55, -hh * 0.08, -hw * 0.55, -hh * 0.08, -hw * 0.64, hh * 0.22);
        ctx.quadraticCurveTo(-hw * (leftOuterX * 0.72), bottomY + hh * 0.08, -hw * leftOuterX, bottomY);
        ctx.closePath();
        ctx.fill();
      }

      // Draw organic hair highlight & shadow strands for realistic depth
      for (let i = 0; i < strandCount; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const t = Math.floor(i / 2) / (strandCount / 2);
        const startX = side * hw * (0.18 + t * 0.74);
        const startY = -hh * (0.36 - t * 0.18);
        const endX = side * hw * (0.7 + t * (leftOuterX - 0.52));
        const endY = isUpdo ? -hh * 0.38 : isPixie ? hh * 0.28 : bottomY * (0.75 + (i % 3) * 0.09);

        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(${hiRgb.r}, ${hiRgb.g}, ${hiRgb.b}, 0.32)`
            : `rgba(${darkRgb.r}, ${darkRgb.g}, ${darkRgb.b}, 0.45)`;
        ctx.lineWidth = Math.max(1.2, faceW * (0.012 + (i % 3) * 0.006));
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        const ctrlX = side * hw * (0.88 + t * 0.26) + Math.sin(i * 1.9) * waveAmp * hw;
        const ctrlY = (startY + endY) * 0.5;
        ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
        ctx.stroke();
      }
    };

    switch (styleId) {
      case 'longStraight':
        drawVolumeAndStrands(1.12, hh * 1.48, 0.03, 38);
        break;
      case 'shortPixie':
        drawVolumeAndStrands(0.95, hh * 0.32, 0.06, 26, false, true);
        break;
      case 'bobCut':
        drawVolumeAndStrands(1.06, hh * 0.76, 0.05, 32);
        break;
      case 'layered':
        drawVolumeAndStrands(1.18, hh * 1.24, 0.08, 40);
        break;
      case 'curly':
        drawVolumeAndStrands(1.36, hh * 1.18, 0.22, 48);
        break;
      case 'wavy':
        drawVolumeAndStrands(1.22, hh * 1.28, 0.14, 42);
        break;
      case 'ponytail':
      case 'bun':
        drawVolumeAndStrands(0.95, hh * 0.3, 0.04, 28, true);
        break;
      case 'bangs':
        // Curtain bangs draping delicately across forehead
        drawVolumeAndStrands(1.08, hh * 1.1, 0.06, 30);
        ctx.beginPath();
        ctx.moveTo(-hw * 0.78, hh * 0.14);
        ctx.bezierCurveTo(-hw * 0.65, -hh * 0.36, hw * 0.65, -hh * 0.36, hw * 0.78, hh * 0.14);
        ctx.bezierCurveTo(hw * 0.42, hh * 0.08, hw * 0.12, -hh * 0.02, 0, -hh * 0.1);
        ctx.bezierCurveTo(-hw * 0.12, -hh * 0.02, -hw * 0.42, hh * 0.08, -hw * 0.78, hh * 0.14);
        ctx.closePath();
        ctx.fill();
        break;
      case 'shoulderLob':
        drawVolumeAndStrands(1.1, hh * 0.96, 0.07, 34);
        break;
      case 'longFlowing':
        drawVolumeAndStrands(1.26, hh * 1.56, 0.16, 46);
        break;
    }

    ctx.restore();
  }
}

export const beautyRenderer = new BeautyRenderer();
