import React, { useRef } from 'react';
import {
  Droplets,
  Eraser,
  Eye,
  Feather,
  Heart,
  Palette,
  Paintbrush,
  Scissors,
  ScanFace,
  Smile,
  Sparkles,
  Sun,
  UserCheck,
  Wand2,
  Waves,
} from 'lucide-react';
import { BOTTOM_TOOLBAR_ITEMS } from '../data/beautyCatalog';
import { BeautySettings, BeautyTabId } from '../types/beauty';
import { isTabModified } from '../utils/beautyHelpers';

interface BottomBeautyToolbarProps {
  activeTab: BeautyTabId;
  settings: BeautySettings;
  onSelectTab: (tab: BeautyTabId) => void;
}

const TAB_ICONS: Record<BeautyTabId, React.ComponentType<{ className?: string }>> = {
  skin: Sun,
  glow: Sparkles,
  freckles: Eraser,
  smooth: Feather,
  complexion: UserCheck,
  lipstick: Heart,
  lipSize: Smile,
  eyeliner: Paintbrush,
  eyeshadow: Palette,
  mascara: Waves,
  eyeLens: Eye,
  hairColour: Droplets,
  hairstyle: Scissors,
  faceShape: ScanFace,
  teeth: Wand2,
};

export const BottomBeautyToolbar: React.FC<BottomBeautyToolbarProps> = ({
  activeTab,
  settings,
  onSelectTab,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleSelect = (id: BeautyTabId, e: React.MouseEvent<HTMLButtonElement>) => {
    onSelectTab(id);
    const container = scrollRef.current;
    if (!container) return;
    const btn = e.currentTarget;
    const targetLeft =
      btn.offsetLeft - container.clientWidth / 2 + btn.offsetWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  };

  return (
    <nav
      aria-label="Beauty editing tools"
      className="relative z-30 w-full max-w-full overflow-hidden border-t border-white/[0.08] bg-[#101217]/95 backdrop-blur-xl shrink-0"
    >
      <div
        ref={scrollRef}
        className="flex w-full max-w-full items-center gap-1.5 overflow-x-auto overscroll-x-contain no-scrollbar px-3 py-2"
      >
        {BOTTOM_TOOLBAR_ITEMS.map((item) => {
          const Icon = TAB_ICONS[item.id];
          const isActive = activeTab === item.id;
          const modified = isTabModified(item.id, settings);

          return (
            <button
              key={item.id}
              type="button"
              onClick={(e) => handleSelect(item.id, e)}
              className={`relative flex flex-col items-center justify-center min-w-[68px] min-h-[54px] px-2.5 py-1.5 rounded-xl shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#E8B4A0] ${
                isActive
                  ? 'bg-[#E8B4A0]/16 text-[#E8B4A0]'
                  : 'text-[#B4AFA8] hover:text-[#F5F2EE] hover:bg-white/[0.05]'
              }`}
            >
              <Icon className="w-[19px] h-[19px] mb-1" />
              <span className="text-[11px] font-medium whitespace-nowrap leading-none">
                {item.label}
              </span>
              {modified && (
                <span
                  aria-label="Active effect"
                  className={`mt-1 h-[2px] w-4 rounded-full ${
                    isActive ? 'bg-[#E8B4A0]' : 'bg-[#E8B4A0]/60'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
