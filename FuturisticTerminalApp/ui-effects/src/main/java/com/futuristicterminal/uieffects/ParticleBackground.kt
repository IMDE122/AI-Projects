package com.futuristicterminal.uieffects

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.*
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.px
import kotlin.math.*
import kotlin.random.Random

@Composable
fun ParticleBackground(
    modifier: androidx.compose.ui.Modifier = androidx.compose.ui.Modifier,
    particleCount: Int = 150,
    primaryColor: androidx.compose.ui.graphics.Color = androidx.compose.ui.graphics.Color(0xFF00FFFF),
    secondaryColor: androidx.compose.ui.graphics.Color = androidx.compose.ui.graphics.Color(0xFFFF00FF),
    speed: Float = 1.0f,
    enableConnections: Boolean = true,
    connectionDistance: Float = 150f,
) {
    val density = LocalDensity.current
    val infiniteTransition = rememberInfiniteTransition(label = "particleAnimation")

    // Time animation for particle movement
    val time by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 20000, easing = androidx.compose.animation.core.LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Restart,
        ),
        label = "time"
    )

    // Mouse/touch position for interactive particles (optional)
    val mousePosition = remember { mutableStateOf<Offset?>(null) }

    // Initialize particles
    val particles = remember {
        (0 until particleCount).map { _ ->
            Particle(
                x = Random.nextFloat() * 1000,
                y = Random.nextFloat() * 1000,
                vx = (Random.nextFloat() - 0.5f) * 0.5f,
                vy = (Random.nextFloat() - 0.5f) * 0.5f,
                radius = Random.nextFloat() * 2 + 1,
                color = if (Random.nextBoolean()) primaryColor else secondaryColor,
                alpha = Random.nextFloat() * 0.5f + 0.2f,
                pulsePhase = Random.nextFloat() * 2 * PI,
                pulseSpeed = Random.nextFloat() * 0.02f + 0.01f,
            )
        }
    }

    // Update particle positions
    val updatedParticles = remember { mutableStateOf<MutableList<Particle>>(particles.toMutableList()) }

    // Animation loop for physics
    LaunchedEffect(time) {
        while (true) {
            val currentParticles = updatedParticles.value
            val canvasSize = Size(1000f, 1000f) // Will be scaled

            for (i in currentParticles.indices) {
                val p = currentParticles[i]

                // Apply velocity
                var newX = p.x + p.vx * speed
                var newY = p.y + p.vy * speed
                var newVx = p.vx
                var newVy = p.vy

                // Mouse interaction
                mousePosition.value?.let { mouse ->
                    val dx = mouse.x - newX
                    val dy = mouse.y - newY
                    val dist = sqrt(dx * dx + dy * dy)
                    if (dist < 200 && dist > 0) {
                        val force = (200 - dist) / 200 * 0.5
                        newVx += (dx / dist) * force
                        newVy += (dy / dist) * force
                    }
                }

                // Boundary wrapping with bounce
                if (newX < 0) { newX = 0; newVx *= -0.8 }
                if (newX > canvasSize.width) { newX = canvasSize.width; newVx *= -0.8 }
                if (newY < 0) { newY = 0; newVy *= -0.8 }
                if (newY > canvasSize.height) { newY = canvasSize.height; newVy *= -0.8 }

                // Damping
                newVx *= 0.999
                newVy *= 0.999

                // Pulse animation
                val newPulsePhase = p.pulsePhase + p.pulseSpeed

                currentParticles[i] = p.copy(
                    x = newX,
                    y = newY,
                    vx = newVx,
                    vy = newVy,
                    pulsePhase = newPulsePhase,
                )
            }

            updatedParticles.value = currentParticles.toMutableList()

            // Yield to avoid blocking
            kotlinx.coroutines.delay(16)
        }
    }

    Canvas(
        modifier = modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                androidx.compose.foundation.gestures.detectDragGestures { change, _ ->
                    mousePosition.value = Offset(change.position.x, change.position.y)
                    change.consume()
                }
            }
    ) {
        val canvasWidth = size.width
        val canvasHeight = size.height
        val scaleX = canvasWidth / 1000f
        val scaleY = canvasHeight / 1000f
        val scale = min(scaleX, scaleY)

        // Draw connections
        if (enableConnections) {
            val currentParticles = updatedParticles.value
            for (i in 0 until currentParticles.size) {
                val p1 = currentParticles[i]
                for (j in i + 1 until currentParticles.size) {
                    val p2 = currentParticles[j]
                    val dx = (p1.x - p2.x) * scale
                    val dy = (p1.y - p2.y) * scale
                    val dist = sqrt(dx * dx + dy * dy)

                    if (dist < connectionDistance * scale) {
                        val alpha = (1 - dist / (connectionDistance * scale)) * 0.15f
                        val color = Color(
                            red = (p1.color.red + p2.color.red) / 2,
                            green = (p1.color.green + p2.color.green) / 2,
                            blue = (p1.color.blue + p2.color.blue) / 2,
                            alpha = alpha
                        )
                        drawLine(
                            color = color,
                            start = Offset(p1.x * scale, p1.y * scale),
                            end = Offset(p2.x * scale, p2.y * scale),
                            strokeWidth = 0.5f,
                        )
                    }
                }
            }
        }

        // Draw particles
        val currentParticles = updatedParticles.value
        for (p in currentParticles) {
            val x = p.x * scale
            val y = p.y * scale
            val radius = p.radius * scale
            val pulse = (sin(p.pulsePhase) + 1) / 2 // 0 to 1
            val dynamicRadius = radius * (0.8f + 0.4f * pulse)
            val dynamicAlpha = p.alpha * (0.7f + 0.3f * pulse)

            // Outer glow
            val glowRadius = dynamicRadius * 3
            val glowPaint = Paint().apply {
                color = p.color.copy(alpha = dynamicAlpha * 0.3f)
                style = PaintingStyle.Fill
            }
            val radialGradient = RadialGradient(
                center = Offset(x, y),
                radius = glowRadius,
                colors = listOf(
                    p.color.copy(alpha = dynamicAlpha * 0.5f),
                    p.color.copy(alpha = 0f)
                ),
                positions = floatArrayOf(0f, 1f),
            )
            glowPaint.shader = radialGradient
            drawCircle(
                color = p.color.copy(alpha = dynamicAlpha * 0.5f),
                center = Offset(x, y),
                radius = glowRadius,
                style = PaintingStyle.Fill,
                shader = radialGradient
            )

            // Core particle
            drawCircle(
                color = p.color.copy(alpha = dynamicAlpha),
                center = Offset(x, y),
                radius = dynamicRadius,
            )
        }
    }
}

data class Particle(
    var x: Float,
    var y: Float,
    var vx: Float,
    var vy: Float,
    val radius: Float,
    val color: androidx.compose.ui.graphics.Color,
    val alpha: Float,
    var pulsePhase: Float,
    val pulseSpeed: Float,
)

// Alternative: GPU-accelerated particle system using Skia shaders
@Composable
fun GPUParticleBackground(
    modifier: androidx.compose.ui.Modifier = androidx.compose.ui.Modifier,
    particleCount: Int = 500,
    primaryColor: androidx.compose.ui.graphics.Color = androidx.compose.ui.graphics.Color(0xFF00FFFF),
    secondaryColor: androidx.compose.ui.graphics.Color = androidx.compose.ui.graphics.Color(0xFFFF00FF),
) {
    val infiniteTransition = rememberInfiniteTransition(label = "gpuParticleAnimation")

    val time by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 10000, easing = androidx.compose.animation.core.LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Restart,
        ),
        label = "gpuTime"
    )

    Canvas(modifier = modifier.fillMaxSize()) {
        val width = size.width
        val height = size.height

        // Use a shader for GPU-accelerated particles
        val shader = RuntimeEffect.createFromSource("""
            uniform float2 resolution;
            uniform float time;
            uniform float particleCount;
            uniform color4 primaryColor;
            uniform color4 secondaryColor;

            float hash(float2 p) {
                return fract(sin(dot(p, float2(127.1, 311.7))) * 43758.5453);
            }

            float noise(float2 p) {
                float2 i = floor(p);
                float2 f = fract(p);
                f = f * f * (3.0 - 2.0 * f);
                return mix(mix(hash(i), hash(i + float2(1, 0)), f.x),
                          mix(hash(i + float2(0, 1)), hash(i + float2(1, 1)), f.x), f.y);
            }

            float fbm(float2 p) {
                float value = 0.0;
                float amplitude = 0.5;
                for (int i = 0; i < 5; i++) {
                    value += amplitude * noise(p);
                    p *= 2.0;
                    amplitude *= 0.5;
                }
                return value;
            }

            half4 main(float2 xy) {
                float2 uv = xy / resolution;
                float2 center = float2(0.5, 0.5);

                // Multiple particle layers
                float particles = 0.0;
                float glow = 0.0;

                for (int i = 0; i < 10; i++) {
                    float layerTime = time * 0.1 + float(i) * 0.1;
                    float2 p = uv * 10.0 + float2(
                        sin(layerTime + float(i)) * 2.0,
                        cos(layerTime * 1.3 + float(i) * 1.7) * 2.0
                    );

                    float n = fbm(p + layerTime);
                    particles += smoothstep(0.95, 1.0, n) * (0.5 + 0.5 * sin(layerTime * 3.0 + float(i)));
                }

                // Add mouse interaction would go here

                // Color mixing
                half3 color = mix(primaryColor.rgb, secondaryColor.rgb, particles);
                float alpha = particles * 0.8;

                return half4(color, alpha);
            }
        """) ?: return@Canvas

        val primaryColor4 = primaryColor.toArgb()
        val secondaryColor4 = secondaryColor.toArgb()

        drawIntoCanvas {
            it.drawShader(
                shader.makeShader(
                    android.renderscript.Float2(size.width, size.height),
                    time,
                    particleCount.toFloat(),
                    androidx.compose.ui.graphics.Color(primaryColor4),
                    androidx.compose.ui.graphics.Color(secondaryColor4),
                )!!,
                androidx.compose.ui.graphics.Rect(0f, 0f, width, height),
            )
        }
    }
}

// Scanline effect for CRT monitor aesthetic
@Composable
fun ScanlineOverlay(
    modifier: androidx.compose.ui.Modifier = androidx.compose.ui.Modifier,
    intensity: Float = 0.15f,
    speed: Float = 1.0f,
    color: androidx.compose.ui.graphics.Color = androidx.compose.ui.graphics.Color.White,
) {
    val infiniteTransition = rememberInfiniteTransition(label = "scanlineAnimation")

    val offset by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 4f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = (2000 / speed).toLong(), easing = androidx.compose.animation.core.LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Restart,
        ),
        label = "scanlineOffset"
    )

    Canvas(
        modifier = modifier.fillMaxSize(),
    ) {
        val width = size.width
        val height = size.height
        val lineHeight = 4f
        val spacing = 4f

        for (y in 0..(height / (lineHeight + spacing)).toInt()) {
            val lineY = y * (lineHeight + spacing) + offset
            if (lineY < height && lineY + lineHeight > 0) {
                drawRect(
                    color = color.copy(alpha = intensity),
                    topLeft = Offset(0f, max(0f, lineY)),
                    size = androidx.compose.ui.geometry.Size(width, min(lineHeight, height - lineY)),
                )
            }
        }
    }
}

// Glitch effect
@Composable
fun GlitchEffect(
    modifier: androidx.compose.ui.Modifier = androidx.compose.ui.Modifier,
    intensity: Float = 0.02f,
    frequency: Float = 0.1f,
    color: androidx.compose.ui.graphics.Color = androidx.compose.ui.graphics.Color(0xFF00FFFF),
) {
    val infiniteTransition = rememberInfiniteTransition(label = "glitchAnimation")

    val glitchOffset by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 5000, easing = androidx.compose.animation.core.LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Restart,
        ),
        label = "glitchOffset"
    )

    // Only render glitch occasionally
    val shouldGlitch = remember { mutableStateOf(false) }

    LaunchedEffect(glitchOffset) {
        while (true) {
            shouldGlitch.value = Random.nextFloat() < frequency
            delay((1000 / frequency).toLong())
        }
    }

    if (shouldGlitch.value) {
        Canvas(
            modifier = modifier.fillMaxSize(),
        ) {
            val width = size.width
            val height = size.height

            // Random horizontal shifts
            val sliceCount = (height * intensity).toInt().coerceAtLeast(1)
            for (i in 0 until sliceCount) {
                val y = Random.nextFloat() * height
                val sliceHeight = Random.nextFloat() * 20 + 2
                val offset = (Random.nextFloat() - 0.5f) * width * 0.1f

                drawRect(
                    color = color.copy(alpha = 0.3f),
                    topLeft = Offset(offset, y),
                    size = androidx.compose.ui.geometry.Size(width - abs(offset), sliceHeight),
                )
            }

            // RGB shift
            val shiftAmount = (Random.nextFloat() - 0.5f) * 10
            drawRect(
                color = androidx.compose.ui.graphics.Color(0xFF0000FF).copy(alpha = 0.1f),
                topLeft = Offset(shiftAmount, 0f),
                size = androidx.compose.ui.geometry.Size(width, height),
            )
            drawRect(
                color = androidx.compose.ui.graphics.Color(0xFFFF0000).copy(alpha = 0.1f),
                topLeft = Offset(-shiftAmount, 0f),
                size = androidx.compose.ui.geometry.Size(width, height),
            )
        }
    }
}