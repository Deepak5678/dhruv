import {
  BeautySettings,
  BeautyTabId,
  EyelinerStyle,
  EyeshadowPalette,
  HairstyleId,
  LensStyle,
  LipstickFinish,
  StudioModel,
} from '../types/beauty';

export const STUDIO_MODELS: StudioModel[] = [
  {
    id: 'aanya',
    name: 'Aanya',
    caption: 'Sleek high bun updo',
    src: '/src/assets/images/indian_closeup_aanya_bun_1797739092064.jpg',
  },
  {
    id: 'meera',
    name: 'Meera',
    caption: 'Side-parted waves & smile',
    src: '/src/assets/images/indian_closeup_meera_waves_1797739093597.jpg',
  },
  {
    id: 'ananya',
    name: 'Ananya',
    caption: 'French bob & curtain bangs',
    src: '/src/assets/images/indian_closeup_ananya_bob_1797739092737.jpg',
  },
  {
    id: 'kavya',
    name: 'Kavya',
    caption: 'Defined curly ringlets',
    src: '/src/assets/images/indian_closeup_kavya_curls_1797739093873.jpg',
  },
];

export const BOTTOM_TOOLBAR_ITEMS: { id: BeautyTabId; label: string }[] = [
  { id: 'skin', label: 'Skin' },
  { id: 'glow', label: 'Glow' },
  { id: 'freckles', label: 'Freckles' },
  { id: 'smooth', label: 'Smooth' },
  { id: 'complexion', label: 'Complexion' },
  { id: 'lipstick', label: 'Lipstick' },
  { id: 'lipSize', label: 'Lip Size' },
  { id: 'eyeliner', label: 'Eyeliner' },
  { id: 'eyeshadow', label: 'Eyeshadow' },
  { id: 'mascara', label: 'Mascara' },
  { id: 'eyeLens', label: 'Eye Lens' },
  { id: 'hairColour', label: 'Hair Colour' },
  { id: 'hairstyle', label: 'Hairstyle' },
  { id: 'faceShape', label: 'Face Shape' },
  { id: 'teeth', label: 'Teeth' },
];

export const COMPLEXION_TONES = [
  { name: 'Porcelain', color: '#F3D8C8' },
  { name: 'Warm Ivory', color: '#E5B99E' },
  { name: 'Rosy Fair', color: '#E8B6AE' },
  { name: 'Golden Honey', color: '#D39C74' },
  { name: 'Caramel', color: '#B37850' },
  { name: 'Rich Espresso', color: '#784830' },
];

export const LIPSTICK_COLORS = [
  { name: 'Velvet Red', color: '#B81D3A' },
  { name: 'Rose Pink', color: '#D86485' },
  { name: 'Silk Nude', color: '#B68171' },
  { name: 'Soft Peach', color: '#DC8269' },
  { name: 'Deep Maroon', color: '#6D1A2B' },
  { name: 'Cocoa Brown', color: '#78483B' },
  { name: 'Warm Coral', color: '#E05A47' },
  { name: 'Berry Purple', color: '#7C3166' },
];

export const LIPSTICK_FINISHES: { id: LipstickFinish; label: string }[] = [
  { id: 'matte', label: 'Matte' },
  { id: 'glossy', label: 'Glossy' },
  { id: 'satin', label: 'Satin' },
  { id: 'metallic', label: 'Metallic' },
  { id: 'tint', label: 'Lip Tint' },
  { id: 'gloss', label: 'Lip Gloss' },
];

export const EYELINER_STYLES: { id: EyelinerStyle; label: string }[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'thin', label: 'Thin' },
  { id: 'thick', label: 'Thick' },
  { id: 'winged', label: 'Winged' },
  { id: 'catEye', label: 'Cat-Eye' },
];

export const EYELINER_COLORS = [
  { name: 'Jet Black', color: '#141418' },
  { name: 'Espresso', color: '#3E2720' },
  { name: 'Charcoal', color: '#343A46' },
  { name: 'Midnight Navy', color: '#1A2B4C' },
  { name: 'Deep Plum', color: '#451F3E' },
  { name: 'Emerald', color: '#184A3B' },
];

export const EYESHADOW_PALETTES: {
  id: EyeshadowPalette;
  label: string;
  primary: string;
  secondary: string;
}[] = [
  { id: 'natural', label: 'Natural', primary: '#9E6856', secondary: '#D9A790' },
  { id: 'smoky', label: 'Smoky', primary: '#3D3744', secondary: '#8E8399' },
  { id: 'glitter', label: 'Glitter', primary: '#B87A62', secondary: '#F2CFA8' },
  { id: 'metallic', label: 'Metallic', primary: '#8A6744', secondary: '#DEC08A' },
  { id: 'party', label: 'Party', primary: '#7A2E63', secondary: '#E07AA8' },
];

export const EYESHADOW_COLORS = [
  { name: 'Champagne', color: '#C89B7E' },
  { name: 'Rose Gold', color: '#B86E6B' },
  { name: 'Warm Taupe', color: '#8C7062' },
  { name: 'Bronze', color: '#8E5835' },
  { name: 'Smoky Plum', color: '#5F3654' },
  { name: 'Emerald', color: '#246653' },
  { name: 'Cobalt', color: '#2D4B8E' },
  { name: 'Sunset Coral', color: '#C9624B' },
];

export const EYEBROW_COLORS = [
  { name: 'Soft Black', color: '#1D1918' },
  { name: 'Dark Espresso', color: '#2B1F1B' },
  { name: 'Chestnut', color: '#4F3428' },
  { name: 'Ash Brown', color: '#5C4D44' },
  { name: 'Warm Blonde', color: '#8C7051' },
];

export const MASCARA_COLORS = [
  { name: 'Onyx Black', color: '#111114' },
  { name: 'Dark Brown', color: '#332018' },
  { name: 'Midnight Blue', color: '#172947' },
  { name: 'Burgundy', color: '#4E1826' },
];

export const LENS_COLORS = [
  { name: 'Natural Brown', color: '#6E4528' },
  { name: 'Warm Hazel', color: '#8A6E3A' },
  { name: 'Ocean Blue', color: '#3B7EA1' },
  { name: 'Forest Green', color: '#3B7A57' },
  { name: 'Misty Grey', color: '#7D8B99' },
  { name: 'Golden Amber', color: '#B87A2B' },
  { name: 'Royal Violet', color: '#6E509E' },
  { name: 'Obsidian Black', color: '#1A1A1E' },
];

export const LENS_STYLES: { id: LensStyle; label: string }[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'limbal', label: 'Limbal Ring' },
  { id: 'starburst', label: 'Starburst' },
  { id: 'shimmer', label: 'Pearl Glow' },
];

export const HAIR_COLORS = [
  { name: 'Jet Black', color: '#16161A' },
  { name: 'Dark Brown', color: '#2D1E18' },
  { name: 'Chocolate', color: '#4D2F22' },
  { name: 'Light Brown', color: '#7D5438' },
  { name: 'Golden Brown', color: '#9C6D3B' },
  { name: 'Honey Blonde', color: '#C99B57' },
  { name: 'Platinum Blonde', color: '#E2D4B7' },
  { name: 'Burgundy', color: '#6E1E2E' },
  { name: 'Crimson Red', color: '#9B242B' },
  { name: 'Copper', color: '#B85128' },
  { name: 'Ash Grey', color: '#787C84' },
  { name: 'Silver', color: '#C0C6CE' },
  { name: 'Sapphire Blue', color: '#284E8A' },
  { name: 'Amethyst Purple', color: '#693B8E' },
  { name: 'Rose Pink', color: '#C9688E' },
];

export const HAIRSTYLES: {
  id: HairstyleId;
  label: string;
  subtitle: string;
  defaultColor: string;
}[] = [
  { id: 'none', label: 'Original', subtitle: 'Natural hair', defaultColor: '#2D1E18' },
  { id: 'longStraight', label: 'Long Straight', subtitle: 'Sleek center part', defaultColor: '#241B18' },
  { id: 'shortPixie', label: 'Short Pixie', subtitle: 'Textured crop', defaultColor: '#3B2820' },
  { id: 'bobCut', label: 'French Bob', subtitle: 'Chin-length sleek', defaultColor: '#201816' },
  { id: 'layered', label: 'Layered Cut', subtitle: 'Feathered volume', defaultColor: '#563727' },
  { id: 'curly', label: 'Curly Volume', subtitle: 'Defined spirals', defaultColor: '#1E1614' },
  { id: 'wavy', label: 'Soft Wavy', subtitle: 'Beach waves', defaultColor: '#6C4932' },
  { id: 'ponytail', label: 'High Ponytail', subtitle: 'Lifted sleek', defaultColor: '#241B18' },
  { id: 'bun', label: 'Chic Bun', subtitle: 'Editorial updo', defaultColor: '#241B18' },
  { id: 'bangs', label: 'Curtain Bangs', subtitle: 'Soft forehead fringe', defaultColor: '#483024' },
  { id: 'shoulderLob', label: 'Shoulder Lob', subtitle: 'Collarbone sweep', defaultColor: '#7A5438' },
  { id: 'longFlowing', label: 'Long Flowing', subtitle: 'Cascading waves', defaultColor: '#35221B' },
];

export interface BeautyPreset {
  id: string;
  name: string;
  apply: (base: BeautySettings) => BeautySettings;
}

export const SIGNATURE_LOOKS: BeautyPreset[] = [
  {
    id: 'natural-radiance',
    name: 'Natural Radiance',
    apply: (base) => ({
      ...base,
      skin: {
        ...base.skin,
        brightness: { enabled: true, value: 32 },
        faceShineControl: { enabled: true, value: 40 },
      },
      glow: {
        facialGlow: { enabled: true, value: 38 },
        naturalRetouch: { enabled: true, value: 35 },
        skinTexture: { enabled: true, value: 30 },
      },
      smooth: {
        ...base.smooth,
        skinSmoothness: { enabled: true, value: 42 },
        underEyeRemoval: { enabled: true, value: 50 },
      },
      lipstick: {
        ...base.lipstick,
        enabled: true,
        color: '#B68171',
        colorName: 'Silk Nude',
        intensity: 42,
        finish: 'satin',
      },
      mascara: {
        ...base.mascara,
        enabled: true,
        intensity: 55,
        length: 50,
        volume: 45,
      },
      teeth: {
        whitening: { enabled: true, value: 45 },
        brightness: { enabled: true, value: 30 },
      },
    }),
  },
  {
    id: 'editorial-velvet',
    name: 'Editorial Velvet',
    apply: (base) => ({
      ...base,
      skin: {
        ...base.skin,
        brightness: { enabled: true, value: 28 },
        faceShineControl: { enabled: true, value: 60 },
      },
      smooth: {
        ...base.smooth,
        skinSmoothness: { enabled: true, value: 55 },
        underEyeRemoval: { enabled: true, value: 60 },
      },
      lipstick: {
        ...base.lipstick,
        enabled: true,
        color: '#B81D3A',
        colorName: 'Velvet Red',
        intensity: 75,
        finish: 'matte',
      },
      eyeliner: {
        ...base.eyeliner,
        enabled: true,
        style: 'catEye',
        color: '#141418',
        thickness: 50,
        intensity: 82,
      },
      eyeshadow: {
        ...base.eyeshadow,
        enabled: true,
        palette: 'smoky',
        color: '#8C7062',
        intensity: 48,
      },
      mascara: {
        ...base.mascara,
        enabled: true,
        intensity: 80,
        length: 68,
        volume: 70,
        curl: 72,
      },
      faceShape: {
        ...base.faceShape,
        cheekEnhancement: { enabled: true, value: 35 },
        faceSlimming: { enabled: true, value: 24 },
      },
    }),
  },
  {
    id: 'golden-glam',
    name: 'Golden Glam',
    apply: (base) => ({
      ...base,
      skin: {
        ...base.skin,
        tone: { enabled: true, value: 64 },
        toneStrength: 35,
        brightness: { enabled: true, value: 30 },
      },
      glow: {
        facialGlow: { enabled: true, value: 55 },
        naturalRetouch: { enabled: true, value: 40 },
        skinTexture: { enabled: true, value: 35 },
      },
      lipstick: {
        ...base.lipstick,
        enabled: true,
        color: '#DC8269',
        colorName: 'Soft Peach',
        intensity: 62,
        finish: 'glossy',
      },
      eyeshadow: {
        ...base.eyeshadow,
        enabled: true,
        palette: 'metallic',
        color: '#8E5835',
        secondaryColor: '#DEC08A',
        intensity: 60,
      },
      eyeliner: {
        ...base.eyeliner,
        enabled: true,
        style: 'winged',
        color: '#3E2720',
        thickness: 45,
        intensity: 75,
      },
      mascara: {
        ...base.mascara,
        enabled: true,
        intensity: 72,
        length: 65,
        volume: 60,
      },
      eyeLens: {
        ...base.eyeLens,
        enabled: true,
        color: '#8A6E3A',
        rightColor: '#8A6E3A',
        colorName: 'Warm Hazel',
        intensity: 60,
        transparency: 40,
      },
    }),
  },
];

// MediaPipe 478 FaceMesh Canonical Landmark Index Sets
export const LANDMARKS = {
  // Face perimeter oval (clockwise)
  FACE_OVAL: [
    10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379,
    378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127,
    162, 21, 54, 103, 67, 109,
  ],
  // Outer lips polygon
  LIPS_OUTER: [
    61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17,
    84, 181, 91, 146,
  ],
  // Inner lips / teeth opening polygon
  LIPS_INNER: [
    78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14,
    87, 178, 88, 95,
  ],
  UPPER_LIP_TOP: [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291],
  LOWER_LIP_BOTTOM: [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291],

  // Eyes (clockwise contour)
  LEFT_EYE_CONTOUR: [
    33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7,
  ],
  RIGHT_EYE_CONTOUR: [
    362, 398, 384, 385, 386, 387, 388, 466, 263, 249, 390, 373, 374, 380, 381,
    382,
  ],
  LEFT_UPPER_EYELID: [33, 246, 161, 160, 159, 158, 157, 173, 133],
  LEFT_LOWER_EYELID: [33, 7, 163, 144, 145, 153, 154, 155, 133],
  RIGHT_UPPER_EYELID: [362, 398, 384, 385, 386, 387, 388, 466, 263],
  RIGHT_LOWER_EYELID: [362, 382, 381, 380, 374, 373, 390, 249, 263],

  // Under-eye dark circle crescent regions
  LEFT_UNDER_EYE: [130, 33, 7, 163, 144, 145, 153, 154, 155, 133, 243, 112, 26, 22, 23, 24, 110, 25],
  RIGHT_UNDER_EYE: [359, 263, 249, 390, 373, 374, 380, 381, 382, 362, 463, 341, 256, 252, 253, 254, 339, 255],

  // Eyeshadow upper lid crease area
  LEFT_EYESHADOW_ZONE: [226, 247, 30, 29, 27, 28, 56, 190, 243, 133, 173, 157, 158, 159, 160, 161, 246, 33],
  RIGHT_EYESHADOW_ZONE: [446, 467, 260, 259, 257, 258, 286, 414, 463, 362, 398, 384, 385, 386, 387, 388, 466, 263],

  // Eyebrows
  LEFT_EYEBROW: [70, 63, 105, 66, 107, 55, 65, 52, 53, 46],
  RIGHT_EYEBROW: [300, 293, 334, 296, 336, 285, 295, 282, 283, 276],

  // Iris (468-477)
  LEFT_IRIS_CENTER: 468,
  LEFT_IRIS_RING: [469, 470, 471, 472],
  RIGHT_IRIS_CENTER: 473,
  RIGHT_IRIS_RING: [474, 475, 476, 477],

  // Nose & Cheeks
  NOSE_BRIDGE: [168, 6, 197, 195, 5],
  NOSE_TIP: 4,
  LEFT_NOSE_WING: 129,
  RIGHT_NOSE_WING: 358,
  LEFT_CHEEK_CENTER: 50,
  RIGHT_CHEEK_CENTER: 280,
  LEFT_CHEEKBONE: 116,
  RIGHT_CHEEKBONE: 345,

  // Forehead, Jaw, Chin
  FOREHEAD_TOP: 10,
  CHIN_TIP: 152,
  LEFT_JAW: [172, 136, 150, 149, 176, 148],
  RIGHT_JAW: [397, 365, 379, 378, 400, 377],
  LEFT_TEMPLE: 21,
  RIGHT_TEMPLE: 251,
  LEFT_MOUTH_CORNER: 61,
  RIGHT_MOUTH_CORNER: 291,
};
