package com.futuristicterminal.shared

object Constants {
    const val APP_NAME = "FuturisticTerminal"
    const val PACKAGE_NAME = "com.futuristicterminal.app"

    object API {
        const val BASE_URL = "https://api.freellmapi.com"
        const val TIMEOUT_SECONDS = 60L
        const val STREAM_TIMEOUT_SECONDS = 300L
    }

    object UI {
        const val ANIMATION_DURATION_MS = 300L
        const val PARTICLE_COUNT = 150
        const val NEON_GLOW_RADIUS = 8f
    }

    object STORAGE {
        const val DATABASE_NAME = "futuristic_terminal.db"
        const val PREFS_NAME = "terminal_prefs"
        const val MAX_HISTORY_ITEMS = 10000
        const val MAX_SCROLLBACK_LINES = 50000
    }

    object TERMINAL {
        const val DEFAULT_COLS = 80
        const val DEFAULT_ROWS = 24
        const val DEFAULT_SHELL = "/system/bin/sh"
        const val PTY_BUFFER_SIZE = 8192
    }

    object AI {
        const val DEFAULT_MODEL = "claude-3-5-sonnet"
        const val MAX_TOKENS = 8192
        const val TEMPERATURE = 0.7f
        const val MAX_CONVERSATION_HISTORY = 100
    }

    object WORKFLOW {
        const val MAX_PARALLEL_AGENTS = 5
        const val DEFAULT_TIMEOUT_MS = 300000L
        const val MAX_RETRIES = 3
    }
}