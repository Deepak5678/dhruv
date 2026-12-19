export type BeautyTabId =
  | 'skin'
  | 'glow'
  | 'freckles'
  | 'smooth'
  | 'complexion'
  | 'lipstick'
  | 'lipSize'
  | 'eyeliner'
  | 'eyeshadow'
  | 'mascara'
  | 'eyeLens'
  | 'hairColour'
  | 'hairstyle'
  | 'faceShape'
  | 'teeth';

export type MediaMode = 'photo' | 'video' | 'camera';

export interface ToggleSliderControl {
  enabled: boolean;
  value: number; // 0 to 100
}

export type LipstickFinish =
  | 'matte'
  | 'glossy'
  | 'satin'
  | 'metallic'
  | 'tint'
  | 'gloss';

export type EyelinerStyle =
  | 'natural'
  | 'thin'
  | 'thick'
  | 'winged'
  | 'catEye';

export type EyeshadowPalette =
  | 'natural'
  | 'smoky'
  | 'glitter'
  | 'metallic'
  | 'party';

export type LensStyle = 'natural' | 'limbal' | 'starburst' | 'shimmer';

export type EyeSelection = 'both' | 'left' | 'right';

export type HairstyleId =
  | 'none'
  | 'longStraight'
  | 'shortPixie'
  | 'bobCut'
  | 'layered'
  | 'curly'
  | 'wavy'
  | 'ponytail'
  | 'bun'
  | 'bangs'
  | 'shoulderLob'
  | 'longFlowing';

export interface BeautySettings {
  // 1. Facial Beauty & Skin Enhancement (applies to face, neck, and uncovered chest)
  skin: {
    brightness: ToggleSliderControl;
    whitening: ToggleSliderControl;
    tone: ToggleSliderControl; // 50 = neutral, <50 cool, >50 warm
    toneStrength: number; // 0-100
    faceShineControl: ToggleSliderControl; // Matte / dewy balance
  };

  glow: {
    facialGlow: ToggleSliderControl;
    naturalRetouch: ToggleSliderControl;
    skinTexture: ToggleSliderControl;
  };

  freckles: {
    frecklesRemoval: ToggleSliderControl;
    blemishRemoval: ToggleSliderControl;
    acneRemoval: ToggleSliderControl;
    darkSpotRemoval: ToggleSliderControl;
  };

  smooth: {
    skinSmoothness: ToggleSliderControl;
    wrinkleReduction: ToggleSliderControl;
    fineLineReduction: ToggleSliderControl;
    underEyeRemoval: ToggleSliderControl;
  };

  complexion: {
    enabled: boolean;
    intensity: number;
    toneColor: string;
    toneName: string;
  };

  // 2. Lipstick & Lip Beauty Studio
  lipstick: {
    enabled: boolean;
    color: string;
    colorName: string;
    intensity: number;
    finish: LipstickFinish;
    brightness: ToggleSliderControl;
    smoothness: ToggleSliderControl;
  };

  lipSize: {
    overallSize: ToggleSliderControl; // 50 = neutral
    upperLip: ToggleSliderControl; // 50 = neutral
    lowerLip: ToggleSliderControl; // 50 = neutral
    fullness: ToggleSliderControl;
    shape: ToggleSliderControl;
  };

  // 3. Eye Makeup Studio
  eyeliner: {
    enabled: boolean;
    style: EyelinerStyle;
    color: string;
    thickness: number;
    intensity: number;
    underEyeMakeup: ToggleSliderControl;
  };

  eyeshadow: {
    enabled: boolean;
    palette: EyeshadowPalette;
    color: string;
    secondaryColor: string;
    intensity: number;
    blending: number;
    upperEyelid: ToggleSliderControl;
    lowerEyelid: ToggleSliderControl;
    eyeBrightness: ToggleSliderControl;
    eyeShape: ToggleSliderControl;
    eyebrowColor: string;
    eyebrowEnabled: boolean;
    eyebrowThickness: number;
    eyebrowShape: number;
  };

  mascara: {
    enabled: boolean;
    color: string;
    intensity: number;
    length: number;
    thickness: number;
    volume: number;
    curl: number;
  };

  // 4. Contact Lenses & Eye Colour
  eyeLens: {
    enabled: boolean;
    selection: EyeSelection;
    color: string;
    rightColor: string;
    colorName: string;
    style: LensStyle;
    transparency: number; // 0-100
    intensity: number; // 0-100
  };

  // 5. Hair Colour Studio
  hairColour: {
    enabled: boolean;
    color: string;
    colorName: string;
    intensity: number;
    rootAdjustment: ToggleSliderControl;
    rootColor: string;
    highlight: ToggleSliderControl;
    lowlight: ToggleSliderControl;
    shine: ToggleSliderControl;
    brightness: ToggleSliderControl;
    multiColor: ToggleSliderControl;
    secondaryColor: string;
  };

  // 6. AI Hairstyle Changer
  hairstyle: {
    enabled: boolean;
    styleId: HairstyleId;
    size: number; // 50 = 1.0x
    offsetY: number; // 50 = 0
    offsetX: number; // 50 = 0
    opacity: number; // 0-100
  };

  // 7. Face Shape & Facial Features
  faceShape: {
    faceSlimming: ToggleSliderControl;
    jawline: ToggleSliderControl;
    cheekbone: ToggleSliderControl;
    chin: ToggleSliderControl; // 50 = neutral
    noseWidth: ToggleSliderControl; // 50 = neutral
    noseBridge: ToggleSliderControl;
    noseTip: ToggleSliderControl; // 50 = neutral
    forehead: ToggleSliderControl; // 50 = neutral
    symmetry: ToggleSliderControl;
    cheekEnhancement: ToggleSliderControl;
    smileEnhancement: ToggleSliderControl;
  };

  // Teeth
  teeth: {
    whitening: ToggleSliderControl;
    brightness: ToggleSliderControl;
  };
}

export interface StudioModel {
  id: string;
  name: string;
  caption: string;
  src: string;
}

export interface ExportConfig {
  resolution: 'original' | 'hd' | 'fhd' | '4k';
  format: 'png' | 'jpg' | 'webm';
  includeWatermark: boolean;
}

export const DEFAULT_BEAUTY_SETTINGS: BeautySettings = {
  skin: {
    brightness: { enabled: false, value: 35 },
    whitening: { enabled: false, value: 30 },
    tone: { enabled: false, value: 55 },
    toneStrength: 35,
    faceShineControl: { enabled: false, value: 45 },
  },
  glow: {
    facialGlow: { enabled: false, value: 40 },
    naturalRetouch: { enabled: false, value: 35 },
    skinTexture: { enabled: false, value: 40 },
  },
  freckles: {
    frecklesRemoval: { enabled: false, value: 65 },
    blemishRemoval: { enabled: false, value: 60 },
    acneRemoval: { enabled: false, value: 65 },
    darkSpotRemoval: { enabled: false, value: 55 },
  },
  smooth: {
    skinSmoothness: { enabled: false, value: 45 },
    wrinkleReduction: { enabled: false, value: 50 },
    fineLineReduction: { enabled: false, value: 45 },
    underEyeRemoval: { enabled: false, value: 55 },
  },
  complexion: {
    enabled: false,
    intensity: 40,
    toneColor: '#E5B99E',
    toneName: 'Warm Ivory',
  },
  lipstick: {
    enabled: false,
    color: '#B81D3A',
    colorName: 'Velvet Red',
    intensity: 55,
    finish: 'satin',
    brightness: { enabled: false, value: 25 },
    smoothness: { enabled: false, value: 45 },
  },
  lipSize: {
    overallSize: { enabled: false, value: 58 },
    upperLip: { enabled: false, value: 55 },
    lowerLip: { enabled: false, value: 58 },
    fullness: { enabled: false, value: 45 },
    shape: { enabled: false, value: 55 },
  },
  eyeliner: {
    enabled: false,
    style: 'winged',
    color: '#141418',
    thickness: 45,
    intensity: 75,
    underEyeMakeup: { enabled: false, value: 30 },
  },
  eyeshadow: {
    enabled: false,
    palette: 'natural',
    color: '#9E6856',
    secondaryColor: '#D9A790',
    intensity: 50,
    blending: 70,
    upperEyelid: { enabled: true, value: 60 },
    lowerEyelid: { enabled: false, value: 30 },
    eyeBrightness: { enabled: false, value: 40 },
    eyeShape: { enabled: false, value: 35 },
    eyebrowColor: '#2B1F1B',
    eyebrowEnabled: false,
    eyebrowThickness: 45,
    eyebrowShape: 55,
  },
  mascara: {
    enabled: false,
    color: '#111114',
    intensity: 70,
    length: 55,
    thickness: 45,
    volume: 55,
    curl: 60,
  },
  eyeLens: {
    enabled: false,
    selection: 'both',
    color: '#3B7EA1',
    rightColor: '#3B7EA1',
    colorName: 'Ocean Blue',
    style: 'natural',
    transparency: 35,
    intensity: 70,
  },
  hairColour: {
    enabled: false,
    color: '#7A2535',
    colorName: 'Burgundy',
    intensity: 65,
    rootAdjustment: { enabled: false, value: 40 },
    rootColor: '#1E1614',
    highlight: { enabled: false, value: 35 },
    lowlight: { enabled: false, value: 30 },
    shine: { enabled: false, value: 45 },
    brightness: { enabled: false, value: 50 },
    multiColor: { enabled: false, value: 50 },
    secondaryColor: '#D4846A',
  },
  hairstyle: {
    enabled: false,
    styleId: 'none',
    size: 50,
    offsetY: 50,
    offsetX: 50,
    opacity: 92,
  },
  faceShape: {
    faceSlimming: { enabled: false, value: 35 },
    jawline: { enabled: false, value: 35 },
    cheekbone: { enabled: false, value: 30 },
    chin: { enabled: false, value: 50 },
    noseWidth: { enabled: false, value: 42 },
    noseBridge: { enabled: false, value: 35 },
    noseTip: { enabled: false, value: 48 },
    forehead: { enabled: false, value: 50 },
    symmetry: { enabled: false, value: 40 },
    cheekEnhancement: { enabled: false, value: 35 },
    smileEnhancement: { enabled: false, value: 30 },
  },
  teeth: {
    whitening: { enabled: false, value: 60 },
    brightness: { enabled: false, value: 45 },
  },
};
