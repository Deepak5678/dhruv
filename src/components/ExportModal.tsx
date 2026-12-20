import React, { useState } from 'react';
import { Check, Download, Share2, X } from 'lucide-react';
import { ExportConfig, MediaMode } from '../types/beauty';

interface ExportModalProps {
  isOpen: boolean;
  mode: MediaMode;
  isExporting: boolean;
  exportProgress: number;
  onClose: () => void;
  onExportPhoto: (config: ExportConfig) => Promise<Blob | null>;
  onExportVideo: (config: ExportConfig) => Promise<Blob | null>;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  mode,
  isExporting,
  exportProgress,
  onClose,
  onExportPhoto,
  onExportVideo,
}) => {
  const isVideo = mode === 'video';
  const [resolution, setResolution] = useState<ExportConfig['resolution']>(
    isVideo ? 'fhd' : 'original'
  );
  const [format, setFormat] = useState<ExportConfig['format']>(
    isVideo ? 'webm' : 'png'
  );
  const [includeWatermark, setIncludeWatermark] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [lastBlob, setLastBlob] = useState<Blob | null>(null);

  if (!isOpen) return null;

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const handleSave = async () => {
    setStatusMessage(null);
    const config: ExportConfig = {
      resolution,
      format: isVideo ? 'webm' : format,
      includeWatermark,
    };

    const blob = isVideo
      ? await onExportVideo(config)
      : await onExportPhoto(config);

    if (blob) {
      setLastBlob(blob);
      const ext = isVideo ? 'webm' : format;
      triggerDownload(blob, `ai-beautystudio-${resolution}.${ext}`);
      setStatusMessage(`${isVideo ? 'Video' : 'Photo'} downloaded to your device.`);
    } else {
      setStatusMessage(
        isVideo
          ? 'Please import or load a video before exporting.'
          : 'Export could not be completed. Please verify photo is loaded.'
      );
    }
  };

  const handleShare = async (platformLabel: string) => {
    setStatusMessage(null);
    let blob = lastBlob;
    if (!blob) {
      const config: ExportConfig = {
        resolution,
        format: isVideo ? 'webm' : format,
        includeWatermark,
      };
      blob = isVideo ? await onExportVideo(config) : await onExportPhoto(config);
      if (blob) setLastBlob(blob);
    }

    if (!blob) {
      setStatusMessage('Unable to prepare media for sharing.');
      return;
    }

    const ext = isVideo ? 'webm' : format;
    const file = new File([blob], `ai-beautystudio.${ext}`, { type: blob.type });

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          title: 'AI BeautyStudio Edit',
          text: 'Created with AI BeautyStudio',
          files: [file],
        });
        setStatusMessage(`Shared to ${platformLabel}.`);
        return;
      } catch {
        // User cancelled or Web Share unavailable in iframe
      }
    }

    triggerDownload(blob, `ai-beautystudio-${platformLabel.toLowerCase()}.${ext}`);
    setStatusMessage(`Downloaded file ready for ${platformLabel}.`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export beauty edit"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#13151B] p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="text-lg font-semibold text-[#F5F2EE]">
              Download {isVideo ? 'Video' : 'Photo'}
            </h2>
            <p className="text-xs text-[#8D8A86]">
              Save to your Android phone or laptop
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export dialog"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#B4AFA8] hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 py-4">
          <div>
            <label className="block text-xs font-medium text-[#B8B3AC] mb-2">
              Quality &amp; Resolution
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'original', label: 'Original Quality' },
                  { id: 'hd', label: 'HD · 720p' },
                  { id: 'fhd', label: 'Full HD · 1080p' },
                  { id: '4k', label: '4K Ultra HD' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setResolution(opt.id)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                    resolution === opt.id
                      ? 'border-[#E8B4A0] bg-[#E8B4A0]/15 text-[#E8B4A0]'
                      : 'border-white/[0.08] bg-white/[0.03] text-[#D8D4CE] hover:bg-white/[0.07]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {!isVideo && (
            <div>
              <label className="block text-xs font-medium text-[#B8B3AC] mb-2">
                Image Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'png', label: 'PNG (Lossless)' },
                    { id: 'jpg', label: 'JPEG (High Quality)' },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setFormat(fmt.id)}
                    className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                      format === fmt.id
                        ? 'border-[#E8B4A0] bg-[#E8B4A0]/15 text-[#E8B4A0]'
                        : 'border-white/[0.08] bg-white/[0.03] text-[#D8D4CE] hover:bg-white/[0.07]'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between py-2 border-y border-white/[0.06]">
            <div>
              <div className="text-sm font-medium text-[#F5F2EE]">
                Save Without Watermark
              </div>
              <div className="text-xs text-[#8D8A86]">
                Clean studio export with no corner mark
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={!includeWatermark}
              onClick={() => setIncludeWatermark(!includeWatermark)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                !includeWatermark ? 'bg-[#E8B4A0]' : 'bg-white/15'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-[#0B0C0F] transition-transform ${
                  !includeWatermark ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {isExporting && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#D8D4CE]">
                <span>Rendering frames</span>
                <span className="font-mono-num">{Math.round(exportProgress)}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#E8B4A0] transition-all duration-150"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
            </div>
          )}

          {statusMessage && (
            <div className="flex items-center gap-2 text-xs text-[#E8B4A0]">
              <Check className="h-4 w-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>

        <div className="space-y-3 pt-2">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleSave}
            className="w-full min-h-[46px] rounded-xl bg-[#E8B4A0] text-[#0B0C0F] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#f0c3b2] disabled:opacity-50 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>
              {isExporting
                ? 'Exporting...'
                : `Download ${isVideo ? 'Video' : 'Photo'}`}
            </span>
          </button>

          <div className="grid grid-cols-3 gap-2">
            {['Instagram', 'WhatsApp', 'Facebook'].map((platform) => (
              <button
                key={platform}
                type="button"
                disabled={isExporting}
                onClick={() => handleShare(platform)}
                className="min-h-[40px] px-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-[#D8D4CE] flex items-center justify-center gap-1.5 transition-colors"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>{platform}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
