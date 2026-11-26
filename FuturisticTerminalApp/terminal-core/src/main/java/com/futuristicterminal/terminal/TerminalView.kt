package com.futuristicterminal.terminal

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.*
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEvent
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.px
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.*

@Composable
fun TerminalView(
    session: TerminalSession,
    modifier: Modifier = Modifier,
    fontFamily: FontFamily = FontFamily.Monospace,
    fontSize: Float = 14.sp,
    lineHeight: Float = 1.4f,
    onTextInput: (String) -> Unit,
    onSpecialKey: (String) -> Unit,
    onResize: (Int, Int) -> Unit,
) {
    val density = LocalDensity.current
    val keyboardController = LocalSoftwareKeyboardController.current
    val textMeasurer = rememberTextMeasurer()

    // Measure character dimensions
    val charSize = remember { mutableStateOf(Size.Zero) }
    val charWidth = remember { mutableStateOf(0f) }
    val charHeight = remember { mutableStateOf(0f) }

    LaunchedEffect(textMeasurer) {
        val measured = textMeasurer.measure("M", style = TextStyle(
            fontFamily = fontFamily,
            fontSize = fontSize,
            lineHeight = lineHeight.em,
        ))
        charSize.value = measured.size
        charWidth.value = measured.size.width
        charHeight.value = measured.size.height * lineHeight
    }

    // Buffer state
    val buffer by session.bufferFlow.collectAsState()
    val cursor by session.cursorFlow.collectAsState()
    val title by session.titleFlow.collectAsState()

    // Calculate terminal dimensions
    val cols = session.cols
    val rows = session.rows

    // Handle resize
    val viewportSize = remember { mutableStateOf(Size.Zero) }

    // Canvas for rendering
    Box(
        modifier = modifier
            .fillMaxSize()
            .onSizeChanged { size ->
                viewportSize.value = size.toSize()
                val newCols = maxOf(1, (size.width / charWidth.value).toInt())
                val newRows = maxOf(1, (size.height / charHeight.value).toInt())
                if (newCols != cols || newRows != rows) {
                    onResize(newCols, newRows)
                }
            }
            .pointerInput(Unit) {
                detectTapGestures(
                    onTap = { offset ->
                        // Calculate cell position from tap
                        val col = (offset.x / charWidth.value).toInt().coerceIn(0, cols - 1)
                        val row = (offset.y / charHeight.value).toInt().coerceIn(0, rows - 1)
                        // Could implement mouse reporting here
                    }
                )
            }
            .onKeyEvent { event ->
                handleKeyEvent(event, keyboardController)
            }
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val canvasWidth = size.width
            val canvasHeight = size.height
            val actualCols = minOf(cols, (canvasWidth / charWidth.value).toInt())
            val actualRows = minOf(rows, (canvasHeight / charHeight.value).toInt())

            // Draw background
            drawRect(
                color = Color(0xFF0A0A0F),
                size = Size(canvasWidth, canvasHeight)
            )

            // Draw each cell
            for (row in 0 until actualRows) {
                for (col in 0 until actualCols) {
                    val cell = buffer[row][col]
                    val x = col * charWidth.value
                    val y = row * charHeight.value

                    // Draw background
                    drawRect(
                        color = Color(cell.background),
                        topLeft = Offset(x, y),
                        size = Size(charWidth.value, charHeight.value)
                    )

                    // Draw character if not space
                    if (cell.char != ' ') {
                        val textColor = Color(cell.foreground)
                        val paint = Paint().apply {
                            color = textColor
                            isFakeBoldText = cell.bold
                            textSkewX = if (cell.italic) -0.25f else 0f
                        }

                        val textStyle = TextStyle(
                            fontFamily = fontFamily,
                            fontSize = fontSize,
                            fontWeight = if (cell.bold) FontWeight.Bold else FontWeight.Normal,
                            color = textColor,
                            letterSpacing = 0.sp,
                        )

                        val measured = textMeasurer.measure(cell.char.toString(), style = textStyle)
                        val textX = x + (charWidth.value - measured.size.width) / 2
                        val textY = y + (charHeight.value - measured.size.height) / 2 + measured.size.height * 0.8f

                        drawText(
                            textMeasurer = textMeasurer,
                            text = cell.char.toString(),
                            topLeft = Offset(textX, textY),
                            style = textStyle,
                        )

                        // Draw underline
                        if (cell.underline) {
                            drawLine(
                                color = textColor,
                                start = Offset(x, y + charHeight.value - 1),
                                end = Offset(x + charWidth.value, y + charHeight.value - 1),
                                strokeWidth = 1f,
                            )
                        }

                        // Draw strikethrough
                        if (cell.strikethrough) {
                            drawLine(
                                color = textColor,
                                start = Offset(x, y + charHeight.value / 2),
                                end = Offset(x + charWidth.value, y + charHeight.value / 2),
                                strokeWidth = 1f,
                            )
                        }
                    }
                }
            }

            // Draw cursor
            if (cursor.visible && cursor.row < actualRows && cursor.col < actualCols) {
                val cursorX = cursor.col * charWidth.value
                val cursorY = cursor.row * charHeight.value

                // Blinking cursor
                val blink = (System.currentTimeMillis() / 500) % 2 == 0
                if (blink) {
                    drawRect(
                        color = Color(0xFF00FFFF),
                        topLeft = Offset(cursorX, cursorY),
                        size = Size(charWidth.value, charHeight.value),
                        style = Stroke(width = 2f)
                    )
                }
            }
        }

        // Invisible text field for IME input
        androidx.compose.foundation.text.BasicTextField(
            value = "",
            onValueChange = { text ->
                if (text.isNotEmpty()) {
                    onTextInput(text)
                }
            },
            modifier = Modifier
                .size(1.dp)
                .alpha(0f)
                .padding(16.dp),
            keyboardOptions = androidx.compose.ui.text.input.KeyboardOptions.Default.copy(
                imeAction = androidx.compose.ui.text.input.ImeAction.None,
                autoCorrect = false,
                capitalization = androidx.compose.ui.text.input.KeyboardCapitalization.None,
            ),
            textStyle = TextStyle(
                fontSize = 1.sp,
                color = Color.Transparent,
            ),
        )
    }
}

private fun handleKeyEvent(
    event: KeyEvent,
    keyboardController: androidx.compose.ui.platform.SoftwareKeyboardController?,
): Boolean {
    if (event.type == KeyEventType.KeyDown) {
        when (event.key) {
            Key.Enter -> {
                if (event.isShiftPressed) {
                    onSpecialKey("ENTER_SHIFT")
                } else {
                    onSpecialKey("ENTER")
                }
                true
            }
            Key.Tab -> {
                onSpecialKey("TAB")
                true
            }
            Key.Backspace -> {
                onSpecialKey("BACKSPACE")
                true
            }
            Key.Escape -> {
                onSpecialKey("ESCAPE")
                true
            }
            Key.Up -> {
                onSpecialKey("UP")
                true
            }
            Key.Down -> {
                onSpecialKey("DOWN")
                true
            }
            Key.Left -> {
                onSpecialKey("LEFT")
                true
            }
            Key.Right -> {
                onSpecialKey("RIGHT")
                true
            }
            Key.Home -> {
                onSpecialKey("HOME")
                true
            }
            Key.End -> {
                onSpecialKey("END")
                true
            }
            Key.PageUp -> {
                onSpecialKey("PAGE_UP")
                true
            }
            Key.PageDown -> {
                onSpecialKey("PAGE_DOWN")
                true
            }
            Key.Insert -> {
                onSpecialKey("INSERT")
                true
            }
            Key.Delete -> {
                onSpecialKey("DELETE")
                true
            }
            Key.F1 -> { onSpecialKey("F1"); true }
            Key.F2 -> { onSpecialKey("F2"); true }
            Key.F3 -> { onSpecialKey("F3"); true }
            Key.F4 -> { onSpecialKey("F4"); true }
            Key.F5 -> { onSpecialKey("F5"); true }
            Key.F6 -> { onSpecialKey("F6"); true }
            Key.F7 -> { onSpecialKey("F7"); true }
            Key.F8 -> { onSpecialKey("F8"); true }
            Key.F9 -> { onSpecialKey("F9"); true }
            Key.F10 -> { onSpecialKey("F10"); true }
            Key.F11 -> { onSpecialKey("F11"); true }
            Key.F12 -> { onSpecialKey("F12"); true }
            Key.CtrlLeft, Key.CtrlRight -> {
                // Handle Ctrl combinations
                false
            }
            Key.AltLeft, Key.AltRight -> {
                // Handle Alt combinations
                false
            }
            else -> false
        }
    } else {
        false
    }
}