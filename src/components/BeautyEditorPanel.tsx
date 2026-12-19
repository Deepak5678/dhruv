import React from 'react';
import {
  COMPLEXION_TONES,
  EYEBROW_COLORS,
  EYELINER_COLORS,
  EYELINER_STYLES,
  EYESHADOW_COLORS,
  EYESHADOW_PALETTES,
  HAIR_COLORS,
  HAIRSTYLES,
  LENS_COLORS,
  LENS_STYLES,
  LIPSTICK_COLORS,
  LIPSTICK_FINISHES,
  MASCARA_COLORS,
} from '../data/beautyCatalog';
import { BeautySettings, BeautyTabId } from '../types/beauty';
import {
  ColorSwatchPicker,
  FeatureSliderRow,
  HairstylePreviewSvg,
  MasterToolHeader,
  PlainSliderRow,
  SegmentedOptions,
} from './StudioControls';

interface BeautyEditorPanelProps {
  activeTab: BeautyTabId;
  settings: BeautySettings;
  onUpdate: (updater: (prev: BeautySettings) => BeautySettings) => void;
}

export const BeautyEditorPanel: React.FC<BeautyEditorPanelProps> = ({
  activeTab,
  settings,
  onUpdate,
}) => {
  switch (activeTab) {
    case 'skin':
      return (
        <div>
          <MasterToolHeader
            title="Skin Tone & Brightness"
            subtitle="Seamlessly blended across face, neck, and décolletage"
          />
          <FeatureSliderRow
            label="Skin Brightness"
            enabled={settings.skin.brightness.enabled}
            value={settings.skin.brightness.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({ ...s, skin: { ...s.skin, brightness: { ...s.skin.brightness, enabled } } }))
            }
            onChange={(value) =>
              onUpdate((s) => ({ ...s, skin: { ...s.skin, brightness: { ...s.skin.brightness, value } } }))
            }
          />
          <FeatureSliderRow
            label="Natural Whitening"
            enabled={settings.skin.whitening.enabled}
            value={settings.skin.whitening.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({ ...s, skin: { ...s.skin, whitening: { ...s.skin.whitening, enabled } } }))
            }
            onChange={(value) =>
              onUpdate((s) => ({ ...s, skin: { ...s.skin, whitening: { ...s.skin.whitening, value } } }))
            }
          />
          <FeatureSliderRow
            label="Skin Tone (Cool / Warm)"
            enabled={settings.skin.tone.enabled}
            value={settings.skin.tone.value}
            bipolar
            onToggle={(enabled) =>
              onUpdate((s) => ({ ...s, skin: { ...s.skin, tone: { ...s.skin.tone, enabled } } }))
            }
            onChange={(value) =>
              onUpdate((s) => ({ ...s, skin: { ...s.skin, tone: { ...s.skin.tone, value } } }))
            }
          />
          {settings.skin.tone.enabled && (
            <PlainSliderRow
              label="Tone Adjustment Strength"
              value={settings.skin.toneStrength}
              onChange={(toneStrength) =>
                onUpdate((s) => ({ ...s, skin: { ...s.skin, toneStrength } }))
              }
            />
          )}
          <FeatureSliderRow
            label="Face Shine Control"
            enabled={settings.skin.faceShineControl.enabled}
            value={settings.skin.faceShineControl.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                skin: { ...s.skin, faceShineControl: { ...s.skin.faceShineControl, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                skin: { ...s.skin, faceShineControl: { ...s.skin.faceShineControl, value } },
              }))
            }
          />
        </div>
      );

    case 'glow':
      return (
        <div>
          <MasterToolHeader
            title="Facial Glow & Texture"
            subtitle="Luminous skin radiance across face, neck, and upper chest"
          />
          <FeatureSliderRow
            label="Facial Glow"
            enabled={settings.glow.facialGlow.enabled}
            value={settings.glow.facialGlow.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({ ...s, glow: { ...s.glow, facialGlow: { ...s.glow.facialGlow, enabled } } }))
            }
            onChange={(value) =>
              onUpdate((s) => ({ ...s, glow: { ...s.glow, facialGlow: { ...s.glow.facialGlow, value } } }))
            }
          />
          <FeatureSliderRow
            label="Natural Skin Retouching"
            enabled={settings.glow.naturalRetouch.enabled}
            value={settings.glow.naturalRetouch.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                glow: { ...s.glow, naturalRetouch: { ...s.glow.naturalRetouch, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                glow: { ...s.glow, naturalRetouch: { ...s.glow.naturalRetouch, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Skin Texture Enhancement"
            enabled={settings.glow.skinTexture.enabled}
            value={settings.glow.skinTexture.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                glow: { ...s.glow, skinTexture: { ...s.glow.skinTexture, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                glow: { ...s.glow, skinTexture: { ...s.glow.skinTexture, value } },
              }))
            }
          />
        </div>
      );

    case 'freckles':
      return (
        <div>
          <MasterToolHeader
            title="Freckles & Blemish Care"
            subtitle="Targeted skin clarity preserving natural pores"
          />
          <FeatureSliderRow
            label="Freckles Removal"
            enabled={settings.freckles.frecklesRemoval.enabled}
            value={settings.freckles.frecklesRemoval.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                freckles: { ...s.freckles, frecklesRemoval: { ...s.freckles.frecklesRemoval, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                freckles: { ...s.freckles, frecklesRemoval: { ...s.freckles.frecklesRemoval, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Blemish Removal"
            enabled={settings.freckles.blemishRemoval.enabled}
            value={settings.freckles.blemishRemoval.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                freckles: { ...s.freckles, blemishRemoval: { ...s.freckles.blemishRemoval, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                freckles: { ...s.freckles, blemishRemoval: { ...s.freckles.blemishRemoval, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Acne & Pimple Removal"
            enabled={settings.freckles.acneRemoval.enabled}
            value={settings.freckles.acneRemoval.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                freckles: { ...s.freckles, acneRemoval: { ...s.freckles.acneRemoval, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                freckles: { ...s.freckles, acneRemoval: { ...s.freckles.acneRemoval, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Dark Spot Removal"
            enabled={settings.freckles.darkSpotRemoval.enabled}
            value={settings.freckles.darkSpotRemoval.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                freckles: { ...s.freckles, darkSpotRemoval: { ...s.freckles.darkSpotRemoval, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                freckles: { ...s.freckles, darkSpotRemoval: { ...s.freckles.darkSpotRemoval, value } },
              }))
            }
          />
        </div>
      );

    case 'smooth':
      return (
        <div>
          <MasterToolHeader
            title="Smooth & Line Retouch"
            subtitle="Frequency-separated smoothing for face, neck & under-eyes"
          />
          <FeatureSliderRow
            label="Skin Smoothness"
            enabled={settings.smooth.skinSmoothness.enabled}
            value={settings.smooth.skinSmoothness.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                smooth: { ...s.smooth, skinSmoothness: { ...s.smooth.skinSmoothness, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                smooth: { ...s.smooth, skinSmoothness: { ...s.smooth.skinSmoothness, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Wrinkle Reduction"
            enabled={settings.smooth.wrinkleReduction.enabled}
            value={settings.smooth.wrinkleReduction.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                smooth: { ...s.smooth, wrinkleReduction: { ...s.smooth.wrinkleReduction, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                smooth: { ...s.smooth, wrinkleReduction: { ...s.smooth.wrinkleReduction, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Fine-Line Reduction"
            enabled={settings.smooth.fineLineReduction.enabled}
            value={settings.smooth.fineLineReduction.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                smooth: { ...s.smooth, fineLineReduction: { ...s.smooth.fineLineReduction, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                smooth: { ...s.smooth, fineLineReduction: { ...s.smooth.fineLineReduction, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Under-Eye Dark Circle Removal"
            enabled={settings.smooth.underEyeRemoval.enabled}
            value={settings.smooth.underEyeRemoval.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                smooth: { ...s.smooth, underEyeRemoval: { ...s.smooth.underEyeRemoval, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                smooth: { ...s.smooth, underEyeRemoval: { ...s.smooth.underEyeRemoval, value } },
              }))
            }
          />
        </div>
      );

    case 'complexion':
      return (
        <div>
          <MasterToolHeader
            title="Skin Complexion"
            subtitle="Balanced skin tone across face, neck, and chest"
            enabled={settings.complexion.enabled}
            onToggle={(enabled) =>
              onUpdate((s) => ({ ...s, complexion: { ...s.complexion, enabled } }))
            }
          />
          <ColorSwatchPicker
            label="Complexion Shade"
            colors={COMPLEXION_TONES}
            selectedColor={settings.complexion.toneColor}
            onSelect={(toneColor, toneName) =>
              onUpdate((s) => ({
                ...s,
                complexion: { ...s.complexion, enabled: true, toneColor, toneName },
              }))
            }
          />
          <PlainSliderRow
            label="Complexion Intensity"
            value={settings.complexion.intensity}
            onChange={(intensity) =>
              onUpdate((s) => ({
                ...s,
                complexion: { ...s.complexion, enabled: true, intensity },
              }))
            }
          />
        </div>
      );

    case 'lipstick':
      return (
        <div>
          <MasterToolHeader
            title="Lipstick & Lip Studio"
            subtitle="Lip-tracked colour with teeth exclusion"
            enabled={settings.lipstick.enabled}
            onToggle={(enabled) =>
              onUpdate((s) => ({ ...s, lipstick: { ...s.lipstick, enabled } }))
            }
          />
          <ColorSwatchPicker
            label="Lip Colour"
            colors={LIPSTICK_COLORS}
            selectedColor={settings.lipstick.color}
            onSelect={(color, colorName) =>
              onUpdate((s) => ({
                ...s,
                lipstick: { ...s.lipstick, enabled: true, color, colorName },
              }))
            }
          />
          <SegmentedOptions
            label="Finish"
            options={LIPSTICK_FINISHES}
            value={settings.lipstick.finish}
            onChange={(finish) =>
              onUpdate((s) => ({
                ...s,
                lipstick: { ...s.lipstick, enabled: true, finish },
              }))
            }
          />
          <PlainSliderRow
            label="Lip Colour Intensity"
            value={settings.lipstick.intensity}
            onChange={(intensity) =>
              onUpdate((s) => ({
                ...s,
                lipstick: { ...s.lipstick, enabled: true, intensity },
              }))
            }
          />
          <FeatureSliderRow
            label="Lip Brightness"
            enabled={settings.lipstick.brightness.enabled}
            value={settings.lipstick.brightness.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                lipstick: { ...s.lipstick, brightness: { ...s.lipstick.brightness, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                lipstick: { ...s.lipstick, brightness: { ...s.lipstick.brightness, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Lip Smoothness"
            enabled={settings.lipstick.smoothness.enabled}
            value={settings.lipstick.smoothness.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                lipstick: { ...s.lipstick, smoothness: { ...s.lipstick.smoothness, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                lipstick: { ...s.lipstick, smoothness: { ...s.lipstick.smoothness, value } },
              }))
            }
          />
        </div>
      );

    case 'lipSize':
      return (
        <div>
          <MasterToolHeader
            title="Lip Size & Contour"
            subtitle="Natural lip proportion & fullness shaping"
          />
          <FeatureSliderRow
            label="Lip Size Adjustment"
            enabled={settings.lipSize.overallSize.enabled}
            value={settings.lipSize.overallSize.value}
            bipolar
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                lipSize: { ...s.lipSize, overallSize: { ...s.lipSize.overallSize, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                lipSize: { ...s.lipSize, overallSize: { ...s.lipSize.overallSize, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Upper Lip Adjustment"
            enabled={settings.lipSize.upperLip.enabled}
            value={settings.lipSize.upperLip.value}
            bipolar
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                lipSize: { ...s.lipSize, upperLip: { ...s.lipSize.upperLip, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                lipSize: { ...s.lipSize, upperLip: { ...s.lipSize.upperLip, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Lower Lip Adjustment"
            enabled={settings.lipSize.lowerLip.enabled}
            value={settings.lipSize.lowerLip.value}
            bipolar
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                lipSize: { ...s.lipSize, lowerLip: { ...s.lipSize.lowerLip, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                lipSize: { ...s.lipSize, lowerLip: { ...s.lipSize.lowerLip, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Lip Fullness"
            enabled={settings.lipSize.fullness.enabled}
            value={settings.lipSize.fullness.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                lipSize: { ...s.lipSize, fullness: { ...s.lipSize.fullness, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                lipSize: { ...s.lipSize, fullness: { ...s.lipSize.fullness, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Lip Shape (Cupid's Bow)"
            enabled={settings.lipSize.shape.enabled}
            value={settings.lipSize.shape.value}
            bipolar
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                lipSize: { ...s.lipSize, shape: { ...s.lipSize.shape, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                lipSize: { ...s.lipSize, shape: { ...s.lipSize.shape, value } },
              }))
            }
          />
        </div>
      );

    case 'eyeliner':
      return (
        <div>
          <MasterToolHeader
            title="Eyeliner Studio"
            subtitle="Precision eyelid tracking with wing & tightline styles"
            enabled={settings.eyeliner.enabled}
            onToggle={(enabled) =>
              onUpdate((s) => ({ ...s, eyeliner: { ...s.eyeliner, enabled } }))
            }
          />
          <SegmentedOptions
            label="Eyeliner Style"
            options={EYELINER_STYLES}
            value={settings.eyeliner.style}
            onChange={(style) =>
              onUpdate((s) => ({
                ...s,
                eyeliner: { ...s.eyeliner, enabled: true, style },
              }))
            }
          />
          <ColorSwatchPicker
            label="Eyeliner Colour"
            colors={EYELINER_COLORS}
            selectedColor={settings.eyeliner.color}
            onSelect={(color) =>
              onUpdate((s) => ({
                ...s,
                eyeliner: { ...s.eyeliner, enabled: true, color },
              }))
            }
          />
          <PlainSliderRow
            label="Eyeliner Thickness"
            value={settings.eyeliner.thickness}
            onChange={(thickness) =>
              onUpdate((s) => ({
                ...s,
                eyeliner: { ...s.eyeliner, enabled: true, thickness },
              }))
            }
          />
          <PlainSliderRow
            label="Eyeliner Intensity"
            value={settings.eyeliner.intensity}
            onChange={(intensity) =>
              onUpdate((s) => ({
                ...s,
                eyeliner: { ...s.eyeliner, enabled: true, intensity },
              }))
            }
          />
          <FeatureSliderRow
            label="Under-Eye Makeup"
            enabled={settings.eyeliner.underEyeMakeup.enabled}
            value={settings.eyeliner.underEyeMakeup.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                eyeliner: {
                  ...s.eyeliner,
                  underEyeMakeup: { ...s.eyeliner.underEyeMakeup, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                eyeliner: {
                  ...s.eyeliner,
                  underEyeMakeup: { ...s.eyeliner.underEyeMakeup, value },
                },
              }))
            }
          />
        </div>
      );

    case 'eyeshadow':
      return (
        <div>
          <MasterToolHeader
            title="Eyeshadow & Brows"
            subtitle="Upper/lower lids, eye brightness, shape & brow styling"
            enabled={settings.eyeshadow.enabled}
            onToggle={(enabled) =>
              onUpdate((s) => ({ ...s, eyeshadow: { ...s.eyeshadow, enabled } }))
            }
          />
          <SegmentedOptions
            label="Eyeshadow Palette"
            options={EYESHADOW_PALETTES.map((p) => ({ id: p.id, label: p.label }))}
            value={settings.eyeshadow.palette}
            onChange={(palette) => {
              const found = EYESHADOW_PALETTES.find((p) => p.id === palette);
              onUpdate((s) => ({
                ...s,
                eyeshadow: {
                  ...s.eyeshadow,
                  enabled: true,
                  palette,
                  color: found?.primary ?? s.eyeshadow.color,
                  secondaryColor: found?.secondary ?? s.eyeshadow.secondaryColor,
                },
              }));
            }}
          />
          <ColorSwatchPicker
            label="Eyeshadow Colour"
            colors={EYESHADOW_COLORS}
            selectedColor={settings.eyeshadow.color}
            onSelect={(color) =>
              onUpdate((s) => ({
                ...s,
                eyeshadow: { ...s.eyeshadow, enabled: true, color },
              }))
            }
          />
          <PlainSliderRow
            label="Eyeshadow Intensity"
            value={settings.eyeshadow.intensity}
            onChange={(intensity) =>
              onUpdate((s) => ({
                ...s,
                eyeshadow: { ...s.eyeshadow, enabled: true, intensity },
              }))
            }
          />
          <PlainSliderRow
            label="Eyeshadow Blending"
            value={settings.eyeshadow.blending}
            onChange={(blending) =>
              onUpdate((s) => ({
                ...s,
                eyeshadow: { ...s.eyeshadow, enabled: true, blending },
              }))
            }
          />
          <FeatureSliderRow
            label="Upper Eyelid Shadow"
            enabled={settings.eyeshadow.upperEyelid.enabled}
            value={settings.eyeshadow.upperEyelid.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                eyeshadow: {
                  ...s.eyeshadow,
                  upperEyelid: { ...s.eyeshadow.upperEyelid, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                eyeshadow: {
                  ...s.eyeshadow,
                  upperEyelid: { ...s.eyeshadow.upperEyelid, value },
                },
              }))
            }
          />
          <FeatureSliderRow
            label="Lower Eyelid Shadow"
            enabled={settings.eyeshadow.lowerEyelid.enabled}
            value={settings.eyeshadow.lowerEyelid.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                eyeshadow: {
                  ...s.eyeshadow,
                  lowerEyelid: { ...s.eyeshadow.lowerEyelid, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                eyeshadow: {
                  ...s.eyeshadow,
                  lowerEyelid: { ...s.eyeshadow.lowerEyelid, value },
                },
              }))
            }
          />
          <FeatureSliderRow
            label="Eye Brightness"
            enabled={settings.eyeshadow.eyeBrightness.enabled}
            value={settings.eyeshadow.eyeBrightness.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                eyeshadow: {
                  ...s.eyeshadow,
                  eyeBrightness: { ...s.eyeshadow.eyeBrightness, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                eyeshadow: {
                  ...s.eyeshadow,
                  eyeBrightness: { ...s.eyeshadow.eyeBrightness, value },
                },
              }))
            }
          />
          <FeatureSliderRow
            label="Eye Shape Enhancement"
            enabled={settings.eyeshadow.eyeShape.enabled}
            value={settings.eyeshadow.eyeShape.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                eyeshadow: {
                  ...s.eyeshadow,
                  eyeShape: { ...s.eyeshadow.eyeShape, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                eyeshadow: {
                  ...s.eyeshadow,
                  eyeShape: { ...s.eyeshadow.eyeShape, value },
                },
              }))
            }
          />
          <div className="pt-3 mt-1 border-t border-white/[0.08]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#F5F2EE]">Eyebrow Styling</span>
              <button
                type="button"
                onClick={() =>
                  onUpdate((s) => ({
                    ...s,
                    eyeshadow: { ...s.eyeshadow, eyebrowEnabled: !s.eyeshadow.eyebrowEnabled },
                  }))
                }
                className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                  settings.eyeshadow.eyebrowEnabled
                    ? 'bg-[#E8B4A0] text-[#0B0C0F]'
                    : 'bg-white/10 text-[#D8D4CE]'
                }`}
              >
                {settings.eyeshadow.eyebrowEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <ColorSwatchPicker
              label="Eyebrow Colour"
              colors={EYEBROW_COLORS}
              selectedColor={settings.eyeshadow.eyebrowColor}
              onSelect={(eyebrowColor) =>
                onUpdate((s) => ({
                  ...s,
                  eyeshadow: { ...s.eyeshadow, eyebrowEnabled: true, eyebrowColor },
                }))
              }
            />
            <PlainSliderRow
              label="Eyebrow Thickness"
              value={settings.eyeshadow.eyebrowThickness}
              onChange={(eyebrowThickness) =>
                onUpdate((s) => ({
                  ...s,
                  eyeshadow: { ...s.eyeshadow, eyebrowEnabled: true, eyebrowThickness },
                }))
              }
            />
            <PlainSliderRow
              label="Eyebrow Arch Shape"
              value={settings.eyeshadow.eyebrowShape}
              bipolar
              onChange={(eyebrowShape) =>
                onUpdate((s) => ({
                  ...s,
                  eyeshadow: { ...s.eyeshadow, eyebrowEnabled: true, eyebrowShape },
                }))
              }
            />
          </div>
        </div>
      );

    case 'mascara':
      return (
        <div>
          <MasterToolHeader
            title="Mascara & Lashes"
            subtitle="Curved lash length, thickness, volume & curl"
            enabled={settings.mascara.enabled}
            onToggle={(enabled) =>
              onUpdate((s) => ({ ...s, mascara: { ...s.mascara, enabled } }))
            }
          />
          <ColorSwatchPicker
            label="Mascara Colour"
            colors={MASCARA_COLORS}
            selectedColor={settings.mascara.color}
            onSelect={(color) =>
              onUpdate((s) => ({
                ...s,
                mascara: { ...s.mascara, enabled: true, color },
              }))
            }
          />
          <PlainSliderRow
            label="Mascara Intensity"
            value={settings.mascara.intensity}
            onChange={(intensity) =>
              onUpdate((s) => ({
                ...s,
                mascara: { ...s.mascara, enabled: true, intensity },
              }))
            }
          />
          <PlainSliderRow
            label="Eyelash Length"
            value={settings.mascara.length}
            onChange={(length) =>
              onUpdate((s) => ({
                ...s,
                mascara: { ...s.mascara, enabled: true, length },
              }))
            }
          />
          <PlainSliderRow
            label="Eyelash Thickness"
            value={settings.mascara.thickness}
            onChange={(thickness) =>
              onUpdate((s) => ({
                ...s,
                mascara: { ...s.mascara, enabled: true, thickness },
              }))
            }
          />
          <PlainSliderRow
            label="Eyelash Volume"
            value={settings.mascara.volume}
            onChange={(volume) =>
              onUpdate((s) => ({
                ...s,
                mascara: { ...s.mascara, enabled: true, volume },
              }))
            }
          />
          <PlainSliderRow
            label="Curl Effect"
            value={settings.mascara.curl}
            onChange={(curl) =>
              onUpdate((s) => ({
                ...s,
                mascara: { ...s.mascara, enabled: true, curl },
              }))
            }
          />
        </div>
      );

    case 'eyeLens':
      return (
        <div>
          <MasterToolHeader
            title="Contact Lenses"
            subtitle="Iris-tracked lenses with pupil alignment & blink clipping"
            enabled={settings.eyeLens.enabled}
            onToggle={(enabled) =>
              onUpdate((s) => ({ ...s, eyeLens: { ...s.eyeLens, enabled } }))
            }
          />
          <SegmentedOptions
            label="Eye Selection"
            options={[
              { id: 'both', label: 'Both Eyes' },
              { id: 'left', label: 'Left Eye' },
              { id: 'right', label: 'Right Eye' },
            ]}
            value={settings.eyeLens.selection}
            onChange={(selection) =>
              onUpdate((s) => ({
                ...s,
                eyeLens: { ...s.eyeLens, enabled: true, selection },
              }))
            }
          />
          <ColorSwatchPicker
            label={settings.eyeLens.selection === 'right' ? 'Right Eye Colour' : 'Lens Colour'}
            colors={LENS_COLORS}
            selectedColor={
              settings.eyeLens.selection === 'right'
                ? settings.eyeLens.rightColor
                : settings.eyeLens.color
            }
            onSelect={(color, colorName) =>
              onUpdate((s) => ({
                ...s,
                eyeLens: {
                  ...s.eyeLens,
                  enabled: true,
                  ...(s.eyeLens.selection === 'right'
                    ? { rightColor: color }
                    : s.eyeLens.selection === 'left'
                    ? { color, colorName }
                    : { color, rightColor: color, colorName }),
                },
              }))
            }
          />
          <SegmentedOptions
            label="Lens Style"
            options={LENS_STYLES}
            value={settings.eyeLens.style}
            onChange={(style) =>
              onUpdate((s) => ({
                ...s,
                eyeLens: { ...s.eyeLens, enabled: true, style },
              }))
            }
          />
          <PlainSliderRow
            label="Lens Intensity"
            value={settings.eyeLens.intensity}
            onChange={(intensity) =>
              onUpdate((s) => ({
                ...s,
                eyeLens: { ...s.eyeLens, enabled: true, intensity },
              }))
            }
          />
          <PlainSliderRow
            label="Lens Transparency"
            value={settings.eyeLens.transparency}
            onChange={(transparency) =>
              onUpdate((s) => ({
                ...s,
                eyeLens: { ...s.eyeLens, enabled: true, transparency },
              }))
            }
          />
        </div>
      );

    case 'hairColour':
      return (
        <div>
          <MasterToolHeader
            title="Hair Colour Studio"
            subtitle="Strand-aware hair segmentation protecting skin & backdrop"
            enabled={settings.hairColour.enabled}
            onToggle={(enabled) =>
              onUpdate((s) => ({ ...s, hairColour: { ...s.hairColour, enabled } }))
            }
          />
          <ColorSwatchPicker
            label="Primary Hair Shade"
            colors={HAIR_COLORS}
            selectedColor={settings.hairColour.color}
            onSelect={(color, colorName) =>
              onUpdate((s) => ({
                ...s,
                hairColour: { ...s.hairColour, enabled: true, color, colorName },
              }))
            }
          />
          <PlainSliderRow
            label="Hair Colour Intensity"
            value={settings.hairColour.intensity}
            onChange={(intensity) =>
              onUpdate((s) => ({
                ...s,
                hairColour: { ...s.hairColour, enabled: true, intensity },
              }))
            }
          />
          <FeatureSliderRow
            label="Root Colour Adjustment"
            enabled={settings.hairColour.rootAdjustment.enabled}
            value={settings.hairColour.rootAdjustment.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  rootAdjustment: { ...s.hairColour.rootAdjustment, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  rootAdjustment: { ...s.hairColour.rootAdjustment, value },
                },
              }))
            }
          />
          <FeatureSliderRow
            label="Hair Highlights"
            enabled={settings.hairColour.highlight.enabled}
            value={settings.hairColour.highlight.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  highlight: { ...s.hairColour.highlight, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  highlight: { ...s.hairColour.highlight, value },
                },
              }))
            }
          />
          <FeatureSliderRow
            label="Hair Lowlights"
            enabled={settings.hairColour.lowlight.enabled}
            value={settings.hairColour.lowlight.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  lowlight: { ...s.hairColour.lowlight, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  lowlight: { ...s.hairColour.lowlight, value },
                },
              }))
            }
          />
          <FeatureSliderRow
            label="Hair Shine"
            enabled={settings.hairColour.shine.enabled}
            value={settings.hairColour.shine.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  shine: { ...s.hairColour.shine, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  shine: { ...s.hairColour.shine, value },
                },
              }))
            }
          />
          <FeatureSliderRow
            label="Hair Brightness"
            enabled={settings.hairColour.brightness.enabled}
            value={settings.hairColour.brightness.value}
            bipolar
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  brightness: { ...s.hairColour.brightness, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  brightness: { ...s.hairColour.brightness, value },
                },
              }))
            }
          />
          <FeatureSliderRow
            label="Multi-Colour Ombré"
            enabled={settings.hairColour.multiColor.enabled}
            value={settings.hairColour.multiColor.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  multiColor: { ...s.hairColour.multiColor, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                hairColour: {
                  ...s.hairColour,
                  multiColor: { ...s.hairColour.multiColor, value },
                },
              }))
            }
          />
          {settings.hairColour.multiColor.enabled && (
            <ColorSwatchPicker
              label="Tip / Ombré Colour"
              colors={HAIR_COLORS.slice(5)}
              selectedColor={settings.hairColour.secondaryColor}
              onSelect={(secondaryColor) =>
                onUpdate((s) => ({
                  ...s,
                  hairColour: { ...s.hairColour, secondaryColor },
                }))
              }
            />
          )}
        </div>
      );

    case 'hairstyle':
      return (
        <div>
          <MasterToolHeader
            title="AI Hairstyle Changer"
            subtitle="Pose-tracked hairstyles with hairline & colour sync"
            enabled={settings.hairstyle.enabled && settings.hairstyle.styleId !== 'none'}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                hairstyle: {
                  ...s.hairstyle,
                  enabled,
                  styleId:
                    enabled && s.hairstyle.styleId === 'none'
                      ? 'bobCut'
                      : s.hairstyle.styleId,
                },
              }))
            }
          />
          <div className="grid grid-cols-3 gap-2 py-2 border-b border-white/[0.06]">
            {HAIRSTYLES.map((style) => {
              const active =
                settings.hairstyle.styleId === style.id &&
                (style.id === 'none' || settings.hairstyle.enabled);
              const previewColor = settings.hairColour.enabled
                ? settings.hairColour.color
                : style.defaultColor;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() =>
                    onUpdate((s) => ({
                      ...s,
                      hairstyle: {
                        ...s.hairstyle,
                        enabled: style.id !== 'none',
                        styleId: style.id,
                      },
                    }))
                  }
                  className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all ${
                    active
                      ? 'border-[#E8B4A0] bg-[#E8B4A0]/12'
                      : 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07]'
                  }`}
                >
                  <HairstylePreviewSvg styleId={style.id} color={previewColor} />
                  <span className="mt-1 text-[11px] font-medium text-[#F5F2EE] leading-tight truncate w-full">
                    {style.label}
                  </span>
                </button>
              );
            })}
          </div>
          <PlainSliderRow
            label="Hairstyle Size"
            value={settings.hairstyle.size}
            bipolar
            onChange={(size) =>
              onUpdate((s) => ({ ...s, hairstyle: { ...s.hairstyle, size } }))
            }
          />
          <PlainSliderRow
            label="Vertical Position"
            value={settings.hairstyle.offsetY}
            bipolar
            onChange={(offsetY) =>
              onUpdate((s) => ({ ...s, hairstyle: { ...s.hairstyle, offsetY } }))
            }
          />
          <PlainSliderRow
            label="Horizontal Position"
            value={settings.hairstyle.offsetX}
            bipolar
            onChange={(offsetX) =>
              onUpdate((s) => ({ ...s, hairstyle: { ...s.hairstyle, offsetX } }))
            }
          />
          <PlainSliderRow
            label="Blend Opacity"
            value={settings.hairstyle.opacity}
            onChange={(opacity) =>
              onUpdate((s) => ({ ...s, hairstyle: { ...s.hairstyle, opacity } }))
            }
          />
        </div>
      );

    case 'faceShape':
      return (
        <div>
          <MasterToolHeader
            title="Face Shape & Sculpt"
            subtitle="Identity-preserving WebGL mesh refinement"
          />
          <FeatureSliderRow
            label="Face Slimming"
            enabled={settings.faceShape.faceSlimming.enabled}
            value={settings.faceShape.faceSlimming.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, faceSlimming: { ...s.faceShape.faceSlimming, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, faceSlimming: { ...s.faceShape.faceSlimming, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Jawline Enhancement"
            enabled={settings.faceShape.jawline.enabled}
            value={settings.faceShape.jawline.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, jawline: { ...s.faceShape.jawline, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, jawline: { ...s.faceShape.jawline, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Cheekbone Enhancement"
            enabled={settings.faceShape.cheekbone.enabled}
            value={settings.faceShape.cheekbone.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, cheekbone: { ...s.faceShape.cheekbone, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, cheekbone: { ...s.faceShape.cheekbone, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Chin Adjustment"
            enabled={settings.faceShape.chin.enabled}
            value={settings.faceShape.chin.value}
            bipolar
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, chin: { ...s.faceShape.chin, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, chin: { ...s.faceShape.chin, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Nose Width"
            enabled={settings.faceShape.noseWidth.enabled}
            value={settings.faceShape.noseWidth.value}
            bipolar
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, noseWidth: { ...s.faceShape.noseWidth, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, noseWidth: { ...s.faceShape.noseWidth, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Nose Bridge"
            enabled={settings.faceShape.noseBridge.enabled}
            value={settings.faceShape.noseBridge.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, noseBridge: { ...s.faceShape.noseBridge, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, noseBridge: { ...s.faceShape.noseBridge, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Nose Tip"
            enabled={settings.faceShape.noseTip.enabled}
            value={settings.faceShape.noseTip.value}
            bipolar
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, noseTip: { ...s.faceShape.noseTip, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, noseTip: { ...s.faceShape.noseTip, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Forehead Adjustment"
            enabled={settings.faceShape.forehead.enabled}
            value={settings.faceShape.forehead.value}
            bipolar
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, forehead: { ...s.faceShape.forehead, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, forehead: { ...s.faceShape.forehead, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Face Symmetry"
            enabled={settings.faceShape.symmetry.enabled}
            value={settings.faceShape.symmetry.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, symmetry: { ...s.faceShape.symmetry, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                faceShape: { ...s.faceShape, symmetry: { ...s.faceShape.symmetry, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Cheek Enhancement"
            enabled={settings.faceShape.cheekEnhancement.enabled}
            value={settings.faceShape.cheekEnhancement.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                faceShape: {
                  ...s.faceShape,
                  cheekEnhancement: { ...s.faceShape.cheekEnhancement, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                faceShape: {
                  ...s.faceShape,
                  cheekEnhancement: { ...s.faceShape.cheekEnhancement, value },
                },
              }))
            }
          />
          <FeatureSliderRow
            label="Smile Enhancement"
            enabled={settings.faceShape.smileEnhancement.enabled}
            value={settings.faceShape.smileEnhancement.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                faceShape: {
                  ...s.faceShape,
                  smileEnhancement: { ...s.faceShape.smileEnhancement, enabled },
                },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                faceShape: {
                  ...s.faceShape,
                  smileEnhancement: { ...s.faceShape.smileEnhancement, value },
                },
              }))
            }
          />
        </div>
      );

    case 'teeth':
      return (
        <div>
          <MasterToolHeader
            title="Teeth Whitening"
            subtitle="Selective enamel whitening inside open smile"
          />
          <FeatureSliderRow
            label="Teeth Whitening"
            enabled={settings.teeth.whitening.enabled}
            value={settings.teeth.whitening.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                teeth: { ...s.teeth, whitening: { ...s.teeth.whitening, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                teeth: { ...s.teeth, whitening: { ...s.teeth.whitening, value } },
              }))
            }
          />
          <FeatureSliderRow
            label="Teeth Brightness"
            enabled={settings.teeth.brightness.enabled}
            value={settings.teeth.brightness.value}
            onToggle={(enabled) =>
              onUpdate((s) => ({
                ...s,
                teeth: { ...s.teeth, brightness: { ...s.teeth.brightness, enabled } },
              }))
            }
            onChange={(value) =>
              onUpdate((s) => ({
                ...s,
                teeth: { ...s.teeth, brightness: { ...s.teeth.brightness, value } },
              }))
            }
          />
        </div>
      );
  }
};
