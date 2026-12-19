package com.luminastudio.beauty.model

import androidx.compose.ui.graphics.Color

enum class BeautyTab(val label: String) {
    SKIN("Skin"),
    GLOW("Glow"),
    FRECKLES("Freckles"),
    SMOOTH("Smooth"),
    COMPLEXION("Complexion"),
    LIPSTICK("Lipstick"),
    LIP_SIZE("Lip Size"),
    EYELINER("Eyeliner"),
    EYESHADOW("Eyeshadow"),
    MASCARA("Mascara"),
    EYE_LENS("Eye Lens"),
    HAIR_COLOUR("Hair Colour"),
    HAIRSTYLE("Hairstyle"),
    FACE_SHAPE("Face Shape"),
    TEETH("Teeth")
}

data class ToggleSlider(
    val enabled: Boolean = false,
    val value: Int = 40
)

enum class LipstickFinish { MATTE, GLOSSY, SATIN, METALLIC, TINT, GLOSS }
enum class EyelinerStyle { NATURAL, THIN, THICK, WINGED, CAT_EYE }
enum class EyeshadowPalette { NATURAL, SMOKY, GLITTER, METALLIC, PARTY }
enum class LensStyle { NATURAL, LIMBAL, STARBURST, SHIMMER }
enum class EyeSelection { BOTH, LEFT, RIGHT }

data class BeautyState(
    // Skin, Neck & Décolletage
    val skinBrightness: ToggleSlider = ToggleSlider(false, 35),
    val skinWhitening: ToggleSlider = ToggleSlider(false, 30),
    val skinTone: ToggleSlider = ToggleSlider(false, 55),
    val faceShineControl: ToggleSlider = ToggleSlider(false, 45),
    val facialGlow: ToggleSlider = ToggleSlider(false, 40),
    val naturalRetouch: ToggleSlider = ToggleSlider(false, 35),
    val skinTexture: ToggleSlider = ToggleSlider(false, 40),
    val frecklesRemoval: ToggleSlider = ToggleSlider(false, 65),
    val blemishRemoval: ToggleSlider = ToggleSlider(false, 60),
    val acneRemoval: ToggleSlider = ToggleSlider(false, 65),
    val darkSpotRemoval: ToggleSlider = ToggleSlider(false, 55),
    val skinSmoothness: ToggleSlider = ToggleSlider(false, 45),
    val wrinkleReduction: ToggleSlider = ToggleSlider(false, 50),
    val fineLineReduction: ToggleSlider = ToggleSlider(false, 45),
    val underEyeRemoval: ToggleSlider = ToggleSlider(false, 55),
    val complexionEnabled: Boolean = false,
    val complexionColor: Color = Color(0xFFE5B99E),
    val complexionIntensity: Int = 40,

    // Lipstick & Lip Size
    val lipstickEnabled: Boolean = false,
    val lipstickColor: Color = Color(0xFFB81D3A),
    val lipstickIntensity: Int = 55,
    val lipstickFinish: LipstickFinish = LipstickFinish.SATIN,
    val lipBrightness: ToggleSlider = ToggleSlider(false, 25),
    val lipSmoothness: ToggleSlider = ToggleSlider(false, 45),
    val lipOverallSize: ToggleSlider = ToggleSlider(false, 58),
    val upperLipSize: ToggleSlider = ToggleSlider(false, 55),
    val lowerLipSize: ToggleSlider = ToggleSlider(false, 58),
    val lipFullness: ToggleSlider = ToggleSlider(false, 45),
    val lipShape: ToggleSlider = ToggleSlider(false, 55),

    // Eyes & Brows
    val eyelinerEnabled: Boolean = false,
    val eyelinerStyle: EyelinerStyle = EyelinerStyle.WINGED,
    val eyelinerColor: Color = Color(0xFF141418),
    val eyelinerThickness: Int = 45,
    val eyelinerIntensity: Int = 75,
    val underEyeMakeup: ToggleSlider = ToggleSlider(false, 30),
    val eyeshadowEnabled: Boolean = false,
    val eyeshadowPalette: EyeshadowPalette = EyeshadowPalette.NATURAL,
    val eyeshadowColor: Color = Color(0xFF9E6856),
    val eyeshadowIntensity: Int = 50,
    val eyeshadowBlending: Int = 70,
    val mascaraEnabled: Boolean = false,
    val mascaraLength: Int = 55,
    val mascaraThickness: Int = 45,
    val mascaraVolume: Int = 55,
    val mascaraCurl: Int = 60,
    val eyeLensEnabled: Boolean = false,
    val eyeLensSelection: EyeSelection = EyeSelection.BOTH,
    val eyeLensColor: Color = Color(0xFF3B7EA1),
    val eyeLensStyle: LensStyle = LensStyle.NATURAL,
    val eyeLensTransparency: Int = 35,
    val eyeLensIntensity: Int = 70,

    // Hair & Face Shape & Teeth
    val hairColourEnabled: Boolean = false,
    val hairColour: Color = Color(0xFF7A2535),
    val hairColourIntensity: Int = 65,
    val hairstyleId: String = "none",
    val faceSlimming: ToggleSlider = ToggleSlider(false, 35),
    val jawline: ToggleSlider = ToggleSlider(false, 35),
    val cheekbone: ToggleSlider = ToggleSlider(false, 30),
    val chin: ToggleSlider = ToggleSlider(false, 50),
    val noseWidth: ToggleSlider = ToggleSlider(false, 42),
    val noseBridge: ToggleSlider = ToggleSlider(false, 35),
    val noseTip: ToggleSlider = ToggleSlider(false, 48),
    val forehead: ToggleSlider = ToggleSlider(false, 50),
    val symmetry: ToggleSlider = ToggleSlider(false, 40),
    val cheekEnhancement: ToggleSlider = ToggleSlider(false, 35),
    val smileEnhancement: ToggleSlider = ToggleSlider(false, 30),
    val teethWhitening: ToggleSlider = ToggleSlider(false, 60),
    val teethBrightness: ToggleSlider = ToggleSlider(false, 45)
)
