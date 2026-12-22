import React from 'react';
import { Camera, Download, Film, Image as ImageIcon, Upload } from 'lucide-react';
import { STUDIO_MODELS } from '../data/beautyCatalog';
import { StudioModel } from '../types/beauty';

interface BeautyStudioHomeProps {
  selectedModel: StudioModel;
  onSelectModel: (model: StudioModel) => void;
  onOpenPhotoStudio: () => void;
  onOpenVideoStudio: () => void;
  onOpenCamera: () => void;
  onImportPhoto: () => void;
  onImportVideo: () => void;
}

export const BeautyStudioHome: React.FC<BeautyStudioHomeProps> = ({
  selectedModel,
  onSelectModel,
  onOpenPhotoStudio,
  onOpenVideoStudio,
  onOpenCamera,
  onImportPhoto,
  onImportVideo,
}) => {
  return (
    <div className="relative flex flex-col lg:flex-row h-dvh w-full max-w-full bg-[#0B0C0F] text-[#F5F2EE] overflow-hidden select-none">
      {/* Portrait Hero Canvas */}
      <div className="relative flex-1 min-h-[42dvh] lg:flex-[1.1] lg:min-h-0 overflow-hidden bg-[#07080A]">
        <img
          src={selectedModel.src}
          alt={selectedModel.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-top transition-opacity duration-300"
        />
        {/* Measured contrast scrim */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0B0C0F] via-[#0B0C0F]/25 to-[#0B0C0F]/55 lg:bg-gradient-to-r lg:from-[#0B0C0F]/20 lg:via-transparent lg:to-[#0B0C0F]"
          aria-hidden="true"
        />

        {/* Mobile Top Title Header — First Display Page Name */}
        <div className="lg:hidden absolute top-0 left-0 right-0 px-5 pt-5">
          <h1 className="font-display text-[42px] sm:text-[48px] font-semibold leading-none tracking-tight text-[#F5F2EE] drop-shadow">
            faceglow
          </h1>
          <p className="mt-1.5 text-xs text-[#E4DFD8]">
            Photo · Video · Makeup Studio
          </p>
        </div>

        {/* Quiet model caption on bottom-left on desktop */}
        <div className="hidden lg:block absolute bottom-8 left-8">
          <div className="font-display text-2xl font-medium text-[#F5F2EE]">
            {selectedModel.name}
          </div>
          <div className="text-xs text-[#D8D4CE]/85">{selectedModel.caption}</div>
        </div>
      </div>

      {/* Controls Column (Desktop right panel / Mobile bottom overlay dock) */}
      <div className="relative z-10 w-full max-w-full lg:w-[460px] xl:w-[500px] shrink-0 bg-[#0B0C0F] lg:border-l lg:border-white/[0.08] flex flex-col justify-between px-4 sm:px-8 lg:px-10 py-4 sm:py-5 lg:py-10 -mt-10 lg:mt-0 rounded-t-3xl lg:rounded-none">
        {/* Desktop Title Zone */}
        <div className="hidden lg:block">
          <h1 className="font-display text-[56px] font-semibold leading-[1.02] tracking-tight text-[#F5F2EE] text-balance">
            faceglow
          </h1>
          <p className="mt-3 text-sm text-[#A8A39C] leading-relaxed max-w-sm">
            Professional AI face beauty, makeup artistry, hair colour, contact lenses, and real-time video retouching.
          </p>
        </div>

        {/* Model Selector & Launch Actions */}
        <div className="space-y-4 sm:space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-[#B8B3AC]">
                Studio Models
              </span>
              <span className="text-xs text-[#E8B4A0] lg:hidden">
                {selectedModel.name} · {selectedModel.caption}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {STUDIO_MODELS.map((model) => {
                const active = model.id === selectedModel.id;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => onSelectModel(model)}
                    className="group flex flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-[#E8B4A0] rounded-xl"
                  >
                    <div
                      className={`w-full aspect-[3/4] rounded-xl overflow-hidden transition-all duration-150 ${
                        active
                          ? 'ring-2 ring-[#E8B4A0] ring-offset-2 ring-offset-[#0B0C0F]'
                          : 'ring-1 ring-white/15 opacity-85 group-hover:opacity-100'
                      }`}
                    >
                      <img
                        src={model.src}
                        alt={model.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <span
                      className={`mt-1 text-[11px] sm:text-xs font-medium transition-colors ${
                        active ? 'text-[#E8B4A0]' : 'text-[#C8C3BC] group-hover:text-white'
                      }`}
                    >
                      {model.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Launch Button */}
          <button
            type="button"
            onClick={onOpenPhotoStudio}
            className="w-full min-h-[48px] px-5 rounded-xl bg-[#E8B4A0] text-[#0B0C0F] text-sm font-semibold hover:bg-[#f1c6b6] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            <ImageIcon className="w-4 h-4" />
            <span>Open faceglow</span>
          </button>

          {/* Secondary Mode Launch Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={onImportPhoto}
              className="min-h-[42px] px-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-[#F5F2EE] hover:bg-white/[0.11] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#E8B4A0]" />
              <span>Import Photo</span>
            </button>
            <button
              type="button"
              onClick={onImportVideo}
              className="min-h-[42px] px-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-[#F5F2EE] hover:bg-white/[0.11] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Film className="w-3.5 h-3.5 text-[#E8B4A0]" />
              <span>Import Video</span>
            </button>
            <button
              type="button"
              onClick={onOpenVideoStudio}
              className="min-h-[42px] px-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-[#F5F2EE] hover:bg-white/[0.11] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Film className="w-3.5 h-3.5 text-[#E8B4A0]" />
              <span>Video Studio</span>
            </button>
            <button
              type="button"
              onClick={onOpenCamera}
              className="min-h-[42px] px-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-[#F5F2EE] hover:bg-white/[0.11] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5 text-[#E8B4A0]" />
              <span>Camera</span>
            </button>
          </div>

          <a
            href="/faceglow-android-studio.zip"
            download="faceglow-android-studio.zip"
            className="w-full min-h-[42px] px-4 rounded-xl bg-white/[0.04] border border-white/[0.1] text-xs font-medium text-[#D8D4CE] hover:bg-white/[0.09] hover:text-white transition-colors flex items-center justify-center gap-2"
          >
            <Download className="w-3.5 h-3.5 text-[#E8B4A0]" />
            <span>Download faceglow Android Studio Project (.zip)</span>
          </a>
        </div>
      </div>
    </div>
  );
};
