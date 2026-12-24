import React, { useState } from 'react';
import { ArrowLeft, Check, Download, FolderArchive, Maximize2, X } from 'lucide-react';

interface PlayStorePhoto {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  filename: string;
  specs: string;
}

const PLAY_STORE_ICON: PlayStorePhoto = {
  id: 'icon-512',
  title: 'Natural faceglow App Icon',
  subtitle: 'Very fair · natural glow · full-bleed square',
  url: '/faceglow-playstore-icon-512.png?v=3',
  filename: 'faceglow-app-icon-512x512.png',
  specs: '512 × 512 px · 32-bit PNG · 427 KB',
};

const PLAY_STORE_PHOTOS: PlayStorePhoto[] = [
  {
    id: 'feat-eyeliner',
    title: 'Eyeliner',
    subtitle: 'Charming smile · bare eye vs sleek winged liner',
    url: '/faceglow-feature-eyeliner.jpg?v=2',
    filename: 'faceglow-feature-eyeliner-1080x1920.jpg',
    specs: '1080 × 1920 px · JPG · 410 KB',
  },
  {
    id: 'feat-mascara',
    title: 'Mascara',
    subtitle: 'Charming smile · bare vs lifted curled lashes',
    url: '/faceglow-feature-mascara.jpg?v=2',
    filename: 'faceglow-feature-mascara-1080x1920.jpg',
    specs: '1080 × 1920 px · JPG · 425 KB',
  },
  {
    id: 'feat-eyelens',
    title: 'Eye Lens',
    subtitle: 'Charming smile · dark iris vs emerald-aqua lens',
    url: '/faceglow-feature-eyelens.jpg?v=2',
    filename: 'faceglow-feature-eyelens-1080x1920.jpg',
    specs: '1080 × 1920 px · JPG · 381 KB',
  },
  {
    id: 'feat-complexion',
    title: 'Complexion',
    subtitle: 'Charming smile · dull vs fair glass-skin glow',
    url: '/faceglow-feature-complexion.jpg?v=2',
    filename: 'faceglow-feature-complexion-1080x1920.jpg',
    specs: '1080 × 1920 px · JPG · 460 KB',
  },
  {
    id: 'feat-eyeshadow',
    title: 'Eye Shadow',
    subtitle: 'Charming smile · bare vs champagne rose-bronze',
    url: '/faceglow-feature-eyeshadow.jpg?v=2',
    filename: 'faceglow-feature-eyeshadow-1080x1920.jpg',
    specs: '1080 × 1920 px · JPG · 366 KB',
  },
  {
    id: 'feat-haircolor',
    title: 'Hair Color',
    subtitle: 'Charming smile · black vs honey-caramel balayage',
    url: '/faceglow-feature-haircolor.jpg?v=2',
    filename: 'faceglow-feature-haircolor-1080x1920.jpg',
    specs: '1080 × 1920 px · JPG · 552 KB',
  },
  {
    id: 'face-1',
    title: 'Face Close-Up 1 · Waves',
    subtitle: 'Glow · freckles cleared · rose lips · liner · mascara',
    url: '/faceglow-playstore-closeup-1-waves.jpg',
    filename: 'faceglow-screenshot-1-waves-1080x1920.jpg',
    specs: '1080 × 1920 px · JPG · 421 KB',
  },
  {
    id: 'face-2',
    title: 'Face Close-Up 2 · Blowout',
    subtitle: 'Glow · freckles cleared · coral lips · liner · mascara',
    url: '/faceglow-playstore-closeup-2-blowout.jpg',
    filename: 'faceglow-screenshot-2-blowout-1080x1920.jpg',
    specs: '1080 × 1920 px · JPG · 452 KB',
  },
  {
    id: 'face-3',
    title: 'Face Close-Up 3 · Curls',
    subtitle: 'Glow · freckles cleared · peach lips · liner · mascara',
    url: '/faceglow-playstore-closeup-3-curls.jpg',
    filename: 'faceglow-screenshot-3-curls-1080x1920.jpg',
    specs: '1080 × 1920 px · JPG · 473 KB',
  },
  {
    id: 'face-4',
    title: 'Face Close-Up 4 · French Bob',
    subtitle: 'Glow · freckles cleared · mauve lips · liner · bangs',
    url: '/faceglow-playstore-closeup-4-bob.jpg',
    filename: 'faceglow-screenshot-4-bob-1080x1920.jpg',
    specs: '1080 × 1920 px · JPG · 430 KB',
  },
  {
    id: 'face-5',
    title: 'Face Close-Up 5 · Sleek Silk',
    subtitle: 'Glow · freckles cleared · cherry lips · liner · sleek hair',
    url: '/faceglow-playstore-closeup-5-sleek.jpg',
    filename: 'faceglow-screenshot-5-sleek-1080x1920.jpg',
    specs: '1080 × 1920 px · JPG · 442 KB',
  },
];

interface PlayStoreGalleryModalProps {
  open: boolean;
  onClose: () => void;
}

export const PlayStoreGalleryModal: React.FC<PlayStoreGalleryModalProps> = ({ open, onClose }) => {
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<PlayStorePhoto | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const triggerDownload = async (id: string, url: string, filename: string) => {
    setBusyId(id);
    setErrorMsg(null);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
      setSavedIds((prev) => ({ ...prev, [id]: true }));
    } catch {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setErrorMsg('If the file did not save, right-click the photo and choose "Save image as…".');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Google Play Store Icon and Face Close-Up Photos"
    >
      <div
        className="relative flex flex-col w-full max-w-4xl max-h-[90dvh] rounded-2xl bg-[#111318] border border-white/10 text-[#F5F2EE] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-white/[0.08] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {previewPhoto && (
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center transition-colors shrink-0"
                aria-label="Back to Play Store pack"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-semibold truncate">
                {previewPhoto ? previewPhoto.title : 'Google Play Store Upload Pack'}
              </h2>
              <p className="text-xs text-[#A8A39C] truncate">
                {previewPhoto
                  ? previewPhoto.specs
                  : '512×512 PNG icon + 6 feature close-ups + 5 full-look close-ups (all 1080×1920)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] flex items-center justify-center transition-colors shrink-0"
            aria-label="Close gallery"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Full preview view */}
        {previewPhoto ? (
          <div className="flex-1 flex flex-col items-center justify-center p-4 overflow-auto gap-4 bg-[#0B0C0F]">
            <img
              src={previewPhoto.url}
              alt={previewPhoto.title}
              referrerPolicy="no-referrer"
              className="max-h-[64dvh] w-auto rounded-xl border border-white/10 shadow-lg object-contain"
            />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => triggerDownload(previewPhoto.id, previewPhoto.url, previewPhoto.filename)}
                disabled={busyId === previewPhoto.id}
                className="min-h-[42px] px-5 rounded-xl bg-[#E8B4A0] text-[#0B0C0F] text-sm font-semibold hover:bg-[#f1c6b6] transition-colors flex items-center gap-2 disabled:opacity-60"
              >
                {savedIds[previewPhoto.id] ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>{busyId === previewPhoto.id ? 'Saving…' : 'Save File'}</span>
                  </>
                )}
              </button>
              <a
                href={previewPhoto.url}
                download={previewPhoto.filename}
                className="min-h-[42px] px-4 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-medium text-[#E4DFD8] hover:bg-white/[0.12] transition-colors flex items-center gap-2"
              >
                Direct Link
              </a>
            </div>
            <p className="text-[11px] text-[#8E8982] text-center">
              {previewPhoto.subtitle} · You can also right-click the image above and choose &ldquo;Save image as…&rdquo;
            </p>
          </div>
        ) : (
          <>
            {/* Top download-all bar */}
            <div className="px-4 sm:px-6 py-3 bg-[#161921] border-b border-white/[0.06] flex flex-col gap-2.5 shrink-0">
              <div className="text-xs text-[#C8C3BC]">
                Exact Google Play Console packs · <span className="text-[#E8B4A0]">Phone, 7-in &amp; 10-in Tablet, and Desktop</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      'zip-p8',
                      '/faceglow-playstore-8-portrait-1080x1920.zip',
                      'faceglow-playstore-8-portrait-1080x1920.zip'
                    )
                  }
                  disabled={busyId === 'zip-p8'}
                  className="min-h-[38px] px-3.5 rounded-xl bg-[#E8B4A0] text-[#0B0C0F] text-xs font-semibold hover:bg-[#f1c6b6] transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  {savedIds['zip-p8'] ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>8 Portrait Saved</span>
                    </>
                  ) : (
                    <>
                      <FolderArchive className="w-3.5 h-3.5" />
                      <span>{busyId === 'zip-p8' ? 'Preparing…' : '8 Portrait · 1080×1920 (.zip)'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      'zip-d8',
                      '/faceglow-playstore-8-desktop-1920x1080.zip?v=1',
                      'faceglow-playstore-8-desktop-1920x1080.zip'
                    )
                  }
                  disabled={busyId === 'zip-d8'}
                  className="min-h-[38px] px-3.5 rounded-xl bg-white/[0.1] border border-[#E8B4A0]/35 text-[#F5F2EE] text-xs font-semibold hover:bg-white/[0.16] transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  {savedIds['zip-d8'] ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>8 Desktop Saved</span>
                    </>
                  ) : (
                    <>
                      <FolderArchive className="w-3.5 h-3.5 text-[#E8B4A0]" />
                      <span>{busyId === 'zip-d8' ? 'Preparing…' : '8 Desktop · 1920×1080 (.zip)'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      'zip-ready',
                      '/faceglow-playstore-ready.zip?v=4',
                      'faceglow-playstore-ready.zip'
                    )
                  }
                  disabled={busyId === 'zip-ready'}
                  className="min-h-[38px] px-3 rounded-xl bg-white/[0.06] border border-white/10 text-[#D8D4CE] text-xs font-medium hover:bg-white/[0.12] transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  {savedIds['zip-ready'] ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>All 14 Saved</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>All 14 (.zip)</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Featured Natural Glowing Icon Card */}
            <div className="mx-4 sm:mx-6 mt-4 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-[#231C1B] via-[#1B191E] to-[#171A21] border border-[#E8B4A0]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 shrink-0">
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setPreviewPhoto(PLAY_STORE_ICON)}
                  className="faceglow-live-icon w-[72px] h-[72px] sm:w-[80px] sm:h-[80px] rounded-[20px] ring-2 ring-[#E8B4A0]/75 shrink-0 bg-black"
                  aria-label="Preview natural faceglow app icon full size"
                >
                  <img
                    src={PLAY_STORE_ICON.url}
                    alt={PLAY_STORE_ICON.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#F5F2EE] truncate">
                    {PLAY_STORE_ICON.title}
                  </div>
                  <div className="text-[11px] text-[#E8B4A0] mt-0.5">
                    {PLAY_STORE_ICON.specs}
                  </div>
                  {/* Live Android Mask Previews */}
                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-md overflow-hidden ring-1 ring-white/25">
                        <img
                          src={PLAY_STORE_ICON.url}
                          alt="Rounded square icon preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[10px] text-[#C8C3BC]">Rounded</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-full overflow-hidden ring-1 ring-white/25">
                        <img
                          src={PLAY_STORE_ICON.url}
                          alt="Circle icon preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[10px] text-[#C8C3BC]">Circle</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-none overflow-hidden ring-1 ring-white/25">
                        <img
                          src={PLAY_STORE_ICON.url}
                          alt="Play Store square icon preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[10px] text-[#C8C3BC]">Play Store</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => triggerDownload(PLAY_STORE_ICON.id, PLAY_STORE_ICON.url, PLAY_STORE_ICON.filename)}
                  disabled={busyId === PLAY_STORE_ICON.id}
                  className="min-h-[38px] px-4 rounded-xl bg-[#E8B4A0] text-[#0B0C0F] text-xs font-semibold hover:bg-[#f1c6b6] transition-colors flex items-center gap-1.5 disabled:opacity-60"
                >
                  {savedIds[PLAY_STORE_ICON.id] ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Icon Saved</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>{busyId === PLAY_STORE_ICON.id ? 'Saving…' : 'Save 512×512 PNG'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      'icon-1024',
                      '/faceglow-playstore-icon.jpg?v=3',
                      'faceglow-app-icon-1024x1024.jpg'
                    )
                  }
                  disabled={busyId === 'icon-1024'}
                  className="min-h-[38px] px-3 rounded-xl bg-white/[0.08] border border-white/10 text-[#F5F2EE] text-[11px] font-medium hover:bg-white/[0.14] transition-colors"
                >
                  {savedIds['icon-1024'] ? 'Saved' : '1024 JPG'}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="mx-4 sm:mx-6 mt-3 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-400/20 text-xs text-amber-200">
                {errorMsg}
              </div>
            )}

            {/* Scrollable Assets Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {/* Feature Graphic Banner (1024 × 500 px) */}
              <div className="rounded-2xl bg-[#181B22] border border-[#E8B4A0]/30 p-3 sm:p-4 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-[#F5F2EE]">
                      Google Play Feature Graphic (1024 × 500 px)
                    </div>
                    <div className="text-[11px] text-[#E8B4A0]">
                      PNG: 732 KB · JPEG: 144 KB (well under 15 MB limit)
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        triggerDownload(
                          'fg-png',
                          '/faceglow-feature-graphic-1024x500.png?v=2',
                          'faceglow-feature-graphic-1024x500.png'
                        )
                      }
                      disabled={busyId === 'fg-png'}
                      className="min-h-[34px] px-3.5 rounded-lg bg-[#E8B4A0] text-[#0B0C0F] text-[11px] font-semibold hover:bg-[#f1c6b6] transition-colors flex items-center gap-1.5 disabled:opacity-60"
                    >
                      {savedIds['fg-png'] ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>PNG Saved</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>{busyId === 'fg-png' ? 'Saving…' : 'Save PNG'}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerDownload(
                          'fg-jpg',
                          '/faceglow-feature-graphic-1024x500.jpg?v=2',
                          'faceglow-feature-graphic-1024x500.jpg'
                        )
                      }
                      disabled={busyId === 'fg-jpg'}
                      className="min-h-[34px] px-3 rounded-lg bg-white/[0.08] border border-white/10 text-[#F5F2EE] text-[11px] font-medium hover:bg-white/[0.14] transition-colors flex items-center gap-1.5 disabled:opacity-60"
                    >
                      {savedIds['fg-jpg'] ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                          <span>JPEG Saved</span>
                        </>
                      ) : (
                        <span>Save JPEG</span>
                      )}
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewPhoto({
                      id: 'fg-png',
                      title: 'Feature Graphic (1024 × 500 px)',
                      subtitle: 'Google Play Store banner · PNG 732 KB / JPEG 144 KB',
                      url: '/faceglow-feature-graphic-1024x500.png?v=2',
                      filename: 'faceglow-feature-graphic-1024x500.png',
                      specs: '1024 × 500 px · sRGB PNG (732 KB)',
                    })
                  }
                  className="group relative w-full overflow-hidden rounded-xl border border-white/10 bg-black"
                  aria-label="Preview Feature Graphic full size"
                >
                  <img
                    src="/faceglow-feature-graphic-1024x500.png?v=2"
                    alt="faceglow Google Play Feature Graphic 1024x500"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto block group-hover:scale-[1.01] transition-transform duration-200"
                  />
                  <span className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/60 backdrop-blur-sm text-white flex items-center justify-center opacity-85 group-hover:opacity-100">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>

              <div>
              <div className="text-[11px] font-medium text-[#A8A39C] mb-3">
                Wide 16:9 Tablet / Desktop Screenshots (1920 × 1080 px · JPG)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {[
                  { id: 'tab-1', title: 'Desktop 1 · Radiant Glow', url: '/faceglow-tablet-1-complexion-1920x1080.jpg?v=2', filename: '01-complexion-1920x1080.jpg', specs: '1920 × 1080 px · JPG · 389 KB' },
                  { id: 'tab-2', title: 'Desktop 2 · Eye Makeup', url: '/faceglow-tablet-2-eyemakeup-1920x1080.jpg?v=2', filename: '02-eyemakeup-1920x1080.jpg', specs: '1920 × 1080 px · JPG · 301 KB' },
                  { id: 'tab-3', title: 'Desktop 3 · Eye Lenses', url: '/faceglow-tablet-3-eyelens-1920x1080.jpg?v=2', filename: '03-eyelens-1920x1080.jpg', specs: '1920 × 1080 px · JPG · 309 KB' },
                  { id: 'tab-4', title: 'Desktop 4 · Hair Color', url: '/faceglow-tablet-4-haircolor-1920x1080.jpg?v=2', filename: '04-haircolor-1920x1080.jpg', specs: '1920 × 1080 px · JPG · 425 KB' },
                  { id: 'desk-5', title: 'Desktop 5 · Glossy Lips', url: '/faceglow-desktop-5-lips-1920x1080.jpg?v=1', filename: '05-lips-1920x1080.jpg', specs: '1920 × 1080 px · JPG · 311 KB' },
                  { id: 'desk-6', title: 'Desktop 6 · Mascara', url: '/faceglow-desktop-6-mascara-1920x1080.jpg?v=1', filename: '06-mascara-1920x1080.jpg', specs: '1920 × 1080 px · JPG · 300 KB' },
                  { id: 'desk-7', title: 'Desktop 7 · Hollywood Waves', url: '/faceglow-desktop-7-hairstyle-1920x1080.jpg?v=1', filename: '07-hairstyle-1920x1080.jpg', specs: '1920 × 1080 px · JPG · 406 KB' },
                  { id: 'desk-8', title: 'Desktop 8 · Bright Smile', url: '/faceglow-desktop-8-smile-1920x1080.jpg?v=1', filename: '08-smile-1920x1080.jpg', specs: '1920 × 1080 px · JPG · 360 KB' },
                ].map((item) => {
                  const isSaved = !!savedIds[item.id];
                  const isBusy = busyId === item.id;
                  return (
                    <div key={item.id} className="rounded-xl bg-[#181B22] border border-white/[0.08] overflow-hidden flex flex-col">
                      <button
                        type="button"
                        onClick={() => setPreviewPhoto({ ...item, subtitle: '16:9 landscape tablet / desktop screenshot' })}
                        className="group relative aspect-video w-full overflow-hidden bg-black"
                      >
                        <img src={item.url} alt={item.title} referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200" />
                      </button>
                      <div className="p-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-[#F5F2EE] truncate">{item.title}</div>
                          <div className="text-[10px] text-[#E8B4A0]/90">{item.specs}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => triggerDownload(item.id, item.url, item.filename)}
                          disabled={isBusy}
                          className={`min-h-[30px] px-2.5 rounded-lg text-[10px] font-semibold shrink-0 flex items-center gap-1 transition-colors ${isSaved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-white/[0.08] hover:bg-[#E8B4A0] hover:text-[#0B0C0F] text-[#F5F2EE]'}`}
                        >
                          {isSaved ? <><Check className="w-3 h-3" /><span>Saved</span></> : <><Download className="w-3 h-3" /><span>Save</span></>}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="text-[11px] font-medium text-[#A8A39C] mb-3">
                Face-Only Close-Up Phone Screenshots (1080 × 1920 px · 9:16 JPG)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {PLAY_STORE_PHOTOS.map((photo) => {
                  const isSaved = !!savedIds[photo.id];
                  const isBusy = busyId === photo.id;
                  return (
                    <div
                      key={photo.id}
                      className="flex flex-col rounded-xl bg-[#181B22] border border-white/[0.08] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewPhoto(photo)}
                        className="group relative aspect-[9/16] w-full overflow-hidden bg-black"
                        aria-label={`View ${photo.title} full size`}
                      >
                        <img
                          src={photo.url}
                          alt={photo.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-200"
                        />
                        <span className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/60 backdrop-blur-sm text-white flex items-center justify-center opacity-85 group-hover:opacity-100">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </span>
                      </button>
                      <div className="p-2.5 flex flex-col gap-2">
                        <div>
                          <div className="text-[11px] font-semibold text-[#F5F2EE] truncate">{photo.title}</div>
                          <div className="text-[10px] text-[#E8B4A0]/90 truncate">{photo.specs}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => triggerDownload(photo.id, photo.url, photo.filename)}
                          disabled={isBusy}
                          className={`w-full min-h-[32px] px-2 rounded-lg text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                            isSaved
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                              : 'bg-white/[0.08] hover:bg-[#E8B4A0] hover:text-[#0B0C0F] text-[#F5F2EE]'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Saved</span>
                            </>
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5" />
                              <span>{isBusy ? 'Saving…' : 'Save Photo'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
