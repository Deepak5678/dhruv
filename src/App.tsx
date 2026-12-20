import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  ChevronDown,
  ChevronUp,
  Columns2,
  Download,
  Eye,
  Film,
  Image as ImageIcon,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  Sparkles,
  Square,
  Undo2,
  Upload,
  Video,
} from 'lucide-react';
import { BeautyEditorPanel } from './components/BeautyEditorPanel';
import { BeautyStudioHome } from './components/BeautyStudioHome';
import { BottomBeautyToolbar } from './components/BottomBeautyToolbar';
import { ExportModal } from './components/ExportModal';
import { SIGNATURE_LOOKS, STUDIO_MODELS } from './data/beautyCatalog';
import { beautyRenderer } from './engine/beautyRenderer';
import { FaceAnalysisResult, faceAiEngine } from './engine/faceAiEngine';
import {
  BeautySettings,
  BeautyTabId,
  DEFAULT_BEAUTY_SETTINGS,
  ExportConfig,
  MediaMode,
} from './types/beauty';
import {
  createAnimatedPortraitVideoBlob,
  drawWatermarkOnCanvas,
  getResolutionTarget,
} from './utils/beautyHelpers';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function App() {
  const [showHome, setShowHome] = useState(true);
  const [mode, setMode] = useState<MediaMode>('photo');
  const [activeTab, setActiveTab] = useState<BeautyTabId>('skin');
  const [settings, setSettings] = useState<BeautySettings>(DEFAULT_BEAUTY_SETTINGS);
  const [history, setHistory] = useState<{
    past: BeautySettings[];
    future: BeautySettings[];
  }>({ past: [], future: [] });

  // Media sources
  const [selectedModelId, setSelectedModelId] = useState<string>(STUDIO_MODELS[0].id);
  const [photoSrc, setPhotoSrc] = useState<string>(STUDIO_MODELS[0].src);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [isGeneratingDemoVideo, setIsGeneratingDemoVideo] = useState(false);

  // Camera state
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  // Comparison & UI state
  const [splitCompare, setSplitCompare] = useState(false);
  const [splitPos, setSplitPos] = useState(50);
  const [isHoldingOriginal, setIsHoldingOriginal] = useState(false);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [modelError, setModelError] = useState<string | null>(null);

  // Export modal state
  const [exportOpen, setExportOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  // Refs for rendering & AI pipeline
  const originalCanvasRef = useRef<HTMLCanvasElement>(null);
  const editedCanvasRef = useRef<HTMLCanvasElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const imageAnalysisRef = useRef<FaceAnalysisResult>({
    landmarks: null,
    segmentation: null,
    timestamp: 0,
  });

  const videoElRef = useRef<HTMLVideoElement>(null);
  const cameraVideoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const historyTimerRef = useRef<number | null>(null);
  const lastCommittedRef = useRef<BeautySettings>(DEFAULT_BEAUTY_SETTINGS);

  // Update settings with debounced Undo/Redo checkpointing
  const updateSettings = useCallback(
    (updater: (prev: BeautySettings) => BeautySettings, immediateHistory = false) => {
      setSettings((prev) => {
        const next = updater(prev);
        if (historyTimerRef.current) {
          window.clearTimeout(historyTimerRef.current);
        }
        if (immediateHistory) {
          setHistory((h) => ({
            past: [...h.past.slice(-24), lastCommittedRef.current],
            future: [],
          }));
          lastCommittedRef.current = next;
        } else {
          historyTimerRef.current = window.setTimeout(() => {
            setHistory((h) => ({
              past: [...h.past.slice(-24), lastCommittedRef.current],
              future: [],
            }));
            lastCommittedRef.current = next;
          }, 320);
        }
        return next;
      });
    },
    []
  );

  const handleUndo = () => {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const previous = h.past[h.past.length - 1];
      const newPast = h.past.slice(0, -1);
      lastCommittedRef.current = previous;
      setSettings(previous);
      return { past: newPast, future: [settings, ...h.future] };
    });
  };

  const handleRedo = () => {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const next = h.future[0];
      const newFuture = h.future.slice(1);
      lastCommittedRef.current = next;
      setSettings(next);
      return { past: [...h.past, settings], future: newFuture };
    });
  };

  const handleReset = () => {
    updateSettings(() => DEFAULT_BEAUTY_SETTINGS, true);
  };

  // Render photo whenever settings or analyzed photo changes
  const renderPhotoNow = useCallback(() => {
    const img = loadedImageRef.current;
    const origCanvas = originalCanvasRef.current;
    const editCanvas = editedCanvasRef.current;
    if (!img || !origCanvas || !editCanvas || !img.naturalWidth) return;

    if (origCanvas.width !== img.naturalWidth || origCanvas.height !== img.naturalHeight) {
      origCanvas.width = img.naturalWidth;
      origCanvas.height = img.naturalHeight;
    }
    const oCtx = origCanvas.getContext('2d');
    if (oCtx) {
      oCtx.clearRect(0, 0, origCanvas.width, origCanvas.height);
      oCtx.drawImage(img, 0, 0, origCanvas.width, origCanvas.height);
    }

    beautyRenderer.renderFrame(
      editCanvas,
      img,
      imageAnalysisRef.current,
      settingsRef.current
    );
  }, []);

  // Load and analyze photo when photoSrc or photo mode activates
  useEffect(() => {
    if (showHome || mode !== 'photo') return;
    let cancelled = false;

    const loadAndAnalyze = async () => {
      setIsAnalyzing(true);
      setModelError(null);
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('Could not load image'));
          img.src = photoSrc;
        });
        if (cancelled) return;
        loadedImageRef.current = img;

        // Draw original immediately so viewport is responsive
        const origCanvas = originalCanvasRef.current;
        const editCanvas = editedCanvasRef.current;
        if (origCanvas && editCanvas) {
          origCanvas.width = img.naturalWidth;
          origCanvas.height = img.naturalHeight;
          editCanvas.width = img.naturalWidth;
          editCanvas.height = img.naturalHeight;
          origCanvas.getContext('2d')?.drawImage(img, 0, 0);
          editCanvas.getContext('2d')?.drawImage(img, 0, 0);
        }

        const analysis = await faceAiEngine.analyzeImage(img);
        if (cancelled) return;
        imageAnalysisRef.current = analysis;
        renderPhotoNow();
      } catch (err) {
        if (!cancelled) {
          setModelError(err instanceof Error ? err.message : 'Face analysis failed');
        }
      } finally {
        if (!cancelled) setIsAnalyzing(false);
      }
    };

    loadAndAnalyze();
    return () => {
      cancelled = true;
    };
  }, [photoSrc, mode, showHome, renderPhotoNow]);

  // Re-render photo immediately when beauty settings change
  useEffect(() => {
    if (!showHome && mode === 'photo' && loadedImageRef.current && !isAnalyzing) {
      const raf = requestAnimationFrame(() => renderPhotoNow());
      return () => cancelAnimationFrame(raf);
    }
  }, [settings, mode, showHome, isAnalyzing, renderPhotoNow]);

  // Video Mode Processing Loop
  useEffect(() => {
    if (showHome || mode !== 'video') return;
    let cancelled = false;
    let rafId = 0;

    const setupVideoAi = async () => {
      setIsAnalyzing(true);
      faceAiEngine.resetTemporalState();
      try {
        await faceAiEngine.ensureVideoModels();
      } catch (err) {
        if (!cancelled) {
          setModelError(err instanceof Error ? err.message : 'Video AI initialization failed');
        }
      } finally {
        if (!cancelled) setIsAnalyzing(false);
      }
    };
    setupVideoAi();

    const processLoop = () => {
      if (cancelled) return;
      const vid = videoElRef.current;
      const origCanvas = originalCanvasRef.current;
      const editCanvas = editedCanvasRef.current;

      if (vid && origCanvas && editCanvas && vid.readyState >= 2 && vid.videoWidth > 0) {
        if (origCanvas.width !== vid.videoWidth || origCanvas.height !== vid.videoHeight) {
          origCanvas.width = vid.videoWidth;
          origCanvas.height = vid.videoHeight;
        }
        origCanvas.getContext('2d')?.drawImage(vid, 0, 0, vid.videoWidth, vid.videoHeight);

        const analysis = faceAiEngine.analyzeVideoFrame(vid, performance.now());
        beautyRenderer.renderFrame(editCanvas, vid, analysis, settingsRef.current, {
          isInteractiveDrag: true,
        });
        setVideoTime(vid.currentTime);
      }

      rafId = requestAnimationFrame(processLoop);
    };

    rafId = requestAnimationFrame(processLoop);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [mode, showHome, videoSrc]);

  // Camera Mode Stream & Real-Time Processing Loop
  useEffect(() => {
    if (showHome || mode !== 'camera') {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((t) => t.stop());
        cameraStreamRef.current = null;
      }
      return;
    }

    let cancelled = false;
    let rafId = 0;

    const startCamera = async () => {
      setCameraError(null);
      setIsAnalyzing(true);
      faceAiEngine.resetTemporalState();

      try {
        await faceAiEngine.ensureVideoModels();
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        cameraStreamRef.current = stream;
        if (cameraVideoRef.current) {
          cameraVideoRef.current.srcObject = stream;
          await cameraVideoRef.current.play();
        }
      } catch {
        if (!cancelled) {
          setCameraError(
            'Camera access is unavailable or blocked. Allow camera permission or switch to Photo / Video mode.'
          );
        }
      } finally {
        if (!cancelled) setIsAnalyzing(false);
      }
    };

    startCamera();

    const tickCamera = () => {
      if (cancelled) return;
      const vid = cameraVideoRef.current;
      const origCanvas = originalCanvasRef.current;
      const editCanvas = editedCanvasRef.current;

      if (vid && origCanvas && editCanvas && vid.readyState >= 2 && vid.videoWidth > 0) {
        if (origCanvas.width !== vid.videoWidth || origCanvas.height !== vid.videoHeight) {
          origCanvas.width = vid.videoWidth;
          origCanvas.height = vid.videoHeight;
        }
        // Mirror front camera naturally
        const oCtx = origCanvas.getContext('2d');
        if (oCtx) {
          oCtx.save();
          oCtx.translate(vid.videoWidth, 0);
          oCtx.scale(-1, 1);
          oCtx.drawImage(vid, 0, 0, vid.videoWidth, vid.videoHeight);
          oCtx.restore();
        }

        const analysis = faceAiEngine.analyzeVideoFrame(origCanvas, performance.now());
        beautyRenderer.renderFrame(editCanvas, origCanvas, analysis, settingsRef.current, {
          isInteractiveDrag: true,
        });
      }
      rafId = requestAnimationFrame(tickCamera);
    };

    rafId = requestAnimationFrame(tickCamera);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((t) => t.stop());
        cameraStreamRef.current = null;
      }
    };
  }, [mode, showHome]);

  // Camera Recording timer
  useEffect(() => {
    if (!isRecording) {
      setRecordSeconds(0);
      return;
    }
    const id = window.setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSelectedModelId('custom');
    setPhotoSrc(url);
    setMode('photo');
    e.target.value = '';
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setMode('video');
    setIsVideoPlaying(true);
    e.target.value = '';
  };

  const handleLoadMotionSample = async () => {
    setIsGeneratingDemoVideo(true);
    try {
      const currentPortrait =
        STUDIO_MODELS.find((m) => m.id === selectedModelId)?.src ?? STUDIO_MODELS[0].src;
      const blob = await createAnimatedPortraitVideoBlob(currentPortrait, 5000);
      const url = URL.createObjectURL(blob);
      setVideoSrc(url);
      setIsVideoPlaying(true);
    } finally {
      setIsGeneratingDemoVideo(false);
    }
  };

  const handleCaptureCameraPhoto = () => {
    const origCanvas = originalCanvasRef.current;
    if (!origCanvas || origCanvas.width === 0) return;
    const dataUrl = origCanvas.toDataURL('image/png');
    setSelectedModelId('captured');
    setPhotoSrc(dataUrl);
    setMode('photo');
  };

  const handleToggleCameraRecord = () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const origCanvas = originalCanvasRef.current;
    if (!origCanvas) return;
    const stream = origCanvas.captureStream(30);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: 4_000_000,
    });
    recordedChunksRef.current = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: mime });
      const url = URL.createObjectURL(blob);
      setVideoSrc(url);
      setMode('video');
      setIsVideoPlaying(true);
    };
    mediaRecorderRef.current = recorder;
    recorder.start(100);
    setIsRecording(true);
  };

  const handleToggleVideoPlay = () => {
    const vid = videoElRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play();
      setIsVideoPlaying(true);
    } else {
      vid.pause();
      setIsVideoPlaying(false);
    }
  };

  // High-resolution Photo Export
  const handleExportPhoto = async (config: ExportConfig): Promise<Blob | null> => {
    const img = loadedImageRef.current;
    if (!img) return null;
    setIsExporting(true);
    setExportProgress(25);

    try {
      const fullRenderCanvas = document.createElement('canvas');
      beautyRenderer.renderFrame(
        fullRenderCanvas,
        img,
        imageAnalysisRef.current,
        settingsRef.current,
        { isInteractiveDrag: false }
      );
      setExportProgress(70);

      const { width, height } = getResolutionTarget(
        fullRenderCanvas.width,
        fullRenderCanvas.height,
        config.resolution
      );
      const outCanvas = document.createElement('canvas');
      outCanvas.width = width;
      outCanvas.height = height;
      const outCtx = outCanvas.getContext('2d')!;
      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = 'high';
      outCtx.drawImage(fullRenderCanvas, 0, 0, width, height);

      if (config.includeWatermark) {
        drawWatermarkOnCanvas(outCtx, width, height);
      }

      const mime = config.format === 'jpg' ? 'image/jpeg' : 'image/png';
      const blob = await new Promise<Blob | null>((resolve) =>
        outCanvas.toBlob(resolve, mime, 0.96)
      );
      setExportProgress(100);
      return blob;
    } finally {
      setIsExporting(false);
    }
  };

  // Frame-by-frame Video Export (HD / Full HD / 4K / Original)
  const handleExportVideo = async (config: ExportConfig): Promise<Blob | null> => {
    const vid = videoElRef.current;
    if (!vid || !videoSrc || !vid.duration) return null;

    setIsExporting(true);
    setExportProgress(0);
    vid.pause();
    setIsVideoPlaying(false);

    try {
      const { width, height } = getResolutionTarget(
        vid.videoWidth || 720,
        vid.videoHeight || 1280,
        config.resolution
      );

      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = width;
      exportCanvas.height = height;
      const exportCtx = exportCanvas.getContext('2d')!;

      const tempRenderCanvas = document.createElement('canvas');
      const stream = exportCanvas.captureStream(30);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const bitrate =
        config.resolution === '4k'
          ? 16_000_000
          : config.resolution === 'fhd'
          ? 8_000_000
          : 4_500_000;

      const recorder = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: bitrate,
      });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mime }));
      });

      faceAiEngine.resetTemporalState();
      recorder.start(120);

      const fps = 24;
      const stepSec = 1 / fps;
      const totalDur = vid.duration;

      for (let t = 0; t <= totalDur; t += stepSec) {
        vid.currentTime = Math.min(totalDur, t);
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            vid.removeEventListener('seeked', onSeeked);
            resolve();
          };
          vid.addEventListener('seeked', onSeeked);
        });

        const analysis = faceAiEngine.analyzeVideoFrame(vid, Math.round(t * 1000) + 1);
        beautyRenderer.renderFrame(tempRenderCanvas, vid, analysis, settingsRef.current, {
          isInteractiveDrag: false,
        });

        exportCtx.clearRect(0, 0, width, height);
        exportCtx.drawImage(tempRenderCanvas, 0, 0, width, height);
        if (config.includeWatermark) {
          drawWatermarkOnCanvas(exportCtx, width, height);
        }

        setExportProgress(Math.min(99, (t / totalDur) * 100));
        await new Promise((r) => setTimeout(r, 15));
      }

      recorder.stop();
      const finalBlob = await donePromise;
      setExportProgress(100);
      vid.currentTime = 0;
      return finalBlob;
    } finally {
      setIsExporting(false);
    }
  };

  // Drag split-compare wipe handler
  const handleSplitPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    const rect = stageContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setSplitPos(Math.max(5, Math.min(95, pct)));
  };

  const activeModel =
    STUDIO_MODELS.find((m) => m.id === selectedModelId) ?? STUDIO_MODELS[0];

  if (showHome) {
    return (
      <>
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            handlePhotoUpload(e);
            setShowHome(false);
          }}
          className="hidden"
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={(e) => {
            handleVideoUpload(e);
            setShowHome(false);
          }}
          className="hidden"
        />
        <BeautyStudioHome
          selectedModel={activeModel}
          onSelectModel={(model) => {
            setSelectedModelId(model.id);
            setPhotoSrc(model.src);
          }}
          onOpenPhotoStudio={() => {
            setMode('photo');
            setShowHome(false);
          }}
          onOpenVideoStudio={() => {
            setMode('video');
            setShowHome(false);
          }}
          onOpenCamera={() => {
            setMode('camera');
            setShowHome(false);
          }}
          onImportPhoto={() => photoInputRef.current?.click()}
          onImportVideo={() => videoInputRef.current?.click()}
        />
      </>
    );
  }

  return (
    <div className="flex flex-col h-dvh w-full max-w-full bg-[#0B0C0F] text-[#F5F2EE] overflow-hidden overflow-x-hidden select-none">
      {/* Hidden file inputs */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoUpload}
        className="hidden"
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        onChange={handleVideoUpload}
        className="hidden"
      />

      {/* Hidden source video elements */}
      <video
        ref={videoElRef}
        src={videoSrc ?? undefined}
        playsInline
        loop
        muted
        onLoadedMetadata={(e) => setVideoDuration(e.currentTarget.duration)}
        onEnded={() => setIsVideoPlaying(false)}
        className="hidden"
      />
      <video ref={cameraVideoRef} playsInline muted className="hidden" />

      {/* Top Navigation & Studio Action Bar */}
      <header className="relative z-30 flex items-center justify-between gap-2 px-2 sm:px-5 h-14 w-full max-w-full overflow-hidden border-b border-white/[0.08] bg-[#101217]/95 backdrop-blur-xl shrink-0">
        {/* Zone 1: Back & Brand Wordmark */}
        <div className="flex items-center gap-1 min-w-0 shrink">
          <button
            type="button"
            onClick={() => setShowHome(true)}
            title="Back to AI BeautyStudio"
            aria-label="Back to AI BeautyStudio"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#D8D4CE] hover:bg-white/[0.07] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="font-display text-lg sm:text-2xl font-semibold tracking-tight text-[#F5F2EE] whitespace-nowrap truncate">
            AI BeautyStudio
          </span>
        </div>

        {/* Zone 2: Mode Switcher */}
        <div
          role="tablist"
          aria-label="Studio Mode"
          className="hidden md:flex items-center p-1 rounded-xl bg-white/[0.05] border border-white/[0.06] shrink-0"
        >
          {(
            [
              { id: 'photo', label: 'Photo', Icon: ImageIcon },
              { id: 'video', label: 'Video', Icon: Film },
              { id: 'camera', label: 'Camera', Icon: Camera },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#E8B4A0] text-[#0B0C0F]'
                    : 'text-[#B4AFA8] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Zone 3: Undo / Redo / Reset / Download */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.past.length === 0}
            title="Undo"
            aria-label="Undo"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#D8D4CE] hover:bg-white/[0.07] disabled:opacity-30 transition-colors"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={history.future.length === 0}
            title="Redo"
            aria-label="Redo"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl text-[#D8D4CE] hover:bg-white/[0.07] disabled:opacity-30 transition-colors"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Reset all adjustments"
            aria-label="Reset all adjustments"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#D8D4CE] hover:bg-white/[0.07] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            disabled={mode === 'camera' || (mode === 'video' && !videoSrc)}
            className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#E8B4A0] text-[#0B0C0F] text-xs font-semibold whitespace-nowrap hover:bg-[#f1c6b6] disabled:opacity-40 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
        </div>
      </header>

      {/* Mobile Compact Mode Switcher Row (prevents header overflow on narrow phones) */}
      <div
        role="tablist"
        aria-label="Mobile Studio Mode"
        className="flex md:hidden items-center justify-between gap-1.5 px-2.5 py-1.5 w-full max-w-full overflow-hidden border-b border-white/[0.06] bg-[#0E1015] shrink-0"
      >
        <div className="flex items-center gap-1 p-0.5 rounded-xl bg-white/[0.05] border border-white/[0.06]">
          {(
            [
              { id: 'photo', label: 'Photo', Icon: ImageIcon },
              { id: 'video', label: 'Video', Icon: Film },
              { id: 'camera', label: 'Camera', Icon: Camera },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#E8B4A0] text-[#0B0C0F]'
                    : 'text-[#B4AFA8] hover:text-white'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setExportOpen(true)}
          disabled={mode === 'camera' || (mode === 'video' && !videoSrc)}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E8B4A0]/15 border border-[#E8B4A0]/40 text-[#E8B4A0] text-[11px] font-semibold whitespace-nowrap disabled:opacity-35"
        >
          <Download className="w-3 h-3" />
          <span>{mode === 'video' ? 'Download Video' : 'Download Photo'}</span>
        </button>
      </div>

      {/* Main Workspace Area: Preview Stage + Inspector Panel */}
      <div className="flex-1 min-h-0 w-full max-w-full flex flex-col lg:flex-row overflow-hidden">
        {/* Large Photo / Video Preview Stage — always >= 42% of viewport height on mobile */}
        <main className="relative flex-[1.35] min-h-[42dvh] sm:min-h-[45dvh] lg:min-h-0 w-full max-w-full flex flex-col items-center justify-center bg-[#07080A] overflow-hidden p-2 sm:p-4">
          {/* Top-left Media & Looks Quick Strip */}
          <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
            {/* Portrait / Import Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#101217]/82 backdrop-blur-md border border-white/[0.08] pointer-events-auto overflow-x-auto no-scrollbar max-w-[66%]">
              {mode === 'photo' &&
                STUDIO_MODELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setSelectedModelId(m.id);
                      setPhotoSrc(m.src);
                    }}
                    title={`${m.name} — ${m.caption}`}
                    className={`flex items-center gap-1.5 pr-2.5 pl-1 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      selectedModelId === m.id
                        ? 'bg-[#E8B4A0]/20 text-[#E8B4A0] ring-1 ring-[#E8B4A0]/50'
                        : 'text-[#C8C3BC] hover:bg-white/[0.06]'
                    }`}
                  >
                    <img
                      src={m.src}
                      alt={m.name}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-md object-cover"
                    />
                    <span className="hidden sm:inline">{m.name}</span>
                  </button>
                ))}

              <button
                type="button"
                onClick={() =>
                  mode === 'video'
                    ? videoInputRef.current?.click()
                    : photoInputRef.current?.click()
                }
                className="flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium text-[#F5F2EE] bg-white/[0.08] hover:bg-white/[0.14] whitespace-nowrap shrink-0 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{mode === 'video' ? 'Import Video' : 'Import Photo'}</span>
              </button>
            </div>

            {/* Before/After Comparison Controls */}
            <div className="flex items-center gap-1.5 pointer-events-auto shrink-0">
              <button
                type="button"
                onClick={() => setSplitCompare((v) => !v)}
                title="Split Before/After View"
                className={`flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-medium backdrop-blur-md border transition-colors ${
                  splitCompare
                    ? 'bg-[#E8B4A0] text-[#0B0C0F] border-[#E8B4A0]'
                    : 'bg-[#101217]/80 text-[#D8D4CE] border-white/[0.08] hover:bg-white/[0.1]'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Split</span>
              </button>

              <button
                type="button"
                onPointerDown={() => setIsHoldingOriginal(true)}
                onPointerUp={() => setIsHoldingOriginal(false)}
                onPointerLeave={() => setIsHoldingOriginal(false)}
                onPointerCancel={() => setIsHoldingOriginal(false)}
                title="Press & Hold to View Original"
                className={`flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-medium backdrop-blur-md border transition-colors ${
                  isHoldingOriginal
                    ? 'bg-white text-[#0B0C0F] border-white'
                    : 'bg-[#101217]/80 text-[#D8D4CE] border-white/[0.08] hover:bg-white/[0.1]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Compare</span>
              </button>
            </div>
          </div>

          {/* Interactive Canvas Container */}
          <div
            ref={stageContainerRef}
            onPointerMove={splitCompare ? handleSplitPointerMove : undefined}
            className={`relative flex items-center justify-center w-full h-full max-w-full max-h-full overflow-hidden rounded-2xl ${
              splitCompare ? 'touch-none' : ''
            }`}
          >
            {/* Empty state for Video mode before importing or generating clip */}
            {mode === 'video' && !videoSrc && (
              <div className="z-10 flex flex-col items-center justify-center text-center max-w-sm p-6 rounded-2xl border border-white/[0.08] bg-[#12141A]/90 backdrop-blur-xl">
                <Video className="w-10 h-10 text-[#E8B4A0] mb-3" />
                <h2 className="text-lg font-semibold text-[#F5F2EE] mb-1">
                  Video Beauty Studio
                </h2>
                <p className="text-xs text-[#A39E97] leading-relaxed mb-5">
                  Import an MP4 or WebM video, record from your camera, or launch a
                  real-time motion portrait to test frame-by-frame makeup and skin tracking.
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#E8B4A0] text-[#0B0C0F] text-xs font-semibold hover:bg-[#f0c2b1] transition-colors"
                  >
                    Upload Video
                  </button>
                  <button
                    type="button"
                    disabled={isGeneratingDemoVideo}
                    onClick={handleLoadMotionSample}
                    className="flex-1 min-h-[42px] px-4 rounded-xl bg-white/[0.08] text-[#F5F2EE] text-xs font-medium hover:bg-white/[0.14] disabled:opacity-50 transition-colors"
                  >
                    {isGeneratingDemoVideo ? 'Preparing Clip...' : 'Motion Sample'}
                  </button>
                </div>
              </div>
            )}

            {/* Camera Error Fallback */}
            {mode === 'camera' && cameraError && (
              <div className="z-10 flex flex-col items-center justify-center text-center max-w-sm p-6 rounded-2xl border border-white/[0.08] bg-[#12141A]/90 backdrop-blur-xl">
                <Camera className="w-10 h-10 text-[#E8B4A0] mb-3" />
                <h2 className="text-base font-semibold text-[#F5F2EE] mb-1">
                  Camera Unavailable
                </h2>
                <p className="text-xs text-[#A39E97] leading-relaxed mb-4">
                  {cameraError}
                </p>
                <button
                  type="button"
                  onClick={() => setMode('photo')}
                  className="min-h-[40px] px-4 rounded-xl bg-[#E8B4A0] text-[#0B0C0F] text-xs font-semibold"
                >
                  Return to Photo Studio
                </button>
              </div>
            )}

            {/* Dual Stacked Canvases (Original + Edited) */}
            {(mode === 'photo' || (mode === 'video' && videoSrc) || (mode === 'camera' && !cameraError)) && (
              <div className="relative flex items-center justify-center max-w-full max-h-full aspect-[3/4] sm:aspect-auto h-full w-full">
                <canvas
                  ref={originalCanvasRef}
                  className="max-w-full max-h-full object-contain rounded-xl shadow-[0_24px_64px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.07]"
                />
                <canvas
                  ref={editedCanvasRef}
                  style={{
                    opacity: isHoldingOriginal ? 0 : 1,
                    clipPath: splitCompare
                      ? `inset(0 0 0 ${splitPos}%)`
                      : undefined,
                  }}
                  className="absolute inset-0 m-auto max-w-full max-h-full object-contain rounded-xl transition-opacity duration-100"
                />

                {/* Split-screen wipe handle */}
                {splitCompare && !isHoldingOriginal && (
                  <div
                    style={{ left: `${splitPos}%` }}
                    onPointerDown={handleSplitPointerMove}
                    className="absolute top-0 bottom-0 z-20 w-0.5 bg-[#E8B4A0] cursor-ew-resize shadow-[0_0_12px_rgba(0,0,0,0.8)] touch-none"
                  >
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-9 h-9 rounded-full bg-[#E8B4A0] text-[#0B0C0F] shadow-lg text-xs font-bold">
                      ↔
                    </div>
                    <span className="absolute bottom-3 -translate-x-[calc(100%+8px)] px-2 py-0.5 rounded bg-black/75 text-[10px] font-medium text-white whitespace-nowrap">
                      Before
                    </span>
                    <span className="absolute bottom-3 translate-x-2 px-2 py-0.5 rounded bg-black/75 text-[10px] font-medium text-[#E8B4A0] whitespace-nowrap">
                      After
                    </span>
                  </div>
                )}

                {isHoldingOriginal && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-lg bg-black/75 backdrop-blur text-xs font-medium text-white">
                    Original
                  </div>
                )}
              </div>
            )}

            {/* Signature Full Looks Quick Bar */}
            {mode === 'photo' && (
              <div className="absolute bottom-2.5 left-2.5 z-20 flex items-center gap-1 p-1 rounded-xl bg-[#101217]/82 backdrop-blur-md border border-white/[0.08] max-w-[calc(100%-20px)] overflow-x-auto no-scrollbar">
                <span className="flex items-center gap-1 px-2 text-[11px] font-medium text-[#B4AFA8] shrink-0">
                  <Sparkles className="w-3 h-3 text-[#E8B4A0]" />
                  <span>Looks</span>
                </span>
                {SIGNATURE_LOOKS.map((look) => (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => updateSettings((s) => look.apply(s), true)}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-[#E8E4DF] bg-white/[0.05] hover:bg-[#E8B4A0] hover:text-[#0B0C0F] transition-colors whitespace-nowrap shrink-0"
                  >
                    {look.name}
                  </button>
                ))}
              </div>
            )}

            {/* Video Transport Bar */}
            {mode === 'video' && videoSrc && (
              <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20 flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-2 rounded-xl bg-[#101217]/90 backdrop-blur-md border border-white/[0.08]">
                <button
                  type="button"
                  onClick={handleToggleVideoPlay}
                  aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
                  className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-[#E8B4A0] text-[#0B0C0F] shrink-0"
                >
                  {isVideoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={videoDuration || 1}
                  step={0.05}
                  value={videoTime}
                  aria-label="Seek video"
                  onChange={(e) => {
                    const t = Number(e.target.value);
                    if (videoElRef.current) videoElRef.current.currentTime = t;
                    setVideoTime(t);
                  }}
                  className="studio-slider flex-1 min-w-0"
                />
                <span className="font-mono-num text-[11px] sm:text-xs text-[#D8D4CE] shrink-0">
                  {formatTime(videoTime)} / {formatTime(videoDuration)}
                </span>
                <button
                  type="button"
                  onClick={() => setExportOpen(true)}
                  className="flex items-center gap-1 h-8 px-2.5 rounded-lg bg-[#E8B4A0] text-[#0B0C0F] text-[11px] font-semibold whitespace-nowrap shrink-0 hover:bg-[#f1c6b6]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </button>
              </div>
            )}

            {/* Camera Capture & Video Record Bar */}
            {mode === 'camera' && !cameraError && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#101217]/88 backdrop-blur-md border border-white/[0.1]">
                <button
                  type="button"
                  onClick={handleCaptureCameraPhoto}
                  className="flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-white text-[#0B0C0F] text-xs font-semibold hover:bg-white/90 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  <span>Capture Photo</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleCameraRecord}
                  className={`flex items-center gap-2 min-h-[42px] px-4 rounded-xl text-xs font-semibold transition-colors ${
                    isRecording
                      ? 'bg-red-500 text-white'
                      : 'bg-[#E8B4A0] text-[#0B0C0F] hover:bg-[#f0c3b2]'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span className="font-mono-num">Stop ({formatTime(recordSeconds)})</span>
                    </>
                  ) : (
                    <>
                      <Video className="w-4 h-4" />
                      <span>Record Video</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Loading / Error subtle overlay */}
            {isAnalyzing && (
              <div className="absolute bottom-3 right-3 z-20 px-3 py-1.5 rounded-lg bg-[#101217]/85 backdrop-blur border border-white/[0.08] text-xs text-[#E8B4A0]">
                Detecting facial landmarks...
              </div>
            )}
            {modelError && (
              <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded-lg bg-red-950/90 border border-red-500/30 text-xs text-red-200">
                {modelError}
              </div>
            )}
          </div>
        </main>

        {/* Dedicated Editing Panel: Desktop Right Sidebar + Mobile Collapsible Sheet */}
        <aside className="lg:w-[350px] xl:w-[380px] w-full max-w-full shrink-0 border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-[#111318]/95 backdrop-blur-xl flex flex-col overflow-hidden">
          {/* Mobile sheet collapse handle */}
          <button
            type="button"
            onClick={() => setMobilePanelOpen((o) => !o)}
            className="lg:hidden flex items-center justify-between px-4 py-2 border-b border-white/[0.06] text-xs font-medium text-[#D8D4CE]"
          >
            <span>Adjustments</span>
            {mobilePanelOpen ? (
              <ChevronDown className="w-4 h-4 text-[#E8B4A0]" />
            ) : (
              <ChevronUp className="w-4 h-4 text-[#E8B4A0]" />
            )}
          </button>

          <div
            className={`${
              mobilePanelOpen ? 'max-h-[26dvh] sm:max-h-[30dvh] lg:max-h-none' : 'max-h-0 lg:max-h-none hidden lg:block'
            } flex-1 overflow-y-auto overflow-x-hidden px-4 py-3`}
          >
            <BeautyEditorPanel
              activeTab={activeTab}
              settings={settings}
              onUpdate={(updater) => updateSettings(updater, false)}
            />
          </div>
        </aside>
      </div>

      {/* Bottom Horizontal Scrolling Beauty Toolbar */}
      <BottomBeautyToolbar
        activeTab={activeTab}
        settings={settings}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setMobilePanelOpen(true);
        }}
      />

      {/* Export & Share Modal */}
      <ExportModal
        isOpen={exportOpen}
        mode={mode}
        isExporting={isExporting}
        exportProgress={exportProgress}
        onClose={() => setExportOpen(false)}
        onExportPhoto={handleExportPhoto}
        onExportVideo={handleExportVideo}
      />
    </div>
  );
}
