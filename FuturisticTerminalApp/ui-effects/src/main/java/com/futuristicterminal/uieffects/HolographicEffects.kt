package com.futuristicterminal.uieffects

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.*
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.px
import androidx.compose.ui.unit.sp
import kotlin.math.*

// Holographic panel with border glow
@Composable
fun HolographicPanel(
    modifier: Modifier = Modifier,
    borderColor: Color = Color(0xFF00FFFF),
    backgroundColor: Color = Color(0x800A0A0F),
    cornerRadius: Float = 8.dp.toPx(),
    borderWidth: Float = 2.dp.toPx(),
    glowRadius: Float = 16.dp.toPx(),
    content: @Composable () -> Unit,
) {
    val infiniteTransition = rememberInfiniteTransition(label = "holographicPanel")

    val glowPulse by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2000, easing = androidx.compose.animation.core.LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Reverse,
        ),
        label = "glowPulse"
    )

    val scanlineOffset by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 8f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 4000, easing = androidx.compose.animation.core.LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Restart,
        ),
        label = "scanlineOffset"
    )

    Box(
        modifier = modifier
            .padding(borderWidth / 2)
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val width = size.width
            val height = size.height
            val radius = cornerRadius

            // Outer glow
            val glowAlpha = (0.3f + 0.2f * sin(glowPulse * 2 * PI))
            val glowPaint = Paint().apply {
                style = PaintingStyle.Stroke
                strokeWidth = borderWidth * 2
                color = borderColor.copy(alpha = glowAlpha)
            }

            // Draw multiple glow layers
            for (i in 1..3) {
                val layerRadius = radius + i * 2
                val layerAlpha = glowAlpha * (1f - i * 0.25f)
                drawRoundRect(
                    color = borderColor.copy(alpha = layerAlpha),
                    topLeft = Offset(0f, 0f),
                    size = Size(width, height),
                    cornerRadius = CornerRadius(layerRadius, layerRadius),
                    style = Stroke(width = borderWidth + i * 2),
                )
            }

            // Main border
            drawRoundRect(
                color = borderColor,
                topLeft = Offset(0f, 0f),
                size = Size(width, height),
                cornerRadius = CornerRadius(radius, radius),
                style = Stroke(width = borderWidth),
            )

            // Inner background
            drawRoundRect(
                color = backgroundColor,
                topLeft = Offset(borderWidth, borderWidth),
                size = Size(width - borderWidth * 2, height - borderWidth * 2),
                cornerRadius = CornerRadius(radius - borderWidth, radius - borderWidth),
            )

            // Scanlines
            val lineSpacing = 4f
            val lineHeight = 1f
            for (y in 0..(height / (lineSpacing + lineHeight)).toInt()) {
                val lineY = y * (lineSpacing + lineHeight) + scanlineOffset
                if (lineY < height && lineY + lineHeight > 0) {
                    drawLine(
                        color = Color.White.copy(alpha = 0.02f),
                        start = Offset(borderWidth, max(borderWidth, lineY)),
                        end = Offset(width - borderWidth, max(borderWidth, lineY)),
                        strokeWidth = lineHeight,
                    )
                }
            }

            // Corner accents
            val accentSize = 20f
            val accentColor = borderColor.copy(alpha = 0.8f)
            // Top-left
            drawLine(color = accentColor, start = Offset(borderWidth, borderWidth + accentSize), end = Offset(borderWidth, borderWidth), strokeWidth = 2f)
            drawLine(color = accentColor, start = Offset(borderWidth, borderWidth), end = Offset(borderWidth + accentSize, borderWidth), strokeWidth = 2f)
            // Top-right
            drawLine(color = accentColor, start = Offset(width - borderWidth - accentSize, borderWidth), end = Offset(width - borderWidth, borderWidth), strokeWidth = 2f)
            drawLine(color = accentColor, start = Offset(width - borderWidth, borderWidth), end = Offset(width - borderWidth, borderWidth + accentSize), strokeWidth = 2f)
            // Bottom-left
            drawLine(color = accentColor, start = Offset(borderWidth, height - borderWidth - accentSize), end = Offset(borderWidth, height - borderWidth), strokeWidth = 2f)
            drawLine(color = accentColor, start = Offset(borderWidth, height - borderWidth), end = Offset(borderWidth + accentSize, height - borderWidth), strokeWidth = 2f)
            // Bottom-right
            drawLine(color = accentColor, start = Offset(width - borderWidth - accentSize, height - borderWidth), end = Offset(width - borderWidth, height - borderWidth), strokeWidth = 2f)
            drawLine(color = accentColor, start = Offset(width - borderWidth, height - borderWidth - accentSize), end = Offset(width - borderWidth, height - borderWidth), strokeWidth = 2f)
        }

        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(borderWidth + 8.dp)
        ) {
            content()
        }
    }
}

// Holographic button
@Composable
fun HolographicButton(
    modifier: Modifier = Modifier,
    text: String,
    onClick: () -> Unit,
    primaryColor: Color = Color(0xFF00FFFF),
    backgroundColor: Color = Color(0x800A0A0F),
    enabled: Boolean = true,
) {
    val infiniteTransition = rememberInfiniteTransition(label = "holographicButton")

    val hoverGlow by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1500, easing = androidx.compose.animation.core.LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Reverse,
        ),
        label = "hoverGlow"
    )

    val pressScale = remember { mutableStateOf(1f) }

    val isHovered = remember { mutableStateOf(false) }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(48.dp)
            .graphicsLayer {
                scaleX = pressScale.value
                scaleY = pressScale.value
            }
            .pointerInput(Unit) {
                androidx.compose.foundation.gestures.detectTapGestures(
                    onPress = { pressScale.value = 0.95f },
                    onRelease = { pressScale.value = 1f; if (enabled) onClick() },
                    onCancel = { pressScale.value = 1f },
                )
            }
            .onHover { isHovered.value = it }
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val width = size.width
            val height = size.height
            val radius = 8.dp.toPx()
            val borderWidth = 2.dp.toPx()

            val alpha = if (enabled) 1f else 0.4f
            val glowAlpha = if (isHovered.value) (0.5f + 0.3f * sin(hoverGlow * 2 * PI)) else 0.2f

            // Background
            drawRoundRect(
                color = backgroundColor.copy(alpha = alpha),
                topLeft = Offset(0f, 0f),
                size = Size(width, height),
                cornerRadius = CornerRadius(radius, radius),
            )

            // Border with glow
            drawRoundRect(
                color = primaryColor.copy(alpha = glowAlpha * alpha),
                topLeft = Offset(0f, 0f),
                size = Size(width, height),
                cornerRadius = CornerRadius(radius, radius),
                style = Stroke(width = borderWidth),
            )

            // Inner highlight
            drawRoundRect(
                color = primaryColor.copy(alpha = 0.1f * alpha),
                topLeft = Offset(borderWidth, borderWidth),
                size = Size(width - borderWidth * 2, height / 2),
                cornerRadius = CornerRadius(radius - borderWidth, radius - borderWidth),
            )
        }

        androidx.compose.foundation.layout.Box(
            modifier = Modifier.fillMaxSize(),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = text,
                color = primaryColor.copy(alpha = if (enabled) 1f else 0.5f),
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium,
                fontFamily = FontFamily.Monospace,
            )
        }
    }
}

// Holographic tab
@Composable
fun HolographicTab(
    modifier: Modifier = Modifier,
    text: String,
    isSelected: Boolean,
    onClick: () -> Unit,
    primaryColor: Color = Color(0xFF00FFFF),
    backgroundColor: Color = Color(0x800A0A0F),
    accentColor: Color = Color(0xFFFF00FF),
) {
    val infiniteTransition = rememberInfiniteTransition(label = "holographicTab")

    val selectionGlow by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1000, easing = androidx.compose.animation.core.LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Reverse,
        ),
        label = "selectionGlow"
    )

    val isHovered = remember { mutableStateOf(false) }

    Box(
        modifier = modifier
            .padding(horizontal = 8.dp, vertical = 4.dp)
            .pointerInput(Unit) {
                androidx.compose.foundation.gestures.detectTapGestures(onTap = onClick)
            }
            .onHover { isHovered.value = it }
    ) {
        Canvas(modifier = Modifier
            .fillMaxWidth()
            .height(36.dp)
            .padding(horizontal = 4.dp)
        ) {
            val width = size.width
            val height = size.height
            val radius = 6.dp.toPx()
            val borderWidth = 1.5.dp.toPx()

            val tabColor = if (isSelected) primaryColor else (if (isHovered.value) accentColor else primaryColor)
            val bgAlpha = if (isSelected) 0.3f else (if (isHovered.value) 0.15f else 0.05f)
            val borderAlpha = if (isSelected) 1f else (if (isHovered.value) 0.7f else 0.3f)

            // Background
            drawRoundRect(
                color = tabColor.copy(alpha = bgAlpha),
                topLeft = Offset(0f, 0f),
                size = Size(width, height),
                cornerRadius = CornerRadius(radius, radius),
            )

            // Border
            drawRoundRect(
                color = tabColor.copy(alpha = borderAlpha),
                topLeft = Offset(0f, 0f),
                size = Size(width, height),
                cornerRadius = CornerRadius(radius, radius),
                style = Stroke(width = borderWidth),
            )

            // Selection indicator
            if (isSelected) {
                val indicatorHeight = 3.dp.toPx()
                val glowAlpha = 0.5f + 0.3f * sin(selectionGlow * 2 * PI)
                drawRoundRect(
                    color = tabColor.copy(alpha = glowAlpha),
                    topLeft = Offset(4.dp.toPx(), height - indicatorHeight),
                    size = Size(width - 8.dp.toPx(), indicatorHeight),
                    cornerRadius = CornerRadius(indicatorHeight / 2, indicatorHeight / 2),
                )
            }
        }

        androidx.compose.foundation.layout.Box(
            modifier = Modifier.fillMaxSize(),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = text,
                color = if (isSelected) primaryColor else (if (isHovered.value) accentColor else primaryColor.copy(alpha = 0.7f)),
                fontSize = 12.sp,
                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                fontFamily = FontFamily.Monospace,
                maxLines = 1,
                overflow = androidx.compose.ui.text.TextOverflow.Ellipsis,
            )
        }
    }
}

// Holographic progress bar
@Composable
fun HolographicProgressBar(
    modifier: Modifier = Modifier,
    progress: Float, // 0 to 1
    primaryColor: Color = Color(0xFF00FFFF),
    backgroundColor: Color = Color(0x800A0A0F),
    showPercentage: Boolean = true,
) {
    val infiniteTransition = rememberInfiniteTransition(label = "holographicProgress")

    val pulse by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1000, easing = androidx.compose.animation.core.LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Restart,
        ),
        label = "pulse"
    )

    Box(modifier = modifier.fillMaxWidth().height(8.dp)) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val width = size.width
            val height = size.height
            val radius = height / 2

            // Background track
            drawRoundRect(
                color = backgroundColor,
                topLeft = Offset(0f, 0f),
                size = Size(width, height),
                cornerRadius = CornerRadius(radius, radius),
            )

            // Progress fill
            val progressWidth = width * progress.coerceIn(0f, 1f)
            if (progressWidth > 0) {
                drawRoundRect(
                    color = primaryColor,
                    topLeft = Offset(0f, 0f),
                    size = Size(progressWidth, height),
                    cornerRadius = CornerRadius(radius, radius),
                )

                // Animated shine
                val shineX = (progressWidth + sin(pulse * 2 * PI) * 20) % progressWidth
                drawLine(
                    color = Color.White.copy(alpha = 0.5f),
                    start = Offset(shineX, 0f),
                    end = Offset(shineX + 20, height),
                    strokeWidth = 2f,
                )
            }

            // Border
            drawRoundRect(
                color = primaryColor.copy(alpha = 0.5f),
                topLeft = Offset(0f, 0f),
                size = Size(width, height),
                cornerRadius = CornerRadius(radius, radius),
                style = Stroke(width = 1.dp.toPx()),
            )
        }

        if (showPercentage) {
            androidx.compose.foundation.layout.Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "${(progress * 100).toInt()}%",
                    color = primaryColor,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                )
            }
        }
    }
}

// Holographic card
@Composable
fun HolographicCard(
    modifier: Modifier = Modifier,
    title: String,
    subtitle: String? = null,
    primaryColor: Color = Color(0xFF00FFFF),
    backgroundColor: Color = Color(0x800A0A0F),
    onClick: (() -> Unit)? = null,
    content: @Composable () -> Unit,
) {
    val isHovered = remember { mutableStateOf(false) }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .pointerInput(Unit) {
                onClick?.let { click ->
                    androidx.compose.foundation.gestures.detectTapGestures(onTap = click)
                }
            }
            .onHover { isHovered.value = it }
    ) {
        HolographicPanel(
            modifier = Modifier.fillMaxSize(),
            borderColor = primaryColor.copy(alpha = if (isHovered.value) 1f else 0.5f),
            backgroundColor = backgroundColor.copy(alpha = if (isHovered.value) 1f else 0.8f),
        ) {
            androidx.compose.foundation.layout.Column(
                modifier = Modifier.fillMaxSize().padding(16.dp),
                verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(8.dp)
            ) {
                // Header
                androidx.compose.foundation.layout.Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    androidx.compose.foundation.layout.Column(
                        verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(4.dp)
                    ) {
                        Text(
                            text = title,
                            color = primaryColor,
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                        )
                        subtitle?.let {
                            Text(
                                text = it,
                                color = primaryColor.copy(alpha = 0.7f),
                                fontSize = 12.sp,
                                fontFamily = FontFamily.Monospace,
                            )
                        }
                    }

                    if (onClick != null) {
                        androidx.compose.material3.Icon(
                            imageVector = androidx.compose.material.icons.Icons.Default.ArrowForwardIos,
                            contentDescription = "Open",
                            tint = primaryColor.copy(alpha = 0.7f),
                            modifier = Modifier.size(20.dp),
                        )
                    }
                }

                content()
            }
        }
    }
}

// Floating holographic orb
@Composable
fun HolographicOrb(
    modifier: Modifier = Modifier,
    size: Float = 100.dp.toPx(),
    primaryColor: Color = Color(0xFF00FFFF),
    secondaryColor: Color = Color(0xFFFF00FF),
    rotationSpeed: Float = 1f,
) {
    val infiniteTransition = rememberInfiniteTransition(label = "holographicOrb")

    val rotation by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = (10000 / rotationSpeed).toLong(), easing = androidx.compose.animation.core.LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Restart,
        ),
        label = "rotation"
    )

    val pulse by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2000, easing = androidx.compose.animation.core.LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Reverse,
        ),
        label = "pulse"
    )

    Canvas(modifier = modifier.size(size)) {
        val center = Offset(size / 2, size / 2)
        val radius = size / 2

        // Outer ring
        val ringRadius = radius * (0.9f + 0.1f * sin(pulse * 2 * PI))
        drawCircle(
            color = primaryColor.copy(alpha = 0.3f + 0.2f * sin(pulse * 2 * PI)),
            center = center,
            radius = ringRadius,
            style = Stroke(width = 2.dp.toPx()),
        )

        // Middle ring rotating
        val middleRadius = radius * 0.6f
        val segments = 12
        for (i in 0 until segments) {
            val angle = (i * 360f / segments + rotation) * PI / 180
            val segmentAlpha = (sin(angle + pulse * 2 * PI) + 1) / 2 * 0.5f + 0.2f
            drawArc(
                color = secondaryColor.copy(alpha = segmentAlpha),
                center = center,
                radius = middleRadius,
                startAngle = i * 360f / segments + rotation,
                sweepAngle = 360f / segments * 0.5f,
                useCenter = false,
                style = Stroke(width = 3.dp.toPx(), cap = StrokeCap.Round),
            )
        }

        // Inner core
        val coreRadius = radius * 0.3f * (0.9f + 0.1f * sin(pulse * 4 * PI))
        val radialGradient = RadialGradient(
            center = center,
            radius = coreRadius,
            colors = listOf(
                primaryColor.copy(alpha = 0.8f),
                secondaryColor.copy(alpha = 0.4f),
                Color.Transparent
            ),
            positions = floatArrayOf(0f, 0.5f, 1f),
        )
        drawCircle(
            color = primaryColor,
            center = center,
            radius = coreRadius,
            shader = radialGradient,
        )

        // Particles orbiting
        val particleCount = 8
        for (i in 0 until particleCount) {
            val angle = (i * 360f / particleCount + rotation * 1.5f) * PI / 180
            val orbitRadius = radius * (0.7f + 0.1f * sin(pulse * 2 * PI + i))
            val particleX = center.x + cos(angle) * orbitRadius
            val particleY = center.y + sin(angle) * orbitRadius
            val particleRadius = 3.dp.toPx() * (0.8f + 0.4f * sin(pulse * 4 * PI + i))

            drawCircle(
                color = if (i % 2 == 0) primaryColor else secondaryColor,
                center = Offset(particleX, particleY),
                radius = particleRadius,
            )
        }
    }
}