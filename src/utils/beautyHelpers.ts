import { BeautySettings, BeautyTabId } from '../types/beauty';

export function isTabModified(tab: BeautyTabId, s: BeautySettings): boolean {
  switch (tab) {
    case 'skin':
      return (
        s.skin.brightness.enabled ||
        s.skin.whitening.enabled ||
        s.skin.tone.enabled ||
        s.skin.faceShineControl.enabled
      );
    case 'glow':
      return (
        s.glow.facialGlow.enabled ||
        s.glow.naturalRetouch.enabled ||
        s.glow.skinTexture.enabled
      );
    case 'freckles':
      return (
        s.freckles.frecklesRemoval.enabled ||
        s.freckles.blemishRemoval.enabled ||
        s.freckles.acneRemoval.enabled ||
        s.freckles.darkSpotRemoval.enabled
      );
    case 'smooth':
      return (
        s.smooth.skinSmoothness.enabled ||
        s.smooth.wrinkleReduction.enabled ||
        s.smooth.fineLineReduction.enabled ||
        s.smooth.underEyeRemoval.enabled
      );
    case 'complexion':
      return s.complexion.enabled;
    case 'lipstick':
      return (
        s.lipstick.enabled ||
        s.lipstick.brightness.enabled ||
        s.lipstick.smoothness.enabled
      );
    case 'lipSize':
      return (
        s.lipSize.overallSize.enabled ||
        s.lipSize.upperLip.enabled ||
        s.lipSize.lowerLip.enabled ||
        s.lipSize.fullness.enabled ||
        s.lipSize.shape.enabled
      );
    case 'eyeliner':
      return s.eyeliner.enabled || s.eyeliner.underEyeMakeup.enabled;
    case 'eyeshadow':
      return (
        s.eyeshadow.enabled ||
        s.eyeshadow.eyeBrightness.enabled ||
        s.eyeshadow.eyeShape.enabled ||
        s.eyeshadow.eyebrowEnabled
      );
    case 'mascara':
      return s.mascara.enabled;
    case 'eyeLens':
      return s.eyeLens.enabled;
    case 'hairColour':
      return s.hairColour.enabled;
    case 'hairstyle':
      return s.hairstyle.enabled && s.hairstyle.styleId !== 'none';
    case 'faceShape':
      return Object.values(s.faceShape).some((ctrl) => ctrl.enabled);
    case 'teeth':
      return s.teeth.whitening.enabled || s.teeth.brightness.enabled;
  }
}

export function drawWatermarkOnCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): void {
  const fontSize = Math.max(14, Math.round(Math.min(w, h) * 0.024));
  ctx.save();
  ctx.font = `600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 6;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText('AI BeautyStudio', w - fontSize * 0.9, h - fontSize * 0.75);
  ctx.restore();
}

export function getResolutionTarget(
  srcW: number,
  srcH: number,
  preset: 'original' | 'hd' | 'fhd' | '4k'
): { width: number; height: number } {
  if (preset === 'original') {
    return { width: srcW, height: srcH };
  }
  const shortSideTarget = preset === 'hd' ? 720 : preset === 'fhd' ? 1080 : 2160;
  const aspect = srcW / srcH;
  if (srcW >= srcH) {
    const h = shortSideTarget;
    const w = Math.round(h * aspect);
    return { width: w % 2 === 0 ? w : w + 1, height: h };
  } else {
    const w = shortSideTarget;
    const h = Math.round(w / aspect);
    return { width: w, height: h % 2 === 0 ? h : h + 1 };
  }
}

export async function createAnimatedPortraitVideoBlob(
  imageSrc: string,
  durationMs = 5000
): Promise<Blob> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to load portrait for video demo'));
    img.src = imageSrc;
  });

  const canvas = document.createElement('canvas');
  const w = 720;
  const h = Math.round((img.naturalHeight / img.naturalWidth) * w) || 960;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const stream = canvas.captureStream(30);
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';
  const recorder = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: 3_500_000,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  return await new Promise<Blob>((resolve) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mime }));
    };

    recorder.start(100);
    const start = performance.now();

    const step = () => {
      const elapsed = performance.now() - start;
      const t = Math.min(1, elapsed / durationMs);
      const angle = Math.sin(t * Math.PI * 2) * 0.045;
      const zoom = 1.06 + Math.sin(t * Math.PI * 2) * 0.03;
      const panX = Math.sin(t * Math.PI * 2) * w * 0.025;
      const panY = Math.cos(t * Math.PI * 2) * h * 0.012;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w * 0.5 + panX, h * 0.5 + panY);
      ctx.rotate(angle);
      ctx.scale(zoom, zoom);
      ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
      ctx.restore();

      if (elapsed < durationMs) {
        requestAnimationFrame(step);
      } else {
        recorder.stop();
      }
    };

    requestAnimationFrame(step);
  });
}
