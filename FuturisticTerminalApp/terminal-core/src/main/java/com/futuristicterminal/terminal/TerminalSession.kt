package com.futuristicterminal.terminal

import androidx.compose.runtime.*
import com.futuristicterminal.shared.Constants
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.distinctUntilChanged
import java.util.concurrent.atomic.AtomicInteger

data class TerminalCell(
    val char: Char = ' ',
    val foreground: Int = 0xFFE0E0E8,
    val background: Int = 0xFF0A0A0F,
    val bold: Boolean = false,
    val dim: Boolean = false,
    val italic: Boolean = false,
    val underline: Boolean = false,
    val blink: Boolean = false,
    val reverse: Boolean = false,
    val strikethrough: Boolean = false,
) {
    companion object {
        val EMPTY = TerminalCell()
    }
}

class TerminalSession(
    val id: String,
    val cols: Int = Constants.TERMINAL.DEFAULT_COLS,
    val rows: Int = Constants.TERMINAL.DEFAULT_ROWS,
) {
    private val buffer = Array(rows) { Array(cols) { TerminalCell.EMPTY } }
    private val scrollback = mutableListOf<Array<TerminalCell>>()
    private var cursorRow = 0
    private var cursorCol = 0
    private var cursorVisible = true
    private var currentFg = 0xFFE0E0E8
    private var currentBg = 0xFF0A0A0F
    private var currentBold = false
    private var currentDim = false
    private var currentItalic = false
    private var currentUnderline = false
    private var currentBlink = false
    private var currentReverse = false
    private var currentStrikethrough = false
    private var scrollRegionTop = 0
    private var scrollRegionBottom = rows - 1
    private var wrapMode = true
    private var insertMode = false
    private var originMode = false
    private var appCursorKeys = false
    private var appKeypad = false
    private var bracketedPaste = false
    private var mouseTracking = 0
    private val savedCursorRow = 0
    private val savedCursorCol = 0
    private val savedAttributes = mutableMapOf<String, Any>()

    // State flows for UI updates
    private val _bufferFlow = MutableStateFlow(buffer.map { it.clone() })
    val bufferFlow = _bufferFlow.asStateFlow().distinctUntilChanged()

    private val _cursorFlow = MutableStateFlow(CursorPosition(cursorRow, cursorCol, cursorVisible))
    val cursorFlow = _cursorFlow.asStateFlow().distinctUntilChanged()

    private val _titleFlow = MutableStateFlow("")
    val titleFlow = _titleFlow.asStateFlow().distinctUntilChanged()

    private val _dirtyRows = mutableSetOf<Int>()
    private val _pendingUpdate = AtomicInteger(0)

    data class CursorPosition(
        val row: Int,
        val col: Int,
        val visible: Boolean
    )

    fun getCell(row: Int, col: Int): TerminalCell {
        if (row in 0 until rows && col in 0 until cols) {
            return buffer[row][col]
        }
        return TerminalCell.EMPTY
    }

    fun getBufferSnapshot(): List<Array<TerminalCell>> {
        return buffer.map { it.clone() }
    }

    fun getScrollback(): List<Array<TerminalCell>> {
        return scrollback.toList()
    }

    fun write(data: ByteArray) {
        val text = String(data, charsets = java.nio.charset.StandardCharsets.UTF_8)
        parseANSI(text)
    }

    fun writeString(text: String) {
        parseANSI(text)
    }

    private fun parseANSI(text: String) {
        var i = 0
        while (i < text.length) {
            val ch = text[i]
            if (ch == '\u001B' && i + 1 < text.length) {
                val next = text[i + 1]
                if (next == '[') {
                    // CSI sequence
                    val end = findCSIEnd(text, i + 2)
                    if (end > i) {
                        val seq = text.substring(i + 2, end)
                        handleCSI(seq, text[end])
                        i = end + 1
                        continue
                    }
                } else if (next == ']') {
                    // OSC sequence
                    val end = text.indexOf('\u0007', i + 2)
                    if (end > i) {
                        val seq = text.substring(i + 2, end)
                        handleOSC(seq)
                        i = end + 1
                        continue
                    } else {
                        // Look for ST (0x9C)
                        val endST = text.indexOf('\u009C', i + 2)
                        if (endST > i) {
                            val seq = text.substring(i + 2, endST)
                            handleOSC(seq)
                            i = endST + 1
                            continue
                        }
                    }
                } else if (next == '(' || next == ')') {
                    // Character set designation - ignore for now
                    i += 3
                    continue
                } else if (next == '#') {
                    // DEC screen alignment - ignore
                    i += 3
                    continue
                } else if (next == '7') {
                    // DECSC - Save cursor
                    saveCursor()
                    i += 2
                    continue
                } else if (next == '8') {
                    // DECRC - Restore cursor
                    restoreCursor()
                    i += 2
                    continue
                } else if (next == 'D') {
                    // IND - Index (move down)
                    index()
                    i += 2
                    continue
                } else if (next == 'E') {
                    // NEL - Next line
                    nextLine()
                    i += 2
                    continue
                } else if (next == 'M') {
                    // RI - Reverse index
                    reverseIndex()
                    i += 2
                    continue
                } else if (next == 'c') {
                    // RIS - Reset to initial state
                    reset()
                    i += 2
                    continue
                } else if (next == 'H') {
                    // HTS - Horizontal tab set
                    i += 2
                    continue
                }
            } else if (ch == '\r') {
                carriageReturn()
            } else if (ch == '\n') {
                lineFeed()
            } else if (ch == '\t') {
                tab()
            } else if (ch == '\b') {
                backspace()
            } else if (ch == '\u0007') {
                // BEL - Bell
            } else if (ch == '\u0008') {
                // BS - Backspace
                backspace()
            } else if (ch == '\u000C') {
                // FF - Form feed
                lineFeed()
            } else if (ch.isControl()) {
                // Ignore other control characters
            } else {
                // Printable character
                printChar(ch)
            }
            i++
        }
        flushDirtyRows()
    }

    private fun findCSIEnd(text: String, start: Int): Int {
        for (i in start until text.length) {
            val ch = text[i]
            if (ch in 'A'..'Z' || ch in 'a'..'z' || ch == '@' || ch == '`' || ch == '{' || ch == '|' || ch == '}' || ch == '~') {
                return i
            }
        }
        return -1
    }

    private fun handleCSI(params: String, finalChar: Char) {
        val args = params.split(';').map { it.toIntOrNull() ?: 0 }
        val arg0 = args.getOrNull(0) ?: 1
        val arg1 = args.getOrNull(1) ?: 1

        when (finalChar) {
            'A' -> cursorUp(arg0) // CUU
            'B' -> cursorDown(arg0) // CUD
            'C' -> cursorForward(arg0) // CUF
            'D' -> cursorBackward(arg0) // CUB
            'E' -> { repeat(arg0) { nextLine() } } // CNL
            'F' -> { repeat(arg0) { previousLine() } } // CPL
            'G' -> cursorColumn(arg0) // CHA
            'H' -> cursorPosition(arg0, arg1) // CUP
            'f' -> cursorPosition(arg0, arg1) // HVP
            'J' -> eraseInDisplay(arg0) // ED
            'K' -> eraseInLine(arg0) // EL
            'L' -> insertLines(arg0) // IL
            'M' -> deleteLines(arg0) // DL
            'P' -> deleteChars(arg0) // DCH
            'X' -> eraseChars(arg0) // ECH
            '@' -> insertChars(arg0) // ICH
            'S' -> scrollUp(arg0) // SU
            'T' -> scrollDown(arg0) // SD
            'm' -> setGraphicsRendition(args) // SGR
            'h' -> setMode(args, true) // SM
            'l' -> setMode(args, false) // RM
            'n' -> deviceStatusReport(arg0) // DSR
            'c' -> deviceAttributes(args) // DA
            'r' -> setScrollRegion(arg0, arg1) // DECSTBM
            '?' -> handleDECPrivate(args, finalChar)
            else -> {}
        }
    }

    private fun handleDECPrivate(args: List<Int>, finalChar: Char) {
        when (finalChar) {
            'h' -> args.forEach { setDECMode(it, true) }
            'l' -> args.forEach { setDECMode(it, false) }
            else -> {}
        }
    }

    private fun setDECMode(mode: Int, enabled: Boolean) {
        when (mode) {
            1 -> appCursorKeys = enabled // DECCKM
            2 -> {} // DECANM - VT52 mode
            3 -> { if (enabled) { cols = 132 } else { cols = 80 }; resizeBuffer() } // DECCOLM
            4 -> {} // DECSCLM - Smooth scroll
            5 -> {} // DECSCNM - Reverse video
            6 -> originMode = enabled // DECOM
            7 -> wrapMode = enabled // DECAWM
            9 -> mouseTracking = if (enabled) 1 else 0 // X10 mouse
            25 -> {} // DECTCEM - Show cursor
            47 -> {} // Alternate screen buffer
            1049 -> {} // Alternate screen buffer with clear
            1000 -> mouseTracking = if (enabled) 1 else 0 // VT200 mouse
            1002 -> mouseTracking = if (enabled) 2 else 0 // Button event mouse
            1003 -> mouseTracking = if (enabled) 3 else 0 // Any event mouse
            1006 -> {} // SGR mouse mode
            1015 -> {} // urxvt mouse mode
            2004 -> bracketedPaste = enabled // Bracketed paste
            else -> {}
        }
    }

    private fun handleOSC(seq: String) {
        val parts = seq.split(';')
        when (parts.getOrNull(0)?.toIntOrNull()) {
            0, 2 -> _titleFlow.value = parts.getOrNull(1) ?: ""
            4 -> {} // Color palette
            10, 11, 12, 13 -> {} // Foreground/background colors
            else -> {}
        }
    }

    // Cursor movement
    private fun cursorUp(count: Int) {
        cursorRow = maxOf(0, cursorRow - count)
        updateCursor()
    }

    private fun cursorDown(count: Int) {
        cursorRow = minOf(scrollRegionBottom, cursorRow + count)
        updateCursor()
    }

    private fun cursorForward(count: Int) {
        cursorCol = minOf(cols - 1, cursorCol + count)
        updateCursor()
    }

    private fun cursorBackward(count: Int) {
        cursorCol = maxOf(0, cursorCol - count)
        updateCursor()
    }

    private fun cursorColumn(col: Int) {
        cursorCol = maxOf(0, minOf(cols - 1, col - 1))
        updateCursor()
    }

    private fun cursorPosition(row: Int, col: Int) {
        val targetRow = if (originMode) scrollRegionTop + row - 1 else row - 1
        cursorRow = maxOf(0, minOf(rows - 1, targetRow))
        cursorCol = maxOf(0, minOf(cols - 1, col - 1))
        updateCursor()
    }

    private fun nextLine() {
        cursorRow++
        cursorCol = 0
        if (cursorRow > scrollRegionBottom) {
            scrollUp(1)
            cursorRow = scrollRegionBottom
        }
        updateCursor()
    }

    private fun previousLine() {
        cursorRow--
        cursorCol = 0
        if (cursorRow < scrollRegionTop) {
            cursorRow = scrollRegionTop
        }
        updateCursor()
    }

    private fun carriageReturn() {
        cursorCol = 0
        updateCursor()
    }

    private fun lineFeed() {
        cursorRow++
        if (cursorRow > scrollRegionBottom) {
            scrollUp(1)
            cursorRow = scrollRegionBottom
        }
        updateCursor()
    }

    private fun reverseIndex() {
        cursorRow--
        if (cursorRow < scrollRegionTop) {
            scrollDown(1)
            cursorRow = scrollRegionTop
        }
        updateCursor()
    }

    private fun tab() {
        cursorCol = ((cursorCol / 8) + 1) * 8
        if (cursorCol >= cols) cursorCol = cols - 1
        updateCursor()
    }

    private fun backspace() {
        if (cursorCol > 0) {
            cursorCol--
            updateCursor()
        }
    }

    private fun index() {
        cursorRow++
        if (cursorRow > scrollRegionBottom) {
            scrollUp(1)
            cursorRow = scrollRegionBottom
        }
        updateCursor()
    }

    // Erasing
    private fun eraseInDisplay(mode: Int) {
        when (mode) {
            0 -> { // Cursor to end
                for (r in cursorRow until rows) {
                    val start = if (r == cursorRow) cursorCol else 0
                    for (c in start until cols) {
                        buffer[r][c] = TerminalCell.EMPTY
                    }
                    markDirty(r)
                }
            }
            1 -> { // Start to cursor
                for (r in 0..cursorRow) {
                    val end = if (r == cursorRow) cursorCol + 1 else cols
                    for (c in 0 until end) {
                        buffer[r][c] = TerminalCell.EMPTY
                    }
                    markDirty(r)
                }
            }
            2, 3 -> { // All
                for (r in 0 until rows) {
                    for (c in 0 until cols) {
                        buffer[r][c] = TerminalCell.EMPTY
                    }
                    markDirty(r)
                }
            }
        }
    }

    private fun eraseInLine(mode: Int) {
        when (mode) {
            0 -> { // Cursor to end
                for (c in cursorCol until cols) {
                    buffer[cursorRow][c] = TerminalCell.EMPTY
                }
            }
            1 -> { // Start to cursor
                for (c in 0..cursorCol) {
                    buffer[cursorRow][c] = TerminalCell.EMPTY
                }
            }
            2 -> { // All
                for (c in 0 until cols) {
                    buffer[cursorRow][c] = TerminalCell.EMPTY
                }
            }
        }
        markDirty(cursorRow)
    }

    private fun eraseChars(count: Int) {
        for (c in cursorCol until minOf(cols, cursorCol + count)) {
            buffer[cursorRow][c] = TerminalCell.EMPTY
        }
        markDirty(cursorRow)
    }

    // Insert/Delete
    private fun insertLines(count: Int) {
        for (i in 0 until count) {
            if (scrollRegionBottom > scrollRegionTop) {
                val line = buffer[scrollRegionBottom].clone()
                scrollback.add(0, line)
                if (scrollback.size > Constants.STORAGE.MAX_SCROLLBACK_LINES) {
                    scrollback.removeAt(scrollback.lastIndex)
                }
            }
        }
        for (r in scrollRegionBottom downTo scrollRegionTop + count) {
            buffer[r] = buffer[r - count].clone()
            markDirty(r)
        }
        for (r in scrollRegionTop until scrollRegionTop + count) {
            for (c in 0 until cols) {
                buffer[r][c] = TerminalCell.EMPTY
            }
            markDirty(r)
        }
    }

    private fun deleteLines(count: Int) {
        for (r in scrollRegionTop until scrollRegionBottom - count + 1) {
            buffer[r] = buffer[r + count].clone()
            markDirty(r)
        }
        for (r in scrollRegionBottom - count + 1..scrollRegionBottom) {
            for (c in 0 until cols) {
                buffer[r][c] = TerminalCell.EMPTY
            }
            markDirty(r)
        }
    }

    private fun insertChars(count: Int) {
        for (c in cols - 1 downTo cursorCol + count) {
            buffer[cursorRow][c] = buffer[cursorRow][c - count]
        }
        for (c in cursorCol until cursorCol + count) {
            buffer[cursorRow][c] = TerminalCell.EMPTY
        }
        markDirty(cursorRow)
    }

    private fun deleteChars(count: Int) {
        for (c in cursorCol until cols - count) {
            buffer[cursorRow][c] = buffer[cursorRow][c + count]
        }
        for (c in cols - count until cols) {
            buffer[cursorRow][c] = TerminalCell.EMPTY
        }
        markDirty(cursorRow)
    }

    // Scrolling
    private fun scrollUp(count: Int) {
        for (i in 0 until count) {
            val line = buffer[scrollRegionTop].clone()
            scrollback.add(0, line)
            if (scrollback.size > Constants.STORAGE.MAX_SCROLLBACK_LINES) {
                scrollback.removeAt(scrollback.lastIndex)
            }
        }
        for (r in scrollRegionTop until scrollRegionBottom) {
            buffer[r] = buffer[r + 1].clone()
            markDirty(r)
        }
        for (c in 0 until cols) {
            buffer[scrollRegionBottom][c] = TerminalCell.EMPTY
        }
        markDirty(scrollRegionBottom)
    }

    private fun scrollDown(count: Int) {
        for (i in 0 until count) {
            if (scrollback.isNotEmpty()) {
                buffer[scrollRegionTop] = scrollback.removeAt(0)
            } else {
                for (c in 0 until cols) {
                    buffer[scrollRegionTop][c] = TerminalCell.EMPTY
                }
            }
            markDirty(scrollRegionTop)
        }
        for (r in scrollRegionBottom downTo scrollRegionTop + 1) {
            buffer[r] = buffer[r - 1].clone()
            markDirty(r)
        }
    }

    // SGR (Graphics Rendition)
    private fun setGraphicsRendition(args: List<Int>) {
        var i = 0
        while (i < args.size) {
            val code = args[i]
            when (code) {
                0 -> resetAttributes()
                1 -> currentBold = true
                2 -> currentDim = true
                3 -> currentItalic = true
                4 -> currentUnderline = true
                5 -> currentBlink = true
                7 -> currentReverse = true
                9 -> currentStrikethrough = true
                21, 22 -> { currentBold = false; currentDim = false }
                23 -> currentItalic = false
                24 -> currentUnderline = false
                25 -> currentBlink = false
                27 -> currentReverse = false
                29 -> currentStrikethrough = false
                30..37 -> currentFg = ansiFgColor(code - 30)
                38 -> {
                    i++
                    if (i < args.size) {
                        when (args[i]) {
                            2 -> { // RGB
                                if (i + 3 < args.size) {
                                    currentFg = (0xFF shl 24) | (args[i+1] shl 16) | (args[i+2] shl 8) | args[i+3]
                                    i += 3
                                }
                            }
                            5 -> { // 256 color
                                if (i + 1 < args.size) {
                                    currentFg = ansi256Color(args[i+1])
                                    i++
                                }
                            }
                        }
                    }
                }
                39 -> currentFg = 0xFFE0E0E8
                40..47 -> currentBg = ansiBgColor(code - 40)
                48 -> {
                    i++
                    if (i < args.size) {
                        when (args[i]) {
                            2 -> { // RGB
                                if (i + 3 < args.size) {
                                    currentBg = (0xFF shl 24) | (args[i+1] shl 16) | (args[i+2] shl 8) | args[i+3]
                                    i += 3
                                }
                            }
                            5 -> { // 256 color
                                if (i + 1 < args.size) {
                                    currentBg = ansi256Color(args[i+1])
                                    i++
                                }
                            }
                        }
                    }
                }
                49 -> currentBg = 0xFF0A0A0F
                90..97 -> currentFg = brightAnsiFgColor(code - 90)
                100..107 -> currentBg = brightAnsiBgColor(code - 100)
                else -> {}
            }
            i++
        }
    }

    private fun ansiFgColor(index: Int): Int {
        return when (index) {
            0 -> 0xFF1A1A1A // Black
            1 -> 0xFFE06C75 // Red
            2 -> 0xFF98C379 // Green
            3 -> 0xFFE5C07B // Yellow
            4 -> 0xFF61AFEF // Blue
            5 -> 0xFFC678DD // Magenta
            6 -> 0xFF56B6C2 // Cyan
            7 -> 0xFFABB2BF // White
            else -> 0xFFE0E0E8
        }
    }

    private fun ansiBgColor(index: Int): Int {
        return when (index) {
            0 -> 0xFF1A1A1A
            1 -> 0xFFE06C75
            2 -> 0xFF98C379
            3 -> 0xFFE5C07B
            4 -> 0xFF61AFEF
            5 -> 0xFFC678DD
            6 -> 0xFF56B6C2
            7 -> 0xFFABB2BF
            else -> 0xFF0A0A0F
        }
    }

    private fun brightAnsiFgColor(index: Int): Int {
        return when (index) {
            0 -> 0xFF5C6370 // Bright Black
            1 -> 0xFFE06C75 // Bright Red
            2 -> 0xFF98C379 // Bright Green
            3 -> 0xFFE5C07B // Bright Yellow
            4 -> 0xFF61AFEF // Bright Blue
            5 -> 0xFFC678DD // Bright Magenta
            6 -> 0xFF56B6C2 // Bright Cyan
            7 -> 0xFFFFFFFF // Bright White
            else -> 0xFFE0E0E8
        }
    }

    private fun brightAnsiBgColor(index: Int): Int {
        return when (index) {
            0 -> 0xFF5C6370
            1 -> 0xFFE06C75
            2 -> 0xFF98C379
            3 -> 0xFFE5C07B
            4 -> 0xFF61AFEF
            5 -> 0xFFC678DD
            6 -> 0xFF56B6C2
            7 -> 0xFFFFFFFF
            else -> 0xFF0A0A0F
        }
    }

    private fun ansi256Color(index: Int): Int {
        return when {
            index < 16 -> ansiFgColor(index % 8) // Standard colors
            index < 232 -> { // 6x6x6 color cube
                val r = (index - 16) / 36
                val g = ((index - 16) % 36) / 6
                val b = (index - 16) % 6
                val to255 = { v: Int -> if (v == 0) 0 else v * 40 + 55 }
                (0xFF shl 24) | (to255(r) shl 16) | (to255(g) shl 8) | to255(b)
            }
            else -> { // Grayscale
                val v = (index - 232) * 10 + 8
                (0xFF shl 24) | (v shl 16) | (v shl 8) | v
            }
        }
    }

    private fun resetAttributes() {
        currentBold = false
        currentDim = false
        currentItalic = false
        currentUnderline = false
        currentBlink = false
        currentReverse = false
        currentStrikethrough = false
        currentFg = 0xFFE0E0E8
        currentBg = 0xFF0A0A0F
    }

    // Mode setting
    private fun setMode(args: List<Int>, enabled: Boolean) {
        args.forEach { code ->
            when (code) {
                4 -> insertMode = enabled // IRM
                20 -> {} // LNM - newline mode
                else -> {}
            }
        }
    }

    // Device status/attributes
    private fun deviceStatusReport(code: Int) {
        // Would send response back to terminal
    }

    private fun deviceAttributes(args: List<Int>) {
        // Would send response back to terminal
    }

    private fun setScrollRegion(top: Int, bottom: Int) {
        scrollRegionTop = maxOf(0, minOf(rows - 1, top - 1))
        scrollRegionBottom = maxOf(scrollRegionTop, minOf(rows - 1, bottom - 1))
        cursorRow = scrollRegionTop
        cursorCol = 0
        updateCursor()
    }

    // Cursor save/restore
    private fun saveCursor() {
        savedAttributes["row"] = cursorRow
        savedAttributes["col"] = cursorCol
        savedAttributes["fg"] = currentFg
        savedAttributes["bg"] = currentBg
        savedAttributes["bold"] = currentBold
        savedAttributes["dim"] = currentDim
        savedAttributes["italic"] = currentItalic
        savedAttributes["underline"] = currentUnderline
        savedAttributes["blink"] = currentBlink
        savedAttributes["reverse"] = currentReverse
        savedAttributes["strikethrough"] = currentStrikethrough
    }

    private fun restoreCursor() {
        cursorRow = (savedAttributes["row"] as? Int) ?: 0
        cursorCol = (savedAttributes["col"] as? Int) ?: 0
        currentFg = (savedAttributes["fg"] as? Int) ?: 0xFFE0E0E8
        currentBg = (savedAttributes["bg"] as? Int) ?: 0xFF0A0A0F
        currentBold = (savedAttributes["bold"] as? Boolean) ?: false
        currentDim = (savedAttributes["dim"] as? Boolean) ?: false
        currentItalic = (savedAttributes["italic"] as? Boolean) ?: false
        currentUnderline = (savedAttributes["underline"] as? Boolean) ?: false
        currentBlink = (savedAttributes["blink"] as? Boolean) ?: false
        currentReverse = (savedAttributes["reverse"] as? Boolean) ?: false
        currentStrikethrough = (savedAttributes["strikethrough"] as? Boolean) ?: false
        updateCursor()
    }

    // Character printing
    private fun printChar(ch: Char) {
        if (cursorCol >= cols) {
            if (wrapMode) {
                cursorCol = 0
                cursorRow++
                if (cursorRow > scrollRegionBottom) {
                    scrollUp(1)
                    cursorRow = scrollRegionBottom
                }
            } else {
                cursorCol = cols - 1
            }
        }

        var fg = currentFg
        var bg = currentBg
        if (currentReverse) {
            val temp = fg
            fg = bg
            bg = temp
        }

        buffer[cursorRow][cursorCol] = TerminalCell(
            char = ch,
            foreground = fg,
            background = bg,
            bold = currentBold,
            dim = currentDim,
            italic = currentItalic,
            underline = currentUnderline,
            blink = currentBlink,
            reverse = currentReverse,
            strikethrough = currentStrikethrough,
        )

        cursorCol++
        markDirty(cursorRow)
        updateCursor()
    }

    private fun reset() {
        for (r in 0 until rows) {
            for (c in 0 until cols) {
                buffer[r][c] = TerminalCell.EMPTY
            }
        }
        cursorRow = 0
        cursorCol = 0
        resetAttributes()
        scrollRegionTop = 0
        scrollRegionBottom = rows - 1
        wrapMode = true
        insertMode = false
        originMode = false
        appCursorKeys = false
        appKeypad = false
        bracketedPaste = false
        mouseTracking = 0
        scrollback.clear()
        markAllDirty()
        updateCursor()
    }

    private fun resizeBuffer() {
        val newBuffer = Array(rows) { Array(cols) { TerminalCell.EMPTY } }
        for (r in 0 until minOf(rows, buffer.size)) {
            for (c in 0 until minOf(cols, buffer[r].size)) {
                newBuffer[r][c] = buffer[r][c]
            }
        }
        for (r in 0 until rows) {
            for (c in 0 until cols) {
                buffer[r][c] = newBuffer[r][c]
            }
        }
        markAllDirty()
    }

    private fun markDirty(row: Int) {
        _dirtyRows.add(row)
        _pendingUpdate.incrementAndGet()
    }

    private fun markAllDirty() {
        _dirtyRows.addAll(0 until rows)
        _pendingUpdate.incrementAndGet()
    }

    private fun flushDirtyRows() {
        if (_pendingUpdate.getAndSet(0) > 0) {
            _bufferFlow.value = buffer.map { it.clone() }
            _dirtyRows.clear()
        }
    }

    private fun updateCursor() {
        _cursorFlow.value = CursorPosition(cursorRow, cursorCol, cursorVisible)
    }

    fun resize(newCols: Int, newRows: Int) {
        val oldCols = cols
        val oldRows = rows
        cols = newCols
        rows = newRows
        resizeBuffer()
        scrollRegionBottom = minOf(scrollRegionBottom, rows - 1)
        cursorRow = minOf(cursorRow, rows - 1)
        cursorCol = minOf(cursorCol, cols - 1)
        updateCursor()
    }

    fun setCursorVisible(visible: Boolean) {
        cursorVisible = visible
        updateCursor()
    }
}