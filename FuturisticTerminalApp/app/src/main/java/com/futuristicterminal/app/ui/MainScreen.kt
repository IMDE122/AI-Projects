package com.futuristicterminal.app.ui

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.ArrowForward
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Terminal
import androidx.compose.material.icons.filled.Warning
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.graphics.drawscope.drawRect
import androidx.compose.ui.graphics.drawscope.drawLine
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEvent
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.px
import androidx.compose.ui.unit.sp
import com.futuristicterminal.ai.AgentType
import com.futuristicterminal.app.viewmodel.MainViewModel
import com.futuristicterminal.shared.theme.DefaultThemes
import com.futuristicterminal.shared.theme.NeonColors
import com.futuristicterminal.shared.theme.NeonTheme
import com.futuristicterminal.shared.theme.rememberNeonTheme
import com.futuristicterminal.terminal.TerminalSession
import com.futuristicterminal.terminal.TerminalView
import com.futuristicterminal.uieffects.GlitchEffect
import com.futuristicterminal.uieffects.HolographicButton
import com.futuristicterminal.uieffects.HolographicOrb
import com.futuristicterminal.uieffects.HolographicPanel
import com.futuristicterminal.uieffects.HolographicProgressBar
import com.futuristicterminal.uieffects.HolographicTab
import com.futuristicterminal.uieffects.ParticleBackground
import com.futuristicterminal.uieffects.ScanlineOverlay

@Composable
fun MainScreen(viewModel: MainViewModel) {
    val context = LocalContext.current
    val keyboardController = LocalSoftwareKeyboardController.current
    val neonTheme = rememberNeonTheme()

    // State
    val sessions by viewModel.sessionsFlow.collectAsState()
    val activeSession by viewModel.activeSessionFlow.collectAsState()
    val aiResponse by viewModel.aiResponseFlow.collectAsState()
    val isAIProcessing by viewModel.isAIProcessingFlow.collectAsState()
    val currentTheme by viewModel.currentThemeFlow.collectAsState()
    val showAIPanel by viewModel.showAIPanelFlow.collectAsState()
    val showWorkflowPanel by viewModel.showWorkflowPanelFlow.collectAsState()
    val showPluginPanel by viewModel.showPluginPanelFlow.collectAsState()

    val sidebarWidth = remember { mutableStateOf(280.dp) }
    val showSidebar = remember { mutableStateOf(true) }
    val terminalFocused = remember { mutableStateOf(true) }

    // Theme colors based on selection
    val (primaryColor, secondaryColor, accentColor) = when (currentTheme) {
        1 -> DefaultThemes.Matrix.primaryColor to DefaultThemes.Matrix.secondaryColor to DefaultThemes.Matrix.accentColor
        2 -> DefaultThemes.Synthwave.primaryColor to DefaultThemes.Synthwave.secondaryColor to DefaultThemes.Synthwave.accentColor
        3 -> DefaultThemes.Ocean.primaryColor to DefaultThemes.Ocean.secondaryColor to DefaultThemes.Ocean.accentColor
        4 -> DefaultThemes.Fire.primaryColor to DefaultThemes.Fire.secondaryColor to DefaultThemes.Fire.accentColor
        else -> DefaultThemes.Cyberpunk.primaryColor to DefaultThemes.Cyberpunk.secondaryColor to DefaultThemes.Cyberpunk.accentColor
    }

    Box(modifier = Modifier.fillMaxSize()) {
        // Background with particle effects
        ParticleBackground(
            modifier = Modifier.fillMaxSize(),
            primaryColor = primaryColor,
            secondaryColor = secondaryColor,
            speed = 0.5f,
            enableConnections = true,
        )

        // Scanline overlay
        ScanlineOverlay(
            modifier = Modifier.fillMaxSize(),
            intensity = 0.08f,
            color = primaryColor,
        )

        // Glitch effect
        GlitchEffect(
            modifier = Modifier.fillMaxSize(),
            intensity = 0.01f,
            frequency = 0.05f,
            color = primaryColor,
        )

        // Main layout
        Row(
            modifier = Modifier.fillMaxSize(),
            horizontalArrangement = Arrangement.spacedBy(0.dp)
        ) {
            // Sidebar
            AnimatedVisibility(visible = showSidebar.value) {
                Sidebar(
                    modifier = Modifier
                        .width(sidebarWidth.value)
                        .fillMaxHeight()
                        .background(Color(0xFF0A0A0F).copy(alpha = 0.95f)),
                    sessions = sessions,
                    activeSessionId = activeSession?.id,
                    onSessionClick = { session -> viewModel.setActiveSession(session.id) },
                    onNewSession = { viewModel.createSession() },
                    onCloseSession = { sessionId -> viewModel.closeSession(sessionId) },
                    primaryColor = primaryColor,
                    secondaryColor = secondaryColor,
                    onToggleSidebar = { showSidebar.value = false },
                )
            }

            // Sidebar toggle button (when hidden)
            AnimatedVisibility(visible = !showSidebar.value) {
                Box(
                    modifier = Modifier
                        .width(4.dp)
                        .fillMaxHeight()
                        .background(Color.Transparent)
                        .clickable { showSidebar.value = true }
                        .pointerInput(Unit) {
                            detectTapGestures(onTap = { showSidebar.value = true })
                        }
                ) {
                    // Thin indicator line
                    androidx.compose.foundation.Canvas(modifier = Modifier.fillMaxSize()) {
                        drawLine(
                            color = primaryColor.copy(alpha = 0.5f),
                            start = Offset(2.dp.toPx(), 0f),
                            end = Offset(2.dp.toPx(), size.height),
                            strokeWidth = 2.dp.toPx(),
                        )
                    }
                }
            }

            // Main content area
            Box(modifier = Modifier.fillMaxSize().weight(1f)) {
                Column(modifier = Modifier.fillMaxSize()) {
                    // Terminal tabs bar
                    TerminalTabsBar(
                        modifier = Modifier.fillMaxWidth(),
                        sessions = sessions,
                        activeSessionId = activeSession?.id,
                        onTabClick = { session -> viewModel.setActiveSession(session.id) },
                        onCloseTab = { sessionId -> viewModel.closeSession(sessionId) },
                        onNewTab = { viewModel.createSession() },
                        primaryColor = primaryColor,
                        secondaryColor = secondaryColor,
                    )

                    // Terminal view
                    Box(modifier = Modifier.fillMaxSize().weight(1f)) {
                        activeSession?.let { session ->
                            TerminalView(
                                session = session,
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(16.dp)
                                    .onKeyEvent { event ->
                                        handleTerminalKeyEvent(event, viewModel, keyboardController)
                                    }
                                    .clickable { terminalFocused.value = true },
                                fontFamily = FontFamily.Monospace,
                                fontSize = 14.sp,
                                lineHeight = 1.4f,
                                onTextInput = { text -> viewModel.sendInput(text) },
                                onSpecialKey = { key -> viewModel.sendSpecialKey(key) },
                                onResize = { cols, rows -> viewModel.resizeTerminal(cols, rows) },
                            )
                        } ?: Box(
                            modifier = Modifier.fillMaxSize(),
                            contentAlignment = Alignment.Center
                        ) {
                            HolographicOrb(
                                size = 120.dp.toPx(),
                                primaryColor = primaryColor,
                                secondaryColor = secondaryColor,
                            )
                        }
                    }

                    // Status bar
                    StatusBar(
                        modifier = Modifier.fillMaxWidth().height(32.dp),
                        session = activeSession,
                        isAIProcessing = isAIProcessing,
                        primaryColor = primaryColor,
                        secondaryColor = secondaryColor,
                    )
                }

                // AI Panel (slide up from bottom)
                AnimatedVisibility(visible = showAIPanel) {
                    AIPanel(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(300.dp)
                            .padding(bottom = 32.dp),
                        aiResponse = aiResponse,
                        isProcessing = isAIProcessing,
                        onAskCodex = { prompt -> viewModel.askCodex(prompt) },
                        onAskClaude = { prompt -> viewModel.askClaude(prompt) },
                        onClose = { viewModel.toggleAIPanel() },
                        primaryColor = primaryColor,
                        secondaryColor = secondaryColor,
                    )
                }

                // Workflow Panel
                AnimatedVisibility(visible = showWorkflowPanel) {
                    WorkflowPanel(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(300.dp)
                            .padding(bottom = 32.dp),
                        onClose = { viewModel.toggleWorkflowPanel() },
                        primaryColor = primaryColor,
                        secondaryColor = secondaryColor,
                    )
                }

                // Plugin Panel
                AnimatedVisibility(visible = showPluginPanel) {
                    PluginPanel(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(300.dp)
                            .padding(bottom = 32.dp),
                        onClose = { viewModel.togglePluginPanel() },
                        primaryColor = primaryColor,
                        secondaryColor = secondaryColor,
                    )
                }
            }

            // Right sidebar for quick actions
            RightSidebar(
                modifier = Modifier.width(60.dp).fillMaxHeight(),
                onAIPanelClick = { viewModel.toggleAIPanel() },
                onWorkflowPanelClick = { viewModel.toggleWorkflowPanel() },
                onPluginPanelClick = { viewModel.togglePluginPanel() },
                onThemeClick = { viewModel.setTheme((currentTheme + 1) % 5) },
                onSettingsClick = { /* TODO */ },
                isAIPanelOpen = showAIPanel,
                isWorkflowPanelOpen = showWorkflowPanel,
                isPluginPanelOpen = showPluginPanel,
                primaryColor = primaryColor,
                secondaryColor = secondaryColor,
            )
        }
    }
}

@Composable
fun TerminalTabsBar(
    modifier: Modifier,
    sessions: List<TerminalSession>,
    activeSessionId: String?,
    onTabClick: (TerminalSession) -> Unit,
    onCloseTab: (String) -> Unit,
    onNewTab: () -> Unit,
    primaryColor: Color,
    secondaryColor: Color,
) {
    Box(modifier = modifier.height(40.dp).background(Color(0xFF0A0A0F).copy(alpha = 0.9f))) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 8.dp),
            horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(4.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            sessions.forEach { session ->
                HolographicTab(
                    modifier = Modifier
                        .weight(1f, fill = false)
                        .fillMaxHeight()
                        .clickable { onTabClick(session) },
                    text = "Terminal ${sessions.indexOf(session) + 1}",
                    isSelected = session.id == activeSessionId,
                    onClick = { onTabClick(session) },
                    primaryColor = primaryColor,
                    accentColor = secondaryColor,
                )
            }

            // New tab button
            IconButton(
                onClick = onNewTab,
                modifier = Modifier.size(36.dp),
            ) {
                Icon(
                    imageVector = Icons.Default.Add,
                    contentDescription = "New tab",
                    tint = primaryColor,
                )
            }
        }

        // Bottom border
        androidx.compose.foundation.Canvas(modifier = Modifier.fillMaxWidth().height(1.dp).align(Alignment.BottomCenter)) {
            drawLine(
                color = primaryColor.copy(alpha = 0.3f),
                start = Offset(0f, 0f),
                end = Offset(size.width, 0f),
                strokeWidth = 1.dp.toPx(),
            )
        }
    }
}

@Composable
fun Sidebar(
    modifier: Modifier,
    sessions: List<TerminalSession>,
    activeSessionId: String?,
    onSessionClick: (TerminalSession) -> Unit,
    onNewSession: () -> Unit,
    onCloseSession: (String) -> Unit,
    onToggleSidebar: () -> Unit,
    primaryColor: Color,
    secondaryColor: Color,
) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(16.dp)
    ) {
        // Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "SESSIONS",
                color = primaryColor,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace,
                letterSpacing = 1.sp,
            )

            IconButton(onClick = onToggleSidebar) {
                Icon(Icons.Default.Menu, contentDescription = "Toggle sidebar", tint = primaryColor.copy(alpha = 0.7f))
            }
        }

        // New session button
        HolographicButton(
            modifier = Modifier.fillMaxWidth(),
            text = "+ NEW SESSION",
            onClick = onNewSession,
            primaryColor = primaryColor,
        )

        // Session list
        Column(
            modifier = Modifier.fillMaxWidth().weight(1f),
            verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(8.dp)
        ) {
            sessions.forEach { session ->
                SessionListItem(
                    modifier = Modifier.fillMaxWidth(),
                    session = session,
                    isActive = session.id == activeSessionId,
                    onClick = { onSessionClick(session) },
                    onClose = { onCloseSession(session.id) },
                    primaryColor = primaryColor,
                    secondaryColor = secondaryColor,
                )
            }
        }

        // Quick actions
        HolographicPanel(
            modifier = Modifier.fillMaxWidth(),
            borderColor = primaryColor.copy(alpha = 0.5f),
            backgroundColor = Color(0x800A0A0F),
        ) {
            Column(
                modifier = Modifier.fillMaxSize().padding(16.dp),
                verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(12.dp)
            ) {
                Text(
                    text = "QUICK ACTIONS",
                    color = primaryColor,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    letterSpacing = 1.sp,
                )

                QuickActionButton(text = "AI Assistant", icon = Icons.Default.Psychology, primaryColor = primaryColor) { /* TODO */ }
                QuickActionButton(text = "Workflows", icon = Icons.Default.Warning, primaryColor = primaryColor) { /* TODO */ }
                QuickActionButton(text = "Plugins", icon = Icons.Default.Settings, primaryColor = primaryColor) { /* TODO */ }
            }
        }
    }
}

@Composable
fun SessionListItem(
    modifier: Modifier,
    session: TerminalSession,
    isActive: Boolean,
    onClick: () -> Unit,
    onClose: () -> Unit,
    primaryColor: Color,
    secondaryColor: Color,
) {
    val isHovered = remember { mutableStateOf(false) }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(48.dp)
            .background(
                color = if (isActive) primaryColor.copy(alpha = 0.2f)
                else if (isHovered.value) primaryColor.copy(alpha = 0.1f)
                else Color.Transparent,
                shape = RoundedCornerShape(8.dp)
            )
            .clickable { onClick() }
            .onHover { isHovered.value = it }
            .padding(horizontal = 8.dp, vertical = 4.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxSize(),
            horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                // Active indicator
                if (isActive) {
                    androidx.compose.foundation.Canvas(modifier = Modifier.size(8.dp)) {
                        val pulse = (System.currentTimeMillis() / 500) % 2 == 0
                        drawCircle(
                            color = if (pulse) primaryColor else primaryColor.copy(alpha = 0.3f),
                            center = Offset(4.dp.toPx(), 4.dp.toPx()),
                            radius = 4.dp.toPx(),
                        )
                    }
                } else {
                    androidx.compose.foundation.layout.Box(modifier = Modifier.size(8.dp))
                }

                androidx.compose.foundation.layout.Spacer(modifier = Modifier.width(8.dp))

                Column(verticalArrangement = Arrangement.Center) {
                    Text(
                        text = "Terminal ${session.id.take(8)}",
                        color = if (isActive) primaryColor else primaryColor.copy(alpha = 0.7f),
                        fontSize = 13.sp,
                        fontWeight = if (isActive) FontWeight.Bold else FontWeight.Medium,
                        fontFamily = FontFamily.Monospace,
                    )
                    Text(
                        text = "${session.cols}x${session.rows}  •  ${session.titleFlow.value?.take(30) ?: "Ready"}",
                        color = primaryColor.copy(alpha = 0.5f),
                        fontSize = 10.sp,
                        fontFamily = FontFamily.Monospace,
                    )
                }
            }

            if (isHovered.value || isActive) {
                IconButton(onClick = onClose) {
                    Icon(Icons.Default.Close, contentDescription = "Close session", tint = primaryColor.copy(alpha = 0.7f), modifier = Modifier.size(20.dp))
                }
            }
        }
    }
}

@Composable
fun QuickActionButton(
    text: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    primaryColor: Color,
    onClick: () -> Unit,
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(40.dp)
            .clickable { onClick() }
            .padding(horizontal = 12.dp, vertical = 4.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(imageVector = icon, contentDescription = text, tint = primaryColor.copy(alpha = 0.7f), modifier = Modifier.size(20.dp))
            androidx.compose.foundation.layout.Spacer(modifier = Modifier.width(12.dp))
            Text(text = text, color = primaryColor, fontSize = 13.sp, fontFamily = FontFamily.Monospace)
        }
    }
}

@Composable
fun StatusBar(
    modifier: Modifier,
    session: TerminalSession?,
    isAIProcessing: Boolean,
    primaryColor: Color,
    secondaryColor: Color,
) {
    Box(
        modifier = modifier
            .background(Color(0xFF0A0A0F).copy(alpha = 0.95f))
    ) {
        Row(
            modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
            horizontalArrangement = androidx.compose.foundation.layout.Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Left side - session info
            Row(verticalAlignment = Alignment.CenterVertically) {
                session?.let { s ->
                    Text(
                        text = "${s.cols}x${s.rows}  •  Row ${s.cursorFlow.value.row + 1}, Col ${s.cursorFlow.value.col + 1}",
                        color = primaryColor.copy(alpha = 0.7f),
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace,
                    )
                }

                androidx.compose.foundation.layout.Spacer(modifier = Modifier.width(16.dp))

                // AI status indicator
                if (isAIProcessing) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        androidx.compose.foundation.Canvas(modifier = Modifier.size(8.dp)) {
                            val pulse = (System.currentTimeMillis() / 200) % 2 == 0
                            drawCircle(
                                color = if (pulse) secondaryColor else secondaryColor.copy(alpha = 0.3f),
                                center = Offset(4.dp.toPx(), 4.dp.toPx()),
                                radius = 4.dp.toPx(),
                            )
                        }
                        Text(
                            text = "AI PROCESSING",
                            color = secondaryColor,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                        )
                    }
                }
            }

            // Right side - status indicators
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                StatusIndicator(text = "UTF-8", primaryColor = primaryColor)
                StatusIndicator(text = "LF", primaryColor = primaryColor)
                StatusIndicator(text = "100%", primaryColor = primaryColor)
            }
        }

        // Top border
        androidx.compose.foundation.Canvas(modifier = Modifier.fillMaxWidth().height(1.dp)) {
            drawLine(
                color = primaryColor.copy(alpha = 0.3f),
                start = Offset(0f, 0f),
                end = Offset(size.width, 0f),
                strokeWidth = 1.dp.toPx(),
            )
        }
    }
}

@Composable
fun StatusIndicator(text: String, primaryColor: Color) {
    Text(
        text = text,
        color = primaryColor.copy(alpha = 0.5f),
        fontSize = 10.sp,
        fontFamily = FontFamily.Monospace,
    )
}

@Composable
fun RightSidebar(
    modifier: Modifier,
    onAIPanelClick: () -> Unit,
    onWorkflowPanelClick: () -> Unit,
    onPluginPanelClick: () -> Unit,
    onThemeClick: () -> Unit,
    onSettingsClick: () -> Unit,
    isAIPanelOpen: Boolean,
    isWorkflowPanelOpen: Boolean,
    isPluginPanelOpen: Boolean,
    primaryColor: Color,
    secondaryColor: Color,
) {
    Box(
        modifier = modifier
            .background(Color(0xFF0A0A0F).copy(alpha = 0.95f))
    ) {
        Column(
            modifier = Modifier.fillMaxSize().padding(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            SidebarIconButton(
                icon = Icons.Default.Psychology,
                isActive = isAIPanelOpen,
                onClick = onAIPanelClick,
                primaryColor = primaryColor,
                secondaryColor = secondaryColor,
                tooltip = "AI Assistant"
            )

            SidebarIconButton(
                icon = Icons.Default.Warning,
                isActive = isWorkflowPanelOpen,
                onClick = onWorkflowPanelClick,
                primaryColor = primaryColor,
                secondaryColor = secondaryColor,
                tooltip = "Workflows"
            )

            SidebarIconButton(
                icon = Icons.Default.Settings,
                isActive = isPluginPanelOpen,
                onClick = onPluginPanelClick,
                primaryColor = primaryColor,
                secondaryColor = secondaryColor,
                tooltip = "Plugins"
            )

            SidebarIconButton(
                icon = Icons.Default.ArrowForward,
                isActive = false,
                onClick = onThemeClick,
                primaryColor = primaryColor,
                secondaryColor = secondaryColor,
                tooltip = "Change Theme"
            )

            androidx.compose.foundation.layout.Spacer(modifier = Modifier.weight(1f))

            SidebarIconButton(
                icon = Icons.Default.MoreVert,
                isActive = false,
                onClick = onSettingsClick,
                primaryColor = primaryColor,
                secondaryColor = secondaryColor,
                tooltip = "Settings"
            )
        }
    }
}

@Composable
fun SidebarIconButton(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    isActive: Boolean,
    onClick: () -> Unit,
    primaryColor: Color,
    secondaryColor: Color,
    tooltip: String,
) {
    val isHovered = remember { mutableStateOf(false) }

    Box(
        modifier = Modifier
            .size(48.dp)
            .clickable { onClick() }
            .onHover { isHovered.value = it }
            .graphicsLayer {
                scaleX = if (isHovered.value) 1.1f else 1f
                scaleY = if (isHovered.value) 1.1f else 1f
            }
    ) {
        androidx.compose.foundation.Canvas(modifier = Modifier.fillMaxSize()) {
            val width = size.width
            val height = size.height
            val center = Offset(width / 2, height / 2)
            val radius = min(width, height) / 2 - 4.dp.toPx()

            // Background glow
            if (isActive || isHovered.value) {
                val glowAlpha = if (isActive) 0.3f else 0.15f
                drawCircle(
                    color = primaryColor.copy(alpha = glowAlpha),
                    center = center,
                    radius = radius + 4.dp.toPx(),
                )
            }

            // Main circle
            drawCircle(
                color = if (isActive) primaryColor.copy(alpha = 0.2f) else Color.Transparent,
                center = center,
                radius = radius,
            )

            // Border
            drawCircle(
                color = if (isActive) primaryColor else primaryColor.copy(alpha = if (isHovered.value) 0.7f else 0.3f),
                center = center,
                radius = radius,
                style = androidx.compose.ui.graphics.Stroke(width = if (isActive) 2.dp.toPx() else 1.dp.toPx()),
            )
        }

        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Icon(
                imageVector = icon,
                contentDescription = tooltip,
                tint = if (isActive) primaryColor else primaryColor.copy(alpha = if (isHovered.value) 1f else 0.7f),
                modifier = Modifier.size(24.dp),
            )
        }
    }
}

@Composable
fun AIPanel(
    modifier: Modifier,
    aiResponse: String,
    isProcessing: Boolean,
    onAskCodex: (String) -> Unit,
    onAskClaude: (String) -> Unit,
    onClose: () -> Unit,
    primaryColor: Color,
    secondaryColor: Color,
) {
    val inputText = remember { mutableStateOf("") }
    val selectedAgent = remember { mutableStateOf(AgentType.CODEX) }

    Box(
        modifier = modifier
            .background(Color(0xFF0A0A0F).copy(alpha = 0.98f))
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Header
            Box(modifier = Modifier.fillMaxWidth().height(48.dp).padding(horizontal = 16.dp)) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "AI ASSISTANT",
                            color = primaryColor,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            letterSpacing = 1.sp,
                        )

                        androidx.compose.foundation.layout.Spacer(modifier = Modifier.width(16.dp))

                        // Agent selector
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            AgentTab(text = "CODEX", agent = AgentType.CODEX, selectedAgent = selectedAgent, primaryColor = primaryColor, secondaryColor = secondaryColor) { selectedAgent.value = it }
                            AgentTab(text = "CLAUDE", agent = AgentType.CLAUDE, selectedAgent = selectedAgent, primaryColor = primaryColor, secondaryColor = secondaryColor) { selectedAgent.value = it }
                        }
                    }

                    IconButton(onClick = onClose) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = primaryColor.copy(alpha = 0.7f))
                    }
                }

                // Divider
                androidx.compose.foundation.Canvas(modifier = Modifier.fillMaxWidth().height(1.dp).align(Alignment.BottomCenter)) {
                    drawLine(color = primaryColor.copy(alpha = 0.3f), start = Offset(0f, 0f), end = Offset(size.width, 0f), strokeWidth = 1.dp.toPx())
                }
            }

            // Response area
            Box(modifier = Modifier.fillMaxSize().weight(1f).padding(16.dp)) {
                if (aiResponse.isNotEmpty() || isProcessing) {
                    androidx.compose.foundation.layout.Column(
                        modifier = Modifier.fillMaxSize(),
                        verticalArrangement = Arrangement.Bottom
                    ) {
                        androidx.compose.foundation.text.BasicTextField(
                            value = aiResponse,
                            onValueChange = { },
                            modifier = Modifier.fillMaxSize(),
                            readOnly = true,
                            textStyle = androidx.compose.ui.text.TextStyle(
                                fontFamily = FontFamily.Monospace,
                                fontSize = 13.sp,
                                color = primaryColor,
                                lineHeight = 20.sp,
                            ),
                            decorationBox = { innerTextField ->
                                Box(modifier = Modifier.fillMaxSize()) {
                                    innerTextField()
                                }
                            },
                        )
                    }
                } else {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                            androidx.compose.foundation.Canvas(modifier = Modifier.size(80.dp)) {
                                val time = (System.currentTimeMillis() % 2000) / 2000f
                                val center = Offset(size.width / 2, size.height / 2)
                                val radius = 30.dp.toPx()

                                for (i in 0..7) {
                                    val angle = (i * 45f + time * 360f) * kotlin.math.PI / 180
                                    val alpha = (kotlin.math.cos(angle - time * 2 * kotlin.math.PI) + 1) / 2 * 0.8f + 0.2f
                                    val x = center.x + kotlin.math.cos(angle) * radius
                                    val y = center.y + kotlin.math.sin(angle) * radius
                                    drawCircle(
                                        color = primaryColor.copy(alpha = alpha),
                                        center = Offset(x, y),
                                        radius = 4.dp.toPx(),
                                    )
                                }
                            }

                            Text(
                                text = "Ask Codex or Claude anything...",
                                color = primaryColor.copy(alpha = 0.5f),
                                fontSize = 14.sp,
                                fontFamily = FontFamily.Monospace,
                            )
                        }
                    }
                }
            }

            // Input area
            Box(modifier = Modifier.fillMaxWidth().padding(16.dp).padding(bottom = 16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    androidx.compose.foundation.text.TextField(
                        value = inputText.value,
                        onValueChange = { inputText.value = it },
                        modifier = Modifier.weight(1f),
                        placeholder = { Text(text = "Type your question...", color = primaryColor.copy(alpha = 0.4f), fontFamily = FontFamily.Monospace) },
                        textStyle = androidx.compose.ui.text.TextStyle(fontFamily = FontFamily.Monospace, fontSize = 14.sp, color = primaryColor),
                        colors = androidx.compose.material3.TextFieldDefaults.textFieldColors(
                            containerColor = Color(0xFF0A0A0F),
                            focusedIndicatorColor = primaryColor,
                            unfocusedIndicatorColor = primaryColor.copy(alpha = 0.3f),
                            disabledIndicatorColor = primaryColor.copy(alpha = 0.1f),
                            cursorColor = primaryColor,
                        ),
                        keyboardOptions = androidx.compose.ui.text.input.KeyboardOptions.Default.copy(
                            imeAction = androidx.compose.ui.text.input.ImeAction.Done
                        ),
                        keyboardActions = androidx.compose.ui.text.input.KeyboardActions(onDone = {
                            sendMessage()
                        }),
                    )

                    HolographicButton(
                        modifier = Modifier.height(48.dp).width(120.dp),
                        text = if (isProcessing) "WAIT..." else "SEND",
                        onClick = { sendMessage() },
                        primaryColor = primaryColor,
                        enabled = inputText.value.isNotBlank() && !isProcessing,
                    )
                }
            }
        }
    }

    fun sendMessage() {
        val text = inputText.value.trim()
        if (text.isNotBlank() && !isProcessing) {
            when (selectedAgent.value) {
                AgentType.CODEX -> onAskCodex(text)
                AgentType.CLAUDE -> onAskClaude(text)
                else -> onAskCodex(text)
            }
            inputText.value = ""
        }
    }
}

@Composable
fun AgentTab(
    text: String,
    agent: AgentType,
    selectedAgent: MutableState<AgentType>,
    primaryColor: Color,
    secondaryColor: Color,
    onClick: (AgentType) -> Unit,
) {
    val isSelected = selectedAgent.value == agent
    val isHovered = remember { mutableStateOf(false) }

    Box(
        modifier = Modifier
            .height(28.dp)
            .padding(horizontal = 12.dp)
            .clickable { onClick(agent) }
            .onHover { isHovered.value = it }
            .background(
                color = if (isSelected) primaryColor.copy(alpha = 0.2f)
                else if (isHovered.value) primaryColor.copy(alpha = 0.1f)
                else Color.Transparent,
                shape = RoundedCornerShape(6.dp)
            )
    ) {
        Text(
            text = text,
            color = if (isSelected) primaryColor else primaryColor.copy(alpha = if (isHovered.value) 0.9f else 0.6f),
            fontSize = 11.sp,
            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
            fontFamily = FontFamily.Monospace,
            modifier = Modifier.padding(vertical = 4.dp).align(Alignment.CenterVertically),
        )
    }
}

@Composable
fun WorkflowPanel(
    modifier: Modifier,
    onClose: () -> Unit,
    primaryColor: Color,
    secondaryColor: Color,
) {
    Box(
        modifier = modifier
            .background(Color(0xFF0A0A0F).copy(alpha = 0.98f))
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Header
            Box(modifier = Modifier.fillMaxWidth().height(48.dp).padding(horizontal = 16.dp)) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "WORKFLOWS",
                        color = primaryColor,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace,
                        letterSpacing = 1.sp,
                    )

                    IconButton(onClick = onClose) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = primaryColor.copy(alpha = 0.7f))
                    }
                }

                androidx.compose.foundation.Canvas(modifier = Modifier.fillMaxWidth().height(1.dp).align(Alignment.BottomCenter)) {
                    drawLine(color = primaryColor.copy(alpha = 0.3f), start = Offset(0f, 0f), end = Offset(size.width, 0f), strokeWidth = 1.dp.toPx())
                }
            }

            // Content
            Box(modifier = Modifier.fillMaxSize().weight(1f).padding(16.dp)) {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    HolographicOrb(size = 80.dp.toPx(), primaryColor = primaryColor, secondaryColor = secondaryColor)

                    Text(
                        text = "WORKFLOW ENGINE",
                        color = primaryColor,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace,
                    )

                    Text(
                        text = "Multi-agent orchestration\ncoming soon...",
                        color = primaryColor.copy(alpha = 0.5f),
                        fontSize = 13.sp,
                        fontFamily = FontFamily.Monospace,
                        textAlign = TextAlign.Center,
                    )

                    HolographicProgressBar(
                        modifier = Modifier.fillMaxWidth().width(200.dp),
                        progress = 0.3f,
                        primaryColor = primaryColor,
                    )
                }
            }
        }
    }
}

@Composable
fun PluginPanel(
    modifier: Modifier,
    onClose: () -> Unit,
    primaryColor: Color,
    secondaryColor: Color,
) {
    Box(
        modifier = modifier
            .background(Color(0xFF0A0A0F).copy(alpha = 0.98f))
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Header
            Box(modifier = Modifier.fillMaxWidth().height(48.dp).padding(horizontal = 16.dp)) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "PLUGINS",
                        color = primaryColor,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace,
                        letterSpacing = 1.sp,
                    )

                    IconButton(onClick = onClose) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = primaryColor.copy(alpha = 0.7f))
                    }
                }

                androidx.compose.foundation.Canvas(modifier = Modifier.fillMaxWidth().height(1.dp).align(Alignment.BottomCenter)) {
                    drawLine(color = primaryColor.copy(alpha = 0.3f), start = Offset(0f, 0f), end = Offset(size.width, 0f), strokeWidth = 1.dp.toPx())
                }
            }

            // Content
            Box(modifier = Modifier.fillMaxSize().weight(1f).padding(16.dp)) {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    HolographicOrb(size = 80.dp.toPx(), primaryColor = primaryColor, secondaryColor = secondaryColor)

                    Text(
                        text = "PLUGIN SYSTEM",
                        color = primaryColor,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace,
                    )

                    Text(
                        text = "Available plugins:\n• Git Integration\n• Docker Commands\n• AI Assistant\n• System Info",
                        color = primaryColor.copy(alpha = 0.5f),
                        fontSize = 13.sp,
                        fontFamily = FontFamily.Monospace,
                        textAlign = TextAlign.Center,
                    )
                }
            }
        }
    }
}

private fun handleTerminalKeyEvent(
    event: KeyEvent,
    viewModel: MainViewModel,
    keyboardController: androidx.compose.ui.platform.SoftwareKeyboardController?,
): Boolean {
    if (event.type == KeyEventType.KeyDown) {
        when (event.key) {
            Key.Enter -> {
                viewModel.sendSpecialKey("ENTER")
                true
            }
            Key.Tab -> {
                viewModel.sendSpecialKey("TAB")
                true
            }
            Key.Backspace -> {
                viewModel.sendSpecialKey("BACKSPACE")
                true
            }
            Key.Escape -> {
                viewModel.sendSpecialKey("ESCAPE")
                true
            }
            Key.Up -> {
                viewModel.sendSpecialKey("UP")
                true
            }
            Key.Down -> {
                viewModel.sendSpecialKey("DOWN")
                true
            }
            Key.Left -> {
                viewModel.sendSpecialKey("LEFT")
                true
            }
            Key.Right -> {
                viewModel.sendSpecialKey("RIGHT")
                true
            }
            Key.Home -> {
                viewModel.sendSpecialKey("HOME")
                true
            }
            Key.End -> {
                viewModel.sendSpecialKey("END")
                true
            }
            Key.PageUp -> {
                viewModel.sendSpecialKey("PAGE_UP")
                true
            }
            Key.PageDown -> {
                viewModel.sendSpecialKey("PAGE_DOWN")
                true
            }
            Key.Insert -> {
                viewModel.sendSpecialKey("INSERT")
                true
            }
            Key.Delete -> {
                viewModel.sendSpecialKey("DELETE")
                true
            }
            Key.F1 -> { viewModel.sendSpecialKey("F1"); true }
            Key.F2 -> { viewModel.sendSpecialKey("F2"); true }
            Key.F3 -> { viewModel.sendSpecialKey("F3"); true }
            Key.F4 -> { viewModel.sendSpecialKey("F4"); true }
            Key.F5 -> { viewModel.sendSpecialKey("F5"); true }
            Key.F6 -> { viewModel.sendSpecialKey("F6"); true }
            Key.F7 -> { viewModel.sendSpecialKey("F7"); true }
            Key.F8 -> { viewModel.sendSpecialKey("F8"); true }
            Key.F9 -> { viewModel.sendSpecialKey("F9"); true }
            Key.F10 -> { viewModel.sendSpecialKey("F10"); true }
            Key.F11 -> { viewModel.sendSpecialKey("F11"); true }
            Key.F12 -> { viewModel.sendSpecialKey("F12"); true }
            else -> false
        }
    } else {
        false
    }
}