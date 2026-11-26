package com.futuristicterminal.app

import android.app.Application
import dagger.hilt.android.HiltAndroidApp

@HiltAndroidApp
class FuturisticTerminalApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        // Initialize any global state here
    }
}