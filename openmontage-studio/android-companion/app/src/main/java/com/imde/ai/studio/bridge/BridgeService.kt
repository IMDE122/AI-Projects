package com.imde.ai.studio.bridge

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import com.imde.ai.studio.MainActivity
import com.imde.ai.studio.R
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import java.net.InetSocketAddress
import java.nio.channels.ServerSocketChannel
import java.nio.channels.SocketChannel
import java.util.concurrent.Executors

class BridgeService : Service() {

    companion object {
        private const val TAG = "BridgeService"
        private const val CHANNEL_ID = "imde_bridge_channel"
        private const val NOTIFICATION_ID = 1
        private const val BRIDGE_PORT = 8081
        private const val WS_PORT = 8082
    }

    private val coroutineScope = CoroutineScope(Dispatchers.IO)
    private var serverThread: Thread? = null
    private var wsServerThread: Thread? = null
    private var isRunning = false

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
        Log.d(TAG, "Bridge Service created")
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (!isRunning) {
            startBridgeServer()
        }
        return START_STICKY
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "IMDE AI Bridge",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Local AI inference bridge service"
                setShowBadge(false)
            }
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.createNotificationChannel(channel)
        }
    }

    private fun startForegroundNotification(): Notification {
        val intent = Intent(this, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(
            this, 0, intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification)
            .setContentTitle("IMDE AI Bridge")
            .setContentText("Local AI inference bridge running on port $BRIDGE_PORT")
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .build()
    }

    private fun startBridgeServer() {
        isRunning = true

        // HTTP Server for REST API
        serverThread = Thread {
            try {
                val serverSocket = ServerSocketChannel.open()
                serverSocket.bind(InetSocketAddress(BRIDGE_PORT))
                serverSocket.configureBlocking(true)
                Log.d(TAG, "HTTP Bridge server started on port $BRIDGE_PORT")

                while (isRunning && !Thread.interrupted()) {
                    val clientSocket = serverSocket.accept()
                    if (clientSocket != null) {
                        handleHttpClient(clientSocket)
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "HTTP Bridge server error: ${e.message}")
            }
        }.apply { start() }

        // WebSocket Server for real-time communication
        wsServerThread = Thread {
            try {
                val serverSocket = ServerSocketChannel.open()
                serverSocket.bind(InetSocketAddress(WS_PORT))
                serverSocket.configureBlocking(true)
                Log.d(TAG, "WebSocket Bridge server started on port $WS_PORT")

                while (isRunning && !Thread.interrupted()) {
                    val clientSocket = serverSocket.accept()
                    if (clientSocket != null) {
                        handleWebSocketClient(clientSocket)
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "WebSocket Bridge server error: ${e.message}")
            }
        }.apply { start() }

        // Start foreground
        startForeground(NOTIFICATION_ID, startForegroundNotification())
    }

    private fun handleHttpClient(socket: SocketChannel) {
        // Handle HTTP requests for model management, inference, etc.
        // This is a simplified implementation
        try {
            val buffer = java.nio.ByteBuffer.allocate(8192)
            val bytesRead = socket.read(buffer)
            if (bytesRead > 0) {
                buffer.flip()
                val request = String(buffer.array(), 0, bytesRead)

                // Parse HTTP request and route to appropriate handler
                val response = processHttpRequest(request)

                val responseBytes = response.toByteArray()
                socket.write(java.nio.ByteBuffer.wrap(responseBytes))
            }
        } catch (e: Exception) {
            Log.e(TAG, "HTTP client handling error: ${e.message}")
        } finally {
            try { socket.close() } catch (e: Exception) {}
        }
    }

    private fun processHttpRequest(request: String): String {
        // Simple HTTP response
        val body = """{"status": "ok", "service": "IMDE AI Bridge", "version": "1.0"}"""
        return "HTTP/1.1 200 OK\r\n" +
               "Content-Type: application/json\r\n" +
               "Content-Length: ${body.length}\r\n" +
               "Access-Control-Allow-Origin: *\r\n" +
               "\r\n" +
               body
    }

    private fun handleWebSocketClient(socket: SocketChannel) {
        // Handle WebSocket upgrade and communication
        // Simplified - would need proper WebSocket implementation
        try {
            val buffer = java.nio.ByteBuffer.allocate(8192)
            val bytesRead = socket.read(buffer)
            if (bytesRead > 0) {
                buffer.flip()
                val request = String(buffer.array(), 0, bytesRead)

                if (request.contains("Upgrade: websocket")) {
                    // Send WebSocket upgrade response
                    val response = "HTTP/1.1 101 Switching Protocols\r\n" +
                                   "Upgrade: websocket\r\n" +
                                   "Connection: Upgrade\r\n" +
                                   "Sec-WebSocket-Accept: ${computeAcceptKey(request)}\r\n" +
                                   "\r\n"
                    socket.write(java.nio.ByteBuffer.wrap(response.toByteArray()))

                    // Handle WebSocket frames
                    handleWebSocketFrames(socket)
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "WebSocket client handling error: ${e.message}")
        } finally {
            try { socket.close() } catch (e: Exception) {}
        }
    }

    private fun computeAcceptKey(request: String): String {
        // Extract Sec-WebSocket-Key and compute accept key
        val keyLine = request.lines().find { it.startsWith("Sec-WebSocket-Key:") }
        val key = keyLine?.substringAfter(":")?.trim() ?: ""
        val guid = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
        val sha1 = java.security.MessageDigest.getInstance("SHA-1")
            .digest("$key$guid".toByteArray())
        return android.util.Base64.encodeToString(sha1, android.util.Base64.NO_WRAP)
    }

    private fun handleWebSocketFrames(socket: SocketChannel) {
        // Handle WebSocket frame parsing and response
        // This would need a proper WebSocket frame parser
    }

    override fun onDestroy() {
        isRunning = false
        serverThread?.interrupt()
        wsServerThread?.interrupt()
        coroutineScope.cancel()
        Log.d(TAG, "Bridge Service destroyed")
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}