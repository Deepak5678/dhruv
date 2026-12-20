package com.beautystudio.app.model

import androidx.compose.ui.graphics.Color
import com.beautystudio.app.R

enum class StudioDestination {
    HOME,
    PHOTO_EDITOR,
    VIDEO_EDITOR,
    CAMERA
}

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

enum class LipstickFinish(val label: String) {
    MATTE("Matte"),
    GLOSSY("Glossy"),
    SATIN("Satin"),
    METALLIC("Metallic"),
    TINT("Tint"),
    GLOSS("Gloss")
}

enum class EyelinerStyle(val label: String) {
    NATURAL("Natural"),
    THIN("Thin"),
    THICK("Thick"),
    WINGED("Winged"),
    CAT_EYE("Cat-Eye")
}

enum class EyeshadowPalette(val label: String) {
    NATURAL("Natural"),
    SMOKY("Smoky"),
    GLITTER("Glitter"),
    METALLIC("Metallic"),
    PARTY("Party")
}

enum class LensStyle(val label: String) {
    NATURAL("Natural"),
    LIMBAL("Limbal"),
    STARBURST("Starburst"),
    SHIMMER("Shimmer")
}

enum class EyeSelection(val label: String) {
    BOTH("Both Eyes"),
    LEFT("Left Eye"),
    RIGHT("Right Eye")
}

data class StudioModelPreset(
    val id: String,
    val name: String,
    val subtitle: String,
    val drawableRes: Int
)

val INDIAN_STUDIO_MODELS = listOf(
    StudioModelPreset("aanya", "Aanya", "Sleek high bun updo", R.drawable.model_aanya),
    StudioModelPreset("meera", "Meera", "Side-parted waves & smile", R.drawable.model_meera),
    StudioModelPreset("ananya", "Ananya", "French bob & curtain bangs", R.drawable.model_ananya),
    StudioModelPreset("kavya", "Kavya", "Defined curly ringlets", R.drawable.model_kavya)
)

data class NamedColor(val name: String, val color: Color)

val COMPLEXION_SWATCHES = listOf(
    NamedColor("Porcelain", Color(0xFFF3D8C8)),
    NamedColor("Warm Ivory", Color(0xFFE5B99E)),
    NamedColor("Rosy Fair", Color(0xFFE8B6AE)),
    NamedColor("Golden Honey", Color(0xFFD39C74)),
    NamedColor("Caramel", Color(0xFFB37850)),
    NamedColor("Rich Espresso", Color(0xFF784830))
)

val LIPSTICK_SWATCHES = listOf(
    NamedColor("Red", Color(0xFFB81D3A)),
    NamedColor("Pink", Color(0xFFD86485)),
    NamedColor("Nude", Color(0xFFB68171)),
    NamedColor("Peach", Color(0xFFDC8269)),
    NamedColor("Maroon", Color(0xFF6D1A2B)),
    NamedColor("Brown", Color(0xFF78483B)),
    NamedColor("Coral", Color(0xFFE05A47)),
    NamedColor("Purple", Color(0xFF7C3166))
)

val EYELINER_SWATCHES = listOf(
    NamedColor("Jet Black", Color(0xFF141418)),
    NamedColor("Espresso", Color(0xFF3E2720)),
    NamedColor("Charcoal", Color(0xFF343A46)),
    NamedColor("Navy", Color(0xFF1A2B4C)),
    NamedColor("Plum", Color(0xFF451F3E)),
    NamedColor("Emerald", Color(0xFF184A3B))
)

val EYESHADOW_SWATCHES = listOf(
    NamedColor("Champagne", Color(0xFFC89B7E)),
    NamedColor("Rose Gold", Color(0xFFB86E6B)),
    NamedColor("Taupe", Color(0xFF8C7062)),
    NamedColor("Bronze", Color(0xFF8E5835)),
    NamedColor("Plum", Color(0xFF5F3654)),
    NamedColor("Emerald", Color(0xFF246653)),
    NamedColor("Cobalt", Color(0xFF2D4B8E))
)

val LENS_SWATCHES = listOf(
    NamedColor("Brown", Color(0xFF6E4528)),
    NamedColor("Hazel", Color(0xFF8A6E3A)),
    NamedColor("Blue", Color(0xFF3B7EA1)),
    NamedColor("Green", Color(0xFF3B7A57)),
    NamedColor("Grey", Color(0xFF7D8B99)),
    NamedColor("Amber", Color(0xFFB87A2B)),
    NamedColor("Violet", Color(0xFF6E509E)),
    NamedColor("Black", Color(0xFF1A1A1E))
)

val HAIR_COLOUR_SWATCHES = listOf(
    NamedColor("Black", Color(0xFF16161A)),
    NamedColor("Dark Brown", Color(0xFF2D1E18)),
    NamedColor("Chocolate", Color(0xFF4D2F22)),
    NamedColor("Light Brown", Color(0xFF7D5438)),
    NamedColor("Golden Brown", Color(0xFF9C6D3B)),
    NamedColor("Blonde", Color(0xFFC99B57)),
    NamedColor("Platinum", Color(0xFFE2D4B7)),
    NamedColor("Burgundy", Color(0xFF6E1E2E)),
    NamedColor("Red", Color(0xFF9B242B)),
    NamedColor("Copper", Color(0xFFB85128)),
    NamedColor("Ash Grey", Color(0xFF787C84)),
    NamedColor("Silver", Color(0xFFC0C6CE)),
    NamedColor("Blue", Color(0xFF284E8A)),
    NamedColor("Purple", Color(0xFF693B8E)),
    NamedColor("Pink", Color(0xFFC9688E))
)

data class HairstyleOption(val id: String, val label: String)

val HAIRSTYLE_OPTIONS = listOf(
    HairstyleOption("none", "Original"),
    HairstyleOption("longStraight", "Long Straight"),
    HairstyleOption("shortPixie", "Short Hair"),
    HairstyleOption("bobCut", "Bob Cut"),
    HairstyleOption("layered", "Layered"),
    HairstyleOption("curly", "Curly"),
    HairstyleOption("wavy", "Wavy"),
    HairstyleOption("ponytail", "Ponytail"),
    HairstyleOption("bun", "Bun"),
    HairstyleOption("bangs", "Bangs"),
    HairstyleOption("shoulderLob", "Shoulder Lob"),
    HairstyleOption("longFlowing", "Long Flowing")
)

data class BeautyState(
    // 1. Facial Beauty & Skin Enhancement (Face, Neck & Uncovered Chest)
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

    // 2. Lipstick & Lip Size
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

    // 3. Eye Makeup Studio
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
    val upperEyelid: ToggleSlider = ToggleSlider(true, 60),
    val lowerEyelid: ToggleSlider = ToggleSlider(false, 30),
    val eyeBrightness: ToggleSlider = ToggleSlider(false, 40),
    val eyeShape: ToggleSlider = ToggleSlider(false, 35),
    val eyebrowEnabled: Boolean = false,
    val eyebrowThickness: Int = 45,
    val eyebrowShape: Int = 55,
    val mascaraEnabled: Boolean = false,
    val mascaraIntensity: Int = 70,
    val mascaraLength: Int = 55,
    val mascaraThickness: Int = 45,
    val mascaraVolume: Int = 55,
    val mascaraCurl: Int = 60,

    // 4. Contact Lenses
    val eyeLensEnabled: Boolean = false,
    val eyeLensSelection: EyeSelection = EyeSelection.BOTH,
    val eyeLensColor: Color = Color(0xFF3B7EA1),
    val eyeLensStyle: LensStyle = LensStyle.NATURAL,
    val eyeLensTransparency: Int = 35,
    val eyeLensIntensity: Int = 70,

    // 5. Hair Colour & Hairstyle
    val hairColourEnabled: Boolean = false,
    val hairColour: Color = Color(0xFF6E1E2E),
    val hairColourIntensity: Int = 65,
    val hairRootAdjustment: ToggleSlider = ToggleSlider(false, 40),
    val hairHighlight: ToggleSlider = ToggleSlider(false, 35),
    val hairLowlight: ToggleSlider = ToggleSlider(false, 30),
    val hairShine: ToggleSlider = ToggleSlider(false, 45),
    val hairBrightness: ToggleSlider = ToggleSlider(false, 50),
    val hairstyleId: String = "none",
    val hairstyleSize: Int = 50,
    val hairstyleOffsetY: Int = 50,

    // 6. Face Shape & Teeth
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
