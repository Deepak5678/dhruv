package com.luminastudio.beauty.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.luminastudio.beauty.model.BeautyState
import com.luminastudio.beauty.model.BeautyTab
import com.luminastudio.beauty.model.ToggleSlider

private val ObsidianBg = Color(0xFF0B0C0F)
private val GlassSurface = Color(0xEA12141A)
private val ChampagneAccent = Color(0xFFE8B4A0)

@Composable
fun BeautyStudioScreen(
    state: BeautyState,
    onStateChange: (BeautyState) -> Unit,
    onSaveClick: () -> Unit,
    onUndoClick: () -> Unit,
    onRedoClick: () -> Unit,
    onResetClick: () -> Unit,
    onImportClick: () -> Unit = {},
    previewContent: @Composable BoxScope.() -> Unit
) {
    var activeTab by remember { mutableStateOf(BeautyTab.SKIN) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(ObsidianBg)
            .systemBarsPadding()
    ) {
        // Top Action Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(56.dp)
                .padding(horizontal = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = "Lumina",
                color = Color(0xFFF5F2EE),
                fontSize = 22.sp,
                fontWeight = FontWeight.SemiBold
            )

            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                TextButton(onClick = onImportClick) { Text("Import", color = Color.White, fontSize = 12.sp) }
                TextButton(onClick = onUndoClick) { Text("Undo", color = Color.White, fontSize = 12.sp) }
                TextButton(onClick = onRedoClick) { Text("Redo", color = Color.White, fontSize = 12.sp) }
                TextButton(onClick = onResetClick) { Text("Reset", color = Color.White, fontSize = 12.sp) }
                Button(
                    onClick = onSaveClick,
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = ChampagneAccent)
                ) {
                    Text("Save", color = ObsidianBg, fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
                }
            }
        }

        // Large Photo / Video Preview Stage
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .background(Color(0xFF07080A)),
            contentAlignment = Alignment.Center,
            content = previewContent
        )

        // Dedicated Tool Panel
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = 220.dp)
                .background(GlassSurface)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 12.dp)
        ) {
            Text(
                text = activeTab.label,
                color = Color(0xFFF5F2EE),
                fontSize = 15.sp,
                fontWeight = FontWeight.SemiBold
            )
            Spacer(modifier = Modifier.height(6.dp))
            when (activeTab) {
                BeautyTab.SKIN -> {
                    FeatureToggleSliderRow("Skin Brightness", state.skinBrightness) {
                        onStateChange(state.copy(skinBrightness = it))
                    }
                    FeatureToggleSliderRow("Natural Whitening", state.skinWhitening) {
                        onStateChange(state.copy(skinWhitening = it))
                    }
                    FeatureToggleSliderRow("Skin Tone", state.skinTone) {
                        onStateChange(state.copy(skinTone = it))
                    }
                    FeatureToggleSliderRow("Face Shine Control", state.faceShineControl) {
                        onStateChange(state.copy(faceShineControl = it))
                    }
                }
                BeautyTab.GLOW -> {
                    FeatureToggleSliderRow("Facial Glow", state.facialGlow) {
                        onStateChange(state.copy(facialGlow = it))
                    }
                    FeatureToggleSliderRow("Natural Retouching", state.naturalRetouch) {
                        onStateChange(state.copy(naturalRetouch = it))
                    }
                    FeatureToggleSliderRow("Skin Texture", state.skinTexture) {
                        onStateChange(state.copy(skinTexture = it))
                    }
                }
                BeautyTab.FRECKLES -> {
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
                BeautyTab.SMOOTH -> {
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
                BeautyTab.COMPLEXION -> {
                    FeatureToggleSliderRow(
                        "Complexion Balance",
                        ToggleSlider(state.complexionEnabled, state.complexionIntensity)
                    ) {
                        onStateChange(state.copy(complexionEnabled = it.enabled, complexionIntensity = it.value))
                    }
                }
                BeautyTab.LIPSTICK -> {
                    FeatureToggleSliderRow(
                        "Lipstick Intensity",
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
                BeautyTab.LIP_SIZE -> {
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
                }
                BeautyTab.EYELINER -> {
                    FeatureToggleSliderRow(
                        "Eyeliner Intensity",
                        ToggleSlider(state.eyelinerEnabled, state.eyelinerIntensity)
                    ) {
                        onStateChange(state.copy(eyelinerEnabled = it.enabled, eyelinerIntensity = it.value))
                    }
                    FeatureToggleSliderRow("Under-Eye Makeup", state.underEyeMakeup) {
                        onStateChange(state.copy(underEyeMakeup = it))
                    }
                }
                BeautyTab.EYESHADOW -> {
                    FeatureToggleSliderRow(
                        "Eyeshadow Intensity",
                        ToggleSlider(state.eyeshadowEnabled, state.eyeshadowIntensity)
                    ) {
                        onStateChange(state.copy(eyeshadowEnabled = it.enabled, eyeshadowIntensity = it.value))
                    }
                }
                BeautyTab.MASCARA -> {
                    FeatureToggleSliderRow(
                        "Eyelash Length",
                        ToggleSlider(state.mascaraEnabled, state.mascaraLength)
                    ) {
                        onStateChange(state.copy(mascaraEnabled = it.enabled, mascaraLength = it.value))
                    }
                    FeatureToggleSliderRow(
                        "Eyelash Volume",
                        ToggleSlider(state.mascaraEnabled, state.mascaraVolume)
                    ) {
                        onStateChange(state.copy(mascaraEnabled = it.enabled, mascaraVolume = it.value))
                    }
                }
                BeautyTab.EYE_LENS -> {
                    FeatureToggleSliderRow(
                        "Lens Intensity",
                        ToggleSlider(state.eyeLensEnabled, state.eyeLensIntensity)
                    ) {
                        onStateChange(state.copy(eyeLensEnabled = it.enabled, eyeLensIntensity = it.value))
                    }
                }
                BeautyTab.HAIR_COLOUR -> {
                    FeatureToggleSliderRow(
                        "Hair Colour Intensity",
                        ToggleSlider(state.hairColourEnabled, state.hairColourIntensity)
                    ) {
                        onStateChange(state.copy(hairColourEnabled = it.enabled, hairColourIntensity = it.value))
                    }
                }
                BeautyTab.HAIRSTYLE -> {
                    FeatureToggleSliderRow(
                        "Hairstyle Overlay",
                        ToggleSlider(state.hairstyleId != "none", 90)
                    ) {
                        onStateChange(state.copy(hairstyleId = if (it.enabled) "bobCut" else "none"))
                    }
                }
                BeautyTab.FACE_SHAPE -> {
                    FeatureToggleSliderRow("Face Slimming", state.faceSlimming) {
                        onStateChange(state.copy(faceSlimming = it))
                    }
                    FeatureToggleSliderRow("Jawline", state.jawline) {
                        onStateChange(state.copy(jawline = it))
                    }
                    FeatureToggleSliderRow("Nose Width", state.noseWidth) {
                        onStateChange(state.copy(noseWidth = it))
                    }
                    FeatureToggleSliderRow("Smile Enhancement", state.smileEnhancement) {
                        onStateChange(state.copy(smileEnhancement = it))
                    }
                }
                BeautyTab.TEETH -> {
                    FeatureToggleSliderRow("Teeth Whitening", state.teethWhitening) {
                        onStateChange(state.copy(teethWhitening = it))
                    }
                    FeatureToggleSliderRow("Teeth Brightness", state.teethBrightness) {
                        onStateChange(state.copy(teethBrightness = it))
                    }
                }
            }
        }

        // Horizontal Scrolling Bottom Beauty Toolbar
        LazyRow(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFF101217))
                .padding(vertical = 8.dp),
            contentPadding = PaddingValues(horizontal = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(BeautyTab.entries) { tab ->
                val selected = tab == activeTab
                Column(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (selected) ChampagneAccent.copy(alpha = 0.16f) else Color.Transparent)
                        .clickable { activeTab = tab }
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = tab.label,
                        color = if (selected) ChampagneAccent else Color(0xFFB4AFA8),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium
                    )
                }
            }
        }
    }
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
            Text(text = label, color = Color(0xFFF5F2EE), fontSize = 13.sp)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "${control.value}",
                    color = if (control.enabled) ChampagneAccent else Color(0xFF8D8A86),
                    fontSize = 12.sp
                )
                Spacer(modifier = Modifier.width(8.dp))
                Switch(
                    checked = control.enabled,
                    onCheckedChange = { onUpdate(control.copy(enabled = it)) }
                )
            }
        }
        Slider(
            value = control.value.toFloat(),
            onValueChange = { onUpdate(control.copy(enabled = true, value = it.toInt())) },
            valueRange = 0f..100f
        )
    }
}
