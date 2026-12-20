package com.beautystudio.app.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CameraAlt
import androidx.compose.material.icons.rounded.PhotoLibrary
import androidx.compose.material.icons.rounded.VideoLibrary
import androidx.compose.material.icons.rounded.Videocam
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.beautystudio.app.model.INDIAN_STUDIO_MODELS
import com.beautystudio.app.model.StudioModelPreset

private val ObsidianBg = Color(0xFF0B0C0F)
private val ChampagneAccent = Color(0xFFE8B4A0)
private val WarmCreamText = Color(0xFFF5F2EE)
private val MutedText = Color(0xFFB8B3AC)

/**
 * First display page of the app — prominently titled "AI BeautyStudio".
 */
@Composable
fun BeautyStudioHomeScreen(
    selectedModel: StudioModelPreset,
    onSelectModel: (StudioModelPreset) -> Unit,
    onOpenPhotoStudio: () -> Unit,
    onOpenVideoStudio: () -> Unit,
    onOpenCamera: () -> Unit,
    onImportPhoto: () -> Unit,
    onImportVideo: () -> Unit
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(ObsidianBg)
    ) {
        // Full-bleed Close-Up Hero Portrait Background
        Image(
            painter = painterResource(id = selectedModel.drawableRes),
            contentDescription = selectedModel.name,
            contentScale = ContentScale.Crop,
            alignment = Alignment.TopCenter,
            modifier = Modifier.fillMaxSize()
        )

        // Editorial dark gradient scrim for crisp contrast
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        colorStops = arrayOf(
                            0.0f to ObsidianBg.copy(alpha = 0.65f),
                            0.25f to Color.Transparent,
                            0.52f to ObsidianBg.copy(alpha = 0.35f),
                            0.80f to ObsidianBg.copy(alpha = 0.94f),
                            1.0f to ObsidianBg
                        )
                    )
                )
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .systemBarsPadding()
                .padding(horizontal = 20.dp, vertical = 18.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // Top Title Header — First Display Page Name
            Column(
                modifier = Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.Start
            ) {
                Text(
                    text = "AI BeautyStudio",
                    color = WarmCreamText,
                    fontSize = 34.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = (-0.5).sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = "Photo · Video · Makeup Studio",
                    color = MutedText,
                    fontSize = 13.sp,
                    modifier = Modifier.padding(top = 2.dp)
                )
            }

            // Bottom Actions & Close-Up Indian Studio Model Selector
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                // Studio Model Switcher
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Studio Models",
                            color = WarmCreamText,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        Text(
                            text = "${selectedModel.name} · ${selectedModel.subtitle}",
                            color = ChampagneAccent,
                            fontSize = 11.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    LazyRow(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        items(INDIAN_STUDIO_MODELS) { model ->
                            val isSelected = model.id == selectedModel.id
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                modifier = Modifier
                                    .width(74.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .clickable {
                                        onSelectModel(model)
                                    }
                            ) {
                                Image(
                                    painter = painterResource(id = model.drawableRes),
                                    contentDescription = "${model.name} - ${model.subtitle}",
                                    contentScale = ContentScale.Crop,
                                    alignment = Alignment.TopCenter,
                                    modifier = Modifier
                                        .size(66.dp)
                                        .clip(RoundedCornerShape(14.dp))
                                        .border(
                                            width = if (isSelected) 2.dp else 1.dp,
                                            color = if (isSelected) ChampagneAccent else Color.White.copy(alpha = 0.22f),
                                            shape = RoundedCornerShape(14.dp)
                                        )
                                )
                                Text(
                                    text = model.name,
                                    color = if (isSelected) ChampagneAccent else WarmCreamText,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Medium,
                                    maxLines = 1,
                                    modifier = Modifier.padding(top = 4.dp)
                                )
                            }
                        }
                    }
                }

                // Primary CTA
                Button(
                    onClick = onOpenPhotoStudio,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = ChampagneAccent),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp)
                ) {
                    Text(
                        text = "Open AI BeautyStudio",
                        color = ObsidianBg,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1
                    )
                }

                // Secondary Studio Mode Buttons (2x2 grid for clear Video & Photo import)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    ModeQuickButton(
                        label = "Import Photo",
                        icon = Icons.Rounded.PhotoLibrary,
                        onClick = onImportPhoto,
                        modifier = Modifier.weight(1f)
                    )
                    ModeQuickButton(
                        label = "Import Video",
                        icon = Icons.Rounded.VideoLibrary,
                        onClick = onImportVideo,
                        modifier = Modifier.weight(1f)
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    ModeQuickButton(
                        label = "Video Studio",
                        icon = Icons.Rounded.Videocam,
                        onClick = onOpenVideoStudio,
                        modifier = Modifier.weight(1f)
                    )
                    ModeQuickButton(
                        label = "Live Camera",
                        icon = Icons.Rounded.CameraAlt,
                        onClick = onOpenCamera,
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }
    }
}

@Composable
private fun ModeQuickButton(
    label: String,
    icon: ImageVector,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        onClick = onClick,
        color = Color(0xCC161820),
        shape = RoundedCornerShape(12.dp),
        modifier = modifier
            .height(46.dp)
            .border(1.dp, Color.White.copy(alpha = 0.1f), RoundedCornerShape(12.dp))
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 8.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = label,
                tint = ChampagneAccent,
                modifier = Modifier.size(18.dp)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = label,
                color = WarmCreamText,
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}
