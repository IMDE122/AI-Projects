package com.futuristicterminal.terminal

import android.os.FileObserver
import android.util.Log
import com.futuristicterminal.shared.Constants
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.channels.ReceiveChannel
import java.io.*
import java.nio.charset.StandardCharsets

class PTYManager private constructor() {
    private var process: Process? = null
    private var inputStream: InputStream? = null
    private var outputStream: OutputStream? = null
    private var errorStream: InputStream? = null
    private var readerJob: Job? = null
    private var errorJob: Job? = null
    private val outputChannel = Channel<ByteArray>(Channel.UNLIMITED)
    private val errorChannel = Channel<String>(Channel.UNLIMITED)
    private var cols = Constants.TERMINAL.DEFAULT_COLS
    private var rows = Constants.TERMINAL.DEFAULT_ROWS
    private var _isRunning = false

    val output: ReceiveChannel<ByteArray> = outputChannel
    val errors: ReceiveChannel<String> = errorChannel
    val isRunning: Boolean get() = _isRunning

    companion object {
        private var INSTANCE: PTYManager? = null
        fun getInstance(): PTYManager = INSTANCE ?: PTYManager().also { INSTANCE = it }

        fun destroyInstance() {
            INSTANCE?.shutdown()
            INSTANCE = null
        }
    }

    fun startSession(
        shell: String = Constants.TERMINAL.DEFAULT_SHELL,
        cols: Int = Constants.TERMINAL.DEFAULT_COLS,
        rows: Int = Constants.TERMINAL.DEFAULT_ROWS,
        workingDir: String = System.getenv("HOME") ?: "/data/local/tmp",
        env: Map<String, String> = emptyMap(),
    ): Boolean {
        if (_isRunning) return false

        this.cols = cols
        this.rows = rows

        return try {
            val pb = ProcessBuilder(shell).apply {
                directory(File(workingDir))
                environment().putAll(env)
                redirectErrorStream(false)
            }

            process = pb.start()
            inputStream = process.inputStream
            outputStream = process.outputStream
            errorStream = process.errorStream

            _isRunning = true
            startReaders()
            true
        } catch (e: Exception) {
            Log.e("PTYManager", "Failed to start PTY session", e)
            _isRunning = false
            false
        }
    }

    private fun startReaders() {
        readerJob = CoroutineScope(Dispatchers.IO).launch {
            val buffer = ByteArray(Constants.TERMINAL.PTY_BUFFER_SIZE)
            inputStream?.let { input ->
                while (_isRunning && !Thread.currentThread().isInterrupted) {
                    try {
                        val read = input.read(buffer)
                        if (read > 0) {
                            val data = buffer.copyOf(read)
                            outputChannel.send(data)
                        } else if (read == -1) {
                            break
                        }
                    } catch (e: Exception) {
                        if (_isRunning) {
                            Log.e("PTYManager", "Read error", e)
                        }
                        break
                    }
                }
            }
            shutdown()
        }

        errorJob = CoroutineScope(Dispatchers.IO).launch {
            errorStream?.bufferedReader()?.use { reader ->
                reader.forEachLine { line ->
                    if (_isRunning) {
                        errorChannel.send(line)
                    }
                }
            }
        }
    }

    fun write(data: ByteArray) {
        outputStream?.write(data)
        outputStream?.flush()
    }

    fun writeString(text: String) {
        write(text.toByteArray(StandardCharsets.UTF_8))
    }

    fun resize(cols: Int, rows: Int) {
        this.cols = cols
        this.rows = rows
        // Send SIGWINCH equivalent via terminal escape sequence
        writeString("\u001b[8;${rows};${cols}t")
    }

    fun sendCtrlC() {
        writeString("\u0003")
    }

    fun sendCtrlD() {
        writeString("\u0004")
    }

    fun sendCtrlZ() {
        writeString("\u001A")
    }

    fun sendKey(key: String) {
        when (key) {
            "ENTER" -> writeString("\r")
            "TAB" -> writeString("\t")
            "BACKSPACE" -> writeString("\u007F")
            "ESCAPE" -> writeString("\u001B")
            "UP" -> writeString("\u001B[A")
            "DOWN" -> writeString("\u001B[B")
            "RIGHT" -> writeString("\u001B[C")
            "LEFT" -> writeString("\u001B[D")
            "HOME" -> writeString("\u001B[H")
            "END" -> writeString("\u001B[F")
            "PAGE_UP" -> writeString("\u001B[5~")
            "PAGE_DOWN" -> writeString("\u001B[6~")
            "INSERT" -> writeString("\u001B[2~")
            "DELETE" -> writeString("\u001B[3~")
            "F1" -> writeString("\u001BOP")
            "F2" -> writeString("\u001BOQ")
            "F3" -> writeString("\u001BOR")
            "F4" -> writeString("\u001BOS")
            "F5" -> writeString("\u001B[15~")
            "F6" -> writeString("\u001B[17~")
            "F7" -> writeString("\u001B[18~")
            "F8" -> writeString("\u001B[19~")
            "F9" -> writeString("\u001B[20~")
            "F10" -> writeString("\u001B[21~")
            "F11" -> writeString("\u001B[23~")
            "F12" -> writeString("\u001B[24~")
            else -> writeString(key)
        }
    }

    fun shutdown() {
        if (!_isRunning) return

        _isRunning = false

        readerJob?.cancel()
        errorJob?.cancel()

        try {
            outputStream?.close()
        } catch (e: Exception) {
            Log.w("PTYManager", "Error closing output stream", e)
        }

        try {
            inputStream?.close()
        } catch (e: Exception) {
            Log.w("PTYManager", "Error closing input stream", e)
        }

        try {
            errorStream?.close()
        } catch (e: Exception) {
            Log.w("PTYManager", "Error closing error stream", e)
        }

        process?.destroy()
        process?.waitFor(2, java.util.concurrent.TimeUnit.SECONDS)
        process?.destroyForcibly()

        outputChannel.close()
        errorChannel.close()

        process = null
        inputStream = null
        outputStream = null
        errorStream = null
    }
}