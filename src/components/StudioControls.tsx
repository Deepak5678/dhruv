import React from 'react';
import { Pipette } from 'lucide-react';
import { HairstyleId } from '../types/beauty';

interface FeatureSliderRowProps {
  label: string;
  enabled: boolean;
  value: number;
  bipolar?: boolean; // 50 = 0, displays -50..+50
  onToggle: (enabled: boolean) => void;
  onChange: (value: number) => void;
}

export const FeatureSliderRow: React.FC<FeatureSliderRowProps> = ({
  label,
  enabled,
  value,
  bipolar = false,
  onToggle,
  onChange,
}) => {
  const displayVal = bipolar ? (value - 50 > 0 ? `+${value - 50}` : `${value - 50}`) : `${value}`;

  return (
    <div className="py-2.5 border-b border-white/[0.06] last:border-b-0">
      <div className="flex items-center justify-between gap-3 mb-1">
        <span className="text-[13px] font-medium text-[#F5F2EE] truncate">
          {label}
        </span>
        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`font-mono-num text-xs w-8 text-right ${
              enabled ? 'text-[#E8B4A0]' : 'text-[#8D8A86]'
            }`}
          >
            {displayVal}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label={`Toggle ${label}`}
            onClick={() => onToggle(!enabled)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8B4A0] ${
              enabled ? 'bg-[#E8B4A0]' : 'bg-white/15'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-[#0B0C0F] shadow-sm transition-transform duration-200 ${
                enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          aria-label={`${label} intensity`}
          onChange={(e) => {
            const next = Number(e.target.value);
            if (!enabled) onToggle(true);
            onChange(next);
          }}
          className="studio-slider"
        />
      </div>
    </div>
  );
};

interface PlainSliderRowProps {
  label: string;
  value: number;
  bipolar?: boolean;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}

export const PlainSliderRow: React.FC<PlainSliderRowProps> = ({
  label,
  value,
  bipolar = false,
  min = 0,
  max = 100,
  onChange,
}) => {
  const displayVal = bipolar ? (value - 50 > 0 ? `+${value - 50}` : `${value - 50}`) : `${value}`;
  return (
    <div className="py-2 border-b border-white/[0.06] last:border-b-0">
      <div className="flex items-center justify-between gap-3 mb-0.5">
        <span className="text-[13px] font-medium text-[#D8D4CE] truncate">{label}</span>
        <span className="font-mono-num text-xs text-[#E8B4A0]">{displayVal}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-slider"
      />
    </div>
  );
};

interface ColorSwatchPickerProps {
  label: string;
  colors: { name: string; color: string }[];
  selectedColor: string;
  onSelect: (color: string, name: string) => void;
}

export const ColorSwatchPicker: React.FC<ColorSwatchPickerProps> = ({
  label,
  colors,
  selectedColor,
  onSelect,
}) => {
  const isCustom = !colors.some(
    (c) => c.color.toLowerCase() === selectedColor.toLowerCase()
  );

  return (
    <div className="py-2.5 border-b border-white/[0.06]">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12px] font-medium text-[#B8B3AC]">{label}</span>
        <span className="text-[12px] text-[#E8B4A0] truncate max-w-[140px]">
          {colors.find((c) => c.color.toLowerCase() === selectedColor.toLowerCase())?.name ??
            selectedColor.toUpperCase()}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {colors.map((item) => {
          const active = item.color.toLowerCase() === selectedColor.toLowerCase();
          return (
            <button
              key={item.name}
              type="button"
              title={item.name}
              aria-label={item.name}
              onClick={() => onSelect(item.color, item.name)}
              className={`h-9 w-9 rounded-full transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-[#E8B4A0] ${
                active
                  ? 'ring-2 ring-[#E8B4A0] ring-offset-2 ring-offset-[#13151B] scale-105'
                  : 'ring-1 ring-white/20 hover:scale-105'
              }`}
              style={{ backgroundColor: item.color }}
            />
          );
        })}

        <label
          title="Custom Colour"
          className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#1B1E26] transition-transform hover:scale-105 ${
            isCustom ? 'ring-2 ring-[#E8B4A0] ring-offset-2 ring-offset-[#13151B]' : ''
          }`}
          style={isCustom ? { backgroundColor: selectedColor } : undefined}
        >
          <Pipette className="h-4 w-4 text-white drop-shadow" />
          <input
            type="color"
            value={selectedColor}
            aria-label={`Custom ${label}`}
            onChange={(e) => onSelect(e.target.value, 'Custom')}
            className="sr-only"
          />
        </label>
      </div>
    </div>
  );
};

interface SegmentedOptionsProps<T extends string> {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}

export function SegmentedOptions<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedOptionsProps<T>) {
  return (
    <div className="py-2.5 border-b border-white/[0.06]">
      <div className="text-[12px] font-medium text-[#B8B3AC] mb-2">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#E8B4A0] text-[#0B0C0F]'
                  : 'bg-white/[0.06] text-[#D8D4CE] hover:bg-white/[0.12]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const MasterToolHeader: React.FC<{
  title: string;
  subtitle: string;
  enabled?: boolean;
  onToggle?: (next: boolean) => void;
}> = ({ title, subtitle, enabled, onToggle }) => (
  <div className="flex items-center justify-between gap-3 pb-3 mb-2 border-b border-white/[0.08]">
    <div className="min-w-0">
      <h2 className="text-base font-semibold text-[#F5F2EE] truncate">{title}</h2>
      <p className="text-xs text-[#8D8A86] truncate">{subtitle}</p>
    </div>
    {onToggle !== undefined && enabled !== undefined && (
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => onToggle(!enabled)}
        className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
          enabled
            ? 'bg-[#E8B4A0] text-[#0B0C0F]'
            : 'bg-white/[0.08] text-[#D8D4CE] hover:bg-white/[0.14]'
        }`}
      >
        {enabled ? 'ON' : 'OFF'}
      </button>
    )}
  </div>
);

export const HairstylePreviewSvg: React.FC<{ styleId: HairstyleId; color: string }> = ({
  styleId,
  color,
}) => {
  return (
    <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
      {/* Subtle face silhouette */}
      <ellipse cx="32" cy="34" rx="11" ry="14" fill="#2A2D36" />
      <path d="M24 46 C24 54, 40 54, 40 46" fill="#2A2D36" />

      {styleId === 'none' && (
        <circle cx="32" cy="32" r="19" fill="none" stroke="#6E727D" strokeWidth="1.5" strokeDasharray="3 3" />
      )}
      {styleId === 'longStraight' && (
        <path
          d="M15 58 L17 24 C17 11, 47 11, 47 24 L49 58 L41 58 L41 28 C41 20, 23 20, 23 28 L23 58 Z"
          fill={color}
        />
      )}
      {styleId === 'shortPixie' && (
        <path
          d="M19 34 C18 14, 46 14, 45 34 C43 22, 35 19, 32 22 C29 19, 21 22, 19 34 Z"
          fill={color}
        />
      )}
      {styleId === 'bobCut' && (
        <path
          d="M16 44 C15 12, 49 12, 48 44 L42 46 C42 22, 22 22, 22 46 Z"
          fill={color}
        />
      )}
      {styleId === 'layered' && (
        <path
          d="M13 52 C14 12, 50 12, 51 52 L43 50 C44 22, 20 22, 21 50 Z"
          fill={color}
        />
      )}
      {styleId === 'curly' && (
        <path
          d="M14 48 C10 38, 12 12, 32 11 C52 12, 54 38, 50 48 C45 50, 42 44, 42 30 C42 20, 22 20, 22 30 C22 44, 19 50, 14 48 Z"
          fill={color}
        />
      )}
      {styleId === 'wavy' && (
        <path
          d="M14 55 C12 42, 16 12, 32 12 C48 12, 52 42, 50 55 L42 52 C43 22, 21 22, 22 52 Z"
          fill={color}
        />
      )}
      {styleId === 'ponytail' && (
        <>
          <path d="M20 30 C20 14, 44 14, 44 30 C40 20, 24 20, 20 30 Z" fill={color} />
          <path d="M28 16 C16 10, 10 26, 13 48 C17 34, 21 24, 26 20 Z" fill={color} />
        </>
      )}
      {styleId === 'bun' && (
        <>
          <ellipse cx="32" cy="13" rx="9" ry="6" fill={color} />
          <path d="M20 30 C20 15, 44 15, 44 30 C40 21, 24 21, 20 30 Z" fill={color} />
        </>
      )}
      {styleId === 'bangs' && (
        <path
          d="M16 50 C16 12, 48 12, 48 50 L42 50 L42 27 C37 25, 34 22, 32 20 C30 22, 27 25, 22 27 L22 50 Z"
          fill={color}
        />
      )}
      {styleId === 'shoulderLob' && (
        <path
          d="M16 49 C15 12, 49 12, 48 49 L41 48 C41 21, 23 21, 23 48 Z"
          fill={color}
        />
      )}
      {styleId === 'longFlowing' && (
        <path
          d="M12 58 C11 38, 15 11, 32 11 C49 11, 53 38, 52 58 L42 56 C43 21, 21 21, 22 56 Z"
          fill={color}
        />
      )}
    </svg>
  );
};
