package com.faceglow.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.Redo
import androidx.compose.material.icons.automirrored.rounded.Undo
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.faceglow.app.model.*

private val ObsidianBg = Color(0xFF0B0C0F)
private val GlassSurface = Color(0xF012141A)
private val ChampagneAccent = Color(0xFFE8B4A0)
private val TextPrimary = Color(0xFFF5F2EE)
private val TextMuted = Color(0xFFB4AFA8)

@Composable
fun FaceglowEditorScreen(
    state: FaceglowState,
    isVideoMode: Boolean,
    hasExportableMedia: Boolean,
    onStateChange: (FaceglowState) -> Unit,
    onBackHome: () -> Unit,
    onExportClick: (resolution: String, shareAfter: Boolean) -> Unit,
    onUndoClick: () -> Unit,
    onRedoClick: () -> Unit,
    onResetClick: () -> Unit,
    onImportPhotoClick: () -> Unit,
    onImportVideoClick: () -> Unit,
    canUndo: Boolean,
    canRedo: Boolean,
    previewContent: @Composable BoxScope.() -> Unit
) {
    var activeTab by remember { mutableStateOf(FaceglowTab.SKIN) }
    var showExportDialog by remember { mutableStateOf(false) }
    var selectedResolution by remember { mutableStateOf(if (isVideoMode) "1080p" else "Original") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(ObsidianBg)
            .systemBarsPadding()
            .clipToBounds()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp)
                .padding(horizontal = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.weight(1f)
            ) {
                IconButton(
                    onClick = onBackHome,
                    modifier = Modifier.size(36.dp)
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                        contentDescription = "Back to faceglow",
                        tint = TextPrimary,
                        modifier = Modifier.size(20.dp)
                    )
                }
                Text(
                    text = "faceglow",
                    color = TextPrimary,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1,
                    softWrap = false,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.padding(start = 2.dp)
                )
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(
                    onClick = onUndoClick,
                    enabled = canUndo,
                    modifier = Modifier.size(34.dp)
                ) {
                    Icon(
                        Icons.AutoMirrored.Rounded.Undo,
                        contentDescription = "Undo",
                        tint = if (canUndo) TextPrimary else TextMuted.copy(alpha = 0.35f),
                        modifier = Modifier.size(19.dp)
                    )
                }
                IconButton(
                    onClick = onRedoClick,
                    enabled = canRedo,
                    modifier = Modifier.size(34.dp)
                ) {
                    Icon(
                        Icons.AutoMirrored.Rounded.Redo,
                        contentDescription = "Redo",
                        tint = if (canRedo) TextPrimary else TextMuted.copy(alpha = 0.35f),
                        modifier = Modifier.size(19.dp)
                    )
                }
                IconButton(
                    onClick = onResetClick,
                    modifier = Modifier.size(34.dp)
                ) {
                    Icon(
                        Icons.Rounded.Refresh,
                        contentDescription = "Reset",
                        tint = TextPrimary,
                        modifier = Modifier.size(19.dp)
                    )
                }
                Spacer(modifier = Modifier.width(4.dp))
                Button(
                    onClick = { showExportDialog = true },
                    enabled = hasExportableMedia,
                    shape = RoundedCornerShape(10.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = ChampagneAccent,
                        disabledContainerColor = ChampagneAccent.copy(alpha = 0.35f)
                    ),
                    modifier = Modifier.height(34.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Download,
                        contentDescription = null,
                        tint = ObsidianBg,
                        modifier = Modifier.size(15.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = "Export",
                        color = ObsidianBg,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 11.sp,
                        maxLines = 1,
                        softWrap = false
                    )
                }
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFF0E1015))
                .padding(horizontal = 10.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            CompactActionChip(
                label = "Photo",
                icon = Icons.Rounded.PhotoLibrary,
                onClick = onImportPhotoClick,
                modifier = Modifier.weight(1f)
            )
            CompactActionChip(
                label = "Video",
                icon = Icons.Rounded.VideoLibrary,
                onClick = onImportVideoClick,
                modifier = Modifier.weight(1f)
            )
            CompactActionChip(
                label = if (isVideoMode) "Save Video" else "Save Photo",
                icon = Icons.Rounded.Download,
                highlighted = true,
                enabled = hasExportableMedia,
                onClick = { showExportDialog = true },
                modifier = Modifier.weight(1.25f)
            )
        }

        Box(
            modifier = Modifier
                .weight(1.45f)
                .fillMaxWidth()
                .heightIn(min = 290.dp)
                .background(Color(0xFF07080A))
                .clipToBounds(),
            contentAlignment = Alignment.Center,
            content = previewContent
        )

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = 212.dp)
                .background(GlassSurface)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 10.dp)
        ) {
            Text(
                text = activeTab.label,
                color = TextPrimary,
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold
            )
            Spacer(modifier = Modifier.height(4.dp))

            when (activeTab) {
                FaceglowTab.SKIN -> {
                    FeatureToggleSliderRow("Skin Brightness", state.skinBrightness) {
                        onStateChange(state.copy(skinBrightness = it))
                    }
                    FeatureToggleSliderRow("Natural Whitening", state.skinWhitening) {
                        onStateChange(state.copy(skinWhitening = it))
                    }
                    FeatureToggleSliderRow("Skin Tone (Cool / Warm)", state.skinTone) {
                        onStateChange(state.copy(skinTone = it))
                    }
                    FeatureToggleSliderRow("Face Shine Control", state.faceShineControl) {
                        onStateChange(state.copy(faceShineControl = it))
                    }
                }
                FaceglowTab.GLOW -> {
                    FeatureToggleSliderRow("Facial Glow", state.facialGlow) {
                        onStateChange(state.copy(facialGlow = it))
                    }
                    FeatureToggleSliderRow("Natural Skin Retouching", state.naturalRetouch) {
                        onStateChange(state.copy(naturalRetouch = it))
                    }
                    FeatureToggleSliderRow("Skin Texture", state.skinTexture) {
                        onStateChange(state.copy(skinTexture = it))
                    }
                }
                FaceglowTab.FRECKLES -> {
                    FeatureToggleSliderRow("Freckles Removal", state.frecklesRemoval) {
                        onStateChange(state.copy(frecklesRemoval = it))
                    }
                    FeatureToggleSliderRow("Blemish Removal", state.blemishRemoval) {
                        onStateChange(state.copy(blemishRemoval = it))
                    }
                    FeatureToggleSliderRow("Acne & Pimple Removal", state.acneRemoval) {
                        onStateChange(state.copy(acneRemoval = it))
                    }
                    FeatureToggleSliderRow("Dark Spot Removal", state.darkSpotRemoval) {
                        onStateChange(state.copy(darkSpotRemoval = it))
                    }
                }
                FaceglowTab.SMOOTH -> {
                    FeatureToggleSliderRow("Skin Smoothness", state.skinSmoothness) {
                        onStateChange(state.copy(skinSmoothness = it))
                    }
                    FeatureToggleSliderRow("Wrinkle Reduction", state.wrinkleReduction) {
                        onStateChange(state.copy(wrinkleReduction = it))
                    }
                    FeatureToggleSliderRow("Fine-Line Reduction", state.fineLineReduction) {
                        onStateChange(state.copy(fineLineReduction = it))
                    }
                    FeatureToggleSliderRow("Under-Eye Dark Circles", state.underEyeRemoval) {
                        onStateChange(state.copy(underEyeRemoval = it))
                    }
                }
                FaceglowTab.COMPLEXION -> {
                    ColorSwatchRow("Complexion Shade", COMPLEXION_SWATCHES, state.complexionColor) { c ->
                        onStateChange(state.copy(complexionEnabled = true, complexionColor = c))
                    }
                    FeatureToggleSliderRow(
                        "Complexion Intensity",
                        ToggleSlider(state.complexionEnabled, state.complexionIntensity)
                    ) {
                        onStateChange(state.copy(complexionEnabled = it.enabled, complexionIntensity = it.value))
                    }
                }
                FaceglowTab.LIPSTICK -> {
                    ColorSwatchRow("Lip Colour", LIPSTICK_SWATCHES, state.lipstickColor) { c ->
                        onStateChange(state.copy(lipstickEnabled = true, lipstickColor = c))
                    }
                    ChipSelectorRow(
                        label = "Finish",
                        options = LipstickFinish.entries.map { it.label },
                        selected = state.lipstickFinish.label
                    ) { label ->
                        LipstickFinish.entries.firstOrNull { it.label == label }?.let { f ->
                            onStateChange(state.copy(lipstickEnabled = true, lipstickFinish = f))
                        }
                    }
                    FeatureToggleSliderRow(
                        "Lip Colour Intensity",
                        ToggleSlider(state.lipstickEnabled, state.lipstickIntensity)
                    ) {
                        onStateChange(state.copy(lipstickEnabled = it.enabled, lipstickIntensity = it.value))
                    }
                    FeatureToggleSliderRow("Lip Brightness", state.lipBrightness) {
                        onStateChange(state.copy(lipBrightness = it))
                    }
                    FeatureToggleSliderRow("Lip Smoothness", state.lipSmoothness) {
                        onStateChange(state.copy(lipSmoothness = it))
                    }
                }
                FaceglowTab.LIP_SIZE -> {
                    FeatureToggleSliderRow("Lip Size", state.lipOverallSize) {
                        onStateChange(state.copy(lipOverallSize = it))
                    }
                    FeatureToggleSliderRow("Upper Lip", state.upperLipSize) {
                        onStateChange(state.copy(upperLipSize = it))
                    }
                    FeatureToggleSliderRow("Lower Lip", state.lowerLipSize) {
                        onStateChange(state.copy(lowerLipSize = it))
                    }
                    FeatureToggleSliderRow("Lip Fullness", state.lipFullness) {
                        onStateChange(state.copy(lipFullness = it))
                    }
                    FeatureToggleSliderRow("Lip Shape", state.lipShape) {
                        onStateChange(state.copy(lipShape = it))
                    }
                }
                FaceglowTab.EYELINER -> {
                    ChipSelectorRow(
                        label = "Eyeliner Style",
                        options = EyelinerStyle.entries.map { it.label },
                        selected = state.eyelinerStyle.label
                    ) { label ->
                        EyelinerStyle.entries.firstOrNull { it.label == label }?.let { st ->
                            onStateChange(state.copy(eyelinerEnabled = true, eyelinerStyle = st))
                        }
                    }
                    ColorSwatchRow("Eyeliner Colour", EYELINER_SWATCHES, state.eyelinerColor) { c ->
                        onStateChange(state.copy(eyelinerEnabled = true, eyelinerColor = c))
                    }
                    PlainSliderRow("Thickness", state.eyelinerThickness) {
                        onStateChange(state.copy(eyelinerEnabled = true, eyelinerThickness = it))
                    }
                    FeatureToggleSliderRow(
                        "Intensity",
                        ToggleSlider(state.eyelinerEnabled, state.eyelinerIntensity)
                    ) {
                        onStateChange(state.copy(eyelinerEnabled = it.enabled, eyelinerIntensity = it.value))
                    }
                    FeatureToggleSliderRow("Under-Eye Makeup", state.underEyeMakeup) {
                        onStateChange(state.copy(underEyeMakeup = it))
                    }
                }
                FaceglowTab.EYESHADOW -> {
                    ChipSelectorRow(
                        label = "Palette",
                        options = EyeshadowPalette.entries.map { it.label },
                        selected = state.eyeshadowPalette.label
                    ) { label ->
                        EyeshadowPalette.entries.firstOrNull { it.label == label }?.let { p ->
                            onStateChange(state.copy(eyeshadowEnabled = true, eyeshadowPalette = p))
                        }
                    }
                    ColorSwatchRow("Eyeshadow Colour", EYESHADOW_SWATCHES, state.eyeshadowColor) { c ->
                        onStateChange(state.copy(eyeshadowEnabled = true, eyeshadowColor = c))
                    }
                    FeatureToggleSliderRow(
                        "Intensity",
                        ToggleSlider(state.eyeshadowEnabled, state.eyeshadowIntensity)
                    ) {
                        onStateChange(state.copy(eyeshadowEnabled = it.enabled, eyeshadowIntensity = it.value))
                    }
                    PlainSliderRow("Blending", state.eyeshadowBlending) {
                        onStateChange(state.copy(eyeshadowEnabled = true, eyeshadowBlending = it))
                    }
                    FeatureToggleSliderRow("Eye Brightness", state.eyeBrightness) {
                        onStateChange(state.copy(eyeBrightness = it))
                    }
                    FeatureToggleSliderRow("Eye Shape", state.eyeShape) {
                        onStateChange(state.copy(eyeShape = it))
                    }
                }
                FaceglowTab.MASCARA -> {
                    FeatureToggleSliderRow(
                        "Mascara Intensity",
                        ToggleSlider(state.mascaraEnabled, state.mascaraIntensity)
                    ) {
                        onStateChange(state.copy(mascaraEnabled = it.enabled, mascaraIntensity = it.value))
                    }
                    PlainSliderRow("Eyelash Length", state.mascaraLength) {
                        onStateChange(state.copy(mascaraEnabled = true, mascaraLength = it))
                    }
                    PlainSliderRow("Eyelash Thickness", state.mascaraThickness) {
                        onStateChange(state.copy(mascaraEnabled = true, mascaraThickness = it))
                    }
                    PlainSliderRow("Eyelash Volume", state.mascaraVolume) {
                        onStateChange(state.copy(mascaraEnabled = true, mascaraVolume = it))
                    }
                    PlainSliderRow("Curl Effect", state.mascaraCurl) {
                        onStateChange(state.copy(mascaraEnabled = true, mascaraCurl = it))
                    }
                }
                FaceglowTab.EYE_LENS -> {
                    ChipSelectorRow(
                        label = "Eye Selection",
                        options = EyeSelection.entries.map { it.label },
                        selected = state.eyeLensSelection.label
                    ) { label ->
                        EyeSelection.entries.firstOrNull { it.label == label }?.let { sel ->
                            onStateChange(state.copy(eyeLensEnabled = true, eyeLensSelection = sel))
                        }
                    }
                    ColorSwatchRow("Lens Colour", LENS_SWATCHES, state.eyeLensColor) { c ->
                        onStateChange(state.copy(eyeLensEnabled = true, eyeLensColor = c))
                    }
                    ChipSelectorRow(
                        label = "Lens Style",
                        options = LensStyle.entries.map { it.label },
                        selected = state.eyeLensStyle.label
                    ) { label ->
                        LensStyle.entries.firstOrNull { it.label == label }?.let { st ->
                            onStateChange(state.copy(eyeLensEnabled = true, eyeLensStyle = st))
                        }
                    }
                    FeatureToggleSliderRow(
                        "Lens Intensity",
                        ToggleSlider(state.eyeLensEnabled, state.eyeLensIntensity)
                    ) {
                        onStateChange(state.copy(eyeLensEnabled = it.enabled, eyeLensIntensity = it.value))
                    }
                    PlainSliderRow("Transparency", state.eyeLensTransparency) {
                        onStateChange(state.copy(eyeLensEnabled = true, eyeLensTransparency = it))
                    }
                }
                FaceglowTab.HAIR_COLOUR -> {
                    ColorSwatchRow("Hair Shade", HAIR_COLOUR_SWATCHES, state.hairColour) { c ->
                        onStateChange(state.copy(hairColourEnabled = true, hairColour = c))
                    }
                    FeatureToggleSliderRow(
                        "Colour Intensity",
                        ToggleSlider(state.hairColourEnabled, state.hairColourIntensity)
                    ) {
                        onStateChange(state.copy(hairColourEnabled = it.enabled, hairColourIntensity = it.value))
                    }
                    FeatureToggleSliderRow("Root Colour", state.hairRootAdjustment) {
                        onStateChange(state.copy(hairRootAdjustment = it))
                    }
                    FeatureToggleSliderRow("Highlights", state.hairHighlight) {
                        onStateChange(state.copy(hairHighlight = it))
                    }
                    FeatureToggleSliderRow("Lowlights", state.hairLowlight) {
                        onStateChange(state.copy(hairLowlight = it))
                    }
                    FeatureToggleSliderRow("Hair Shine", state.hairShine) {
                        onStateChange(state.copy(hairShine = it))
                    }
                    FeatureToggleSliderRow("Hair Brightness", state.hairBrightness) {
                        onStateChange(state.copy(hairBrightness = it))
                    }
                }
                FaceglowTab.HAIRSTYLE -> {
                    ChipSelectorRow(
                        label = "Select Hairstyle",
                        options = HAIRSTYLE_OPTIONS.map { it.label },
                        selected = HAIRSTYLE_OPTIONS.firstOrNull { it.id == state.hairstyleId }?.label ?: "Original"
                    ) { label ->
                        HAIRSTYLE_OPTIONS.firstOrNull { it.label == label }?.let { opt ->
                            onStateChange(state.copy(hairstyleId = opt.id))
                        }
                    }
                    PlainSliderRow("Size", state.hairstyleSize) {
                        onStateChange(state.copy(hairstyleSize = it))
                    }
                    PlainSliderRow("Position", state.hairstyleOffsetY) {
                        onStateChange(state.copy(hairstyleOffsetY = it))
                    }
                }
                FaceglowTab.FACE_SHAPE -> {
                    FeatureToggleSliderRow("Face Slimming", state.faceSlimming) {
                        onStateChange(state.copy(faceSlimming = it))
                    }
                    FeatureToggleSliderRow("Jawline", state.jawline) {
                        onStateChange(state.copy(jawline = it))
                    }
                    FeatureToggleSliderRow("Cheekbone", state.cheekbone) {
                        onStateChange(state.copy(cheekbone = it))
                    }
                    FeatureToggleSliderRow("Chin", state.chin) {
                        onStateChange(state.copy(chin = it))
                    }
                    FeatureToggleSliderRow("Nose Width", state.noseWidth) {
                        onStateChange(state.copy(noseWidth = it))
                    }
                    FeatureToggleSliderRow("Nose Bridge", state.noseBridge) {
                        onStateChange(state.copy(noseBridge = it))
                    }
                    FeatureToggleSliderRow("Nose Tip", state.noseTip) {
                        onStateChange(state.copy(noseTip = it))
                    }
                    FeatureToggleSliderRow("Forehead", state.forehead) {
                        onStateChange(state.copy(forehead = it))
                    }
                    FeatureToggleSliderRow("Face Symmetry", state.symmetry) {
                        onStateChange(state.copy(symmetry = it))
                    }
                    FeatureToggleSliderRow("Cheek Enhancement", state.cheekEnhancement) {
                        onStateChange(state.copy(cheekEnhancement = it))
                    }
                    FeatureToggleSliderRow("Smile Enhancement", state.smileEnhancement) {
                        onStateChange(state.copy(smileEnhancement = it))
                    }
                }
                FaceglowTab.TEETH -> {
                    FeatureToggleSliderRow("Teeth Whitening", state.teethWhitening) {
                        onStateChange(state.copy(teethWhitening = it))
                    }
                    FeatureToggleSliderRow("Teeth Brightness", state.teethBrightness) {
                        onStateChange(state.copy(teethBrightness = it))
                    }
                }
            }
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFF101217))
                .clipToBounds()
        ) {
            LazyRow(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 8.dp),
                contentPadding = PaddingValues(horizontal = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(FaceglowTab.entries) { tab ->
                    val selected = tab == activeTab
                    Column(
                        modifier = Modifier
                            .widthIn(min = 66.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (selected) ChampagneAccent.copy(alpha = 0.16f) else Color.Transparent)
                            .clickable { activeTab = tab }
                            .padding(horizontal = 10.dp, vertical = 8.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Icon(
                            imageVector = faceglowTabIcon(tab),
                            contentDescription = tab.label,
                            tint = if (selected) ChampagneAccent else TextMuted,
                            modifier = Modifier.size(19.dp)
                        )
                        Spacer(modifier = Modifier.height(3.dp))
                        Text(
                            text = tab.label,
                            color = if (selected) ChampagneAccent else TextMuted,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Medium,
                            maxLines = 1,
                            softWrap = false
                        )
                    }
                }
            }
        }
    }

    if (showExportDialog) {
        AlertDialog(
            onDismissRequest = { showExportDialog = false },
            containerColor = Color(0xFF14161D),
            title = {
                Text(
                    text = if (isVideoMode) "Export Video" else "Export Photo",
                    color = TextPrimary,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.SemiBold
                )
            },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(
                        text = if (isVideoMode) {
                            "Choose quality to save to Movies/faceglow"
                        } else {
                            "Choose quality to save to Pictures/faceglow"
                        },
                        color = TextMuted,
                        fontSize = 12.sp
                    )
                    val options = listOf("Original", "720p", "1080p", "4K")
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        options.forEach { res ->
                            val isSelected = selectedResolution == res
                            Surface(
                                onClick = { selectedResolution = res },
                                shape = RoundedCornerShape(10.dp),
                                color = if (isSelected) ChampagneAccent else Color.White.copy(alpha = 0.08f),
                                modifier = Modifier.weight(1f)
                            ) {
                                Box(
                                    contentAlignment = Alignment.Center,
                                    modifier = Modifier.padding(vertical = 10.dp)
                                ) {
                                    Text(
                                        text = res,
                                        color = if (isSelected) ObsidianBg else TextPrimary,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        maxLines = 1
                                    )
                                }
                            }
                        }
                    }
                    OutlinedButton(
                        onClick = {
                            showExportDialog = false
                            onExportClick(selectedResolution, true)
                        },
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Share,
                            contentDescription = null,
                            tint = ChampagneAccent,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Save & Share", color = TextPrimary, fontSize = 13.sp)
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        showExportDialog = false
                        onExportClick(selectedResolution, false)
                    },
                    shape = RoundedCornerShape(10.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = ChampagneAccent)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Download,
                        contentDescription = null,
                        tint = ObsidianBg,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = if (isVideoMode) "Download Video" else "Download Photo",
                        color = ObsidianBg,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            },
            dismissButton = {
                TextButton(onClick = { showExportDialog = false }) {
                    Text("Cancel", color = TextMuted)
                }
            }
        )
    }
}

@Composable
private fun CompactActionChip(
    label: String,
    icon: ImageVector,
    highlighted: Boolean = false,
    enabled: Boolean = true,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val bgColor = if (highlighted) {
        ChampagneAccent.copy(alpha = if (enabled) 0.18f else 0.08f)
    } else {
        Color.White.copy(alpha = 0.06f)
    }
    val contentColor = if (highlighted) {
        ChampagneAccent.copy(alpha = if (enabled) 1f else 0.4f)
    } else {
        TextPrimary
    }
    Surface(
        onClick = onClick,
        enabled = enabled,
        shape = RoundedCornerShape(9.dp),
        color = bgColor,
        modifier = modifier
            .height(34.dp)
            .border(
                width = 1.dp,
                color = if (highlighted) {
                    ChampagneAccent.copy(alpha = if (enabled) 0.45f else 0.15f)
                } else {
                    Color.White.copy(alpha = 0.08f)
                },
                shape = RoundedCornerShape(9.dp)
            )
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 6.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = label,
                tint = contentColor,
                modifier = Modifier.size(15.dp)
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(
                text = label,
                color = contentColor,
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                softWrap = false,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

private fun faceglowTabIcon(tab: FaceglowTab): ImageVector = when (tab) {
    FaceglowTab.SKIN -> Icons.Rounded.WbSunny
    FaceglowTab.GLOW -> Icons.Rounded.AutoAwesome
    FaceglowTab.FRECKLES -> Icons.Rounded.AutoFixHigh
    FaceglowTab.SMOOTH -> Icons.Rounded.BlurOn
    FaceglowTab.COMPLEXION -> Icons.Rounded.FaceRetouchingNatural
    FaceglowTab.LIPSTICK -> Icons.Rounded.Favorite
    FaceglowTab.LIP_SIZE -> Icons.Rounded.SentimentSatisfiedAlt
    FaceglowTab.EYELINER -> Icons.Rounded.Brush
    FaceglowTab.EYESHADOW -> Icons.Rounded.Palette
    FaceglowTab.MASCARA -> Icons.Rounded.Waves
    FaceglowTab.EYE_LENS -> Icons.Rounded.Visibility
    FaceglowTab.HAIR_COLOUR -> Icons.Rounded.ColorLens
    FaceglowTab.HAIRSTYLE -> Icons.Rounded.ContentCut
    FaceglowTab.FACE_SHAPE -> Icons.Rounded.CenterFocusWeak
    FaceglowTab.TEETH -> Icons.Rounded.Mood
}

@Composable
private fun FeatureToggleSliderRow(
    label: String,
    control: ToggleSlider,
    onUpdate: (ToggleSlider) -> Unit
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(text = label, color = TextPrimary, fontSize = 13.sp)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "${control.value}",
                    color = if (control.enabled) ChampagneAccent else TextMuted,
                    fontSize = 12.sp
                )
                Spacer(modifier = Modifier.width(8.dp))
                Switch(
                    checked = control.enabled,
                    onCheckedChange = { onUpdate(control.copy(enabled = it)) },
                    colors = SwitchDefaults.colors(
                        checkedThumbColor = ObsidianBg,
                        checkedTrackColor = ChampagneAccent
                    )
                )
            }
        }
        Slider(
            value = control.value.toFloat(),
            onValueChange = { onUpdate(control.copy(enabled = true, value = it.toInt())) },
            valueRange = 0f..100f,
            colors = SliderDefaults.colors(
                thumbColor = ChampagneAccent,
                activeTrackColor = ChampagneAccent
            )
        )
    }
}

@Composable
private fun PlainSliderRow(
    label: String,
    value: Int,
    onChange: (Int) -> Unit
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(text = label, color = TextPrimary, fontSize = 13.sp)
            Text(text = "$value", color = ChampagneAccent, fontSize = 12.sp)
        }
        Slider(
            value = value.toFloat(),
            onValueChange = { onChange(it.toInt()) },
            valueRange = 0f..100f,
            colors = SliderDefaults.colors(
                thumbColor = ChampagneAccent,
                activeTrackColor = ChampagneAccent
            )
        )
    }
}

@Composable
private fun ColorSwatchRow(
    label: String,
    swatches: List<NamedColor>,
    selected: Color,
    onSelect: (Color) -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp)
    ) {
        Text(text = label, color = TextMuted, fontSize = 12.sp, modifier = Modifier.padding(bottom = 8.dp))
        LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            items(swatches) { swatch ->
                val isSelected = swatch.color == selected
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(CircleShape)
                        .background(swatch.color)
                        .border(
                            width = if (isSelected) 2.5.dp else 1.dp,
                            color = if (isSelected) ChampagneAccent else Color.White.copy(alpha = 0.25f),
                            shape = CircleShape
                        )
                        .clickable { onSelect(swatch.color) }
                )
            }
        }
    }
}

@Composable
private fun ChipSelectorRow(
    label: String,
    options: List<String>,
    selected: String,
    onSelect: (String) -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp)
    ) {
        Text(text = label, color = TextMuted, fontSize = 12.sp, modifier = Modifier.padding(bottom = 6.dp))
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(options) { option ->
                val isSelected = option == selected
                Surface(
                    onClick = { onSelect(option) },
                    shape = RoundedCornerShape(10.dp),
                    color = if (isSelected) ChampagneAccent else Color.White.copy(alpha = 0.08f)
                ) {
                    Text(
                        text = option,
                        color = if (isSelected) ObsidianBg else TextPrimary,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                    )
                }
            }
        }
    }
}
