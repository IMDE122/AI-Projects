plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.futuristicterminal.ai"
    compileSdk = 35

    defaultConfig {
        minSdk = 29
    }

    buildFeatures {
        compose = true
    }

    composeOptions {
        kotlinCompilerExtensionVersion = "1.5.3"
    }

    kotlin {
        jvmToolchain(17)
    }
}

dependencies {
    implementation(project(":shared"))
    implementation(project(":terminal-core"))

    val composeBom = platform("androidx.compose:compose-bom:2024.10.00")
    val composeUi = "androidx.compose.ui:ui:1.7.0"
    val composeMaterial3 = "androidx.compose.material3:material3:1.3.0"
    val composeRuntime = "androidx.compose.runtime:runtime:1.7.0"
    val coroutines = "org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1"
    val lifecycle = "androidx.lifecycle:lifecycle-runtime-ktx:2.8.4"
    val okhttp = "com.squareup.okhttp3:okhttp:4.12.0"
    val okhttpLogging = "com.squareup.okhttp3:logging-interceptor:4.12.0"
    val kotlinxSerialization = "org.jetbrains.kotlinx:kotlinx-serialization-json:1.6.3"
    val kotlinxSerializationCore = "org.jetbrains.kotlinx:kotlinx-serialization-core:1.6.3"
    val room = "androidx.room:room-runtime:2.6.1"
    val roomKtx = "androidx.room:room-ktx:2.6.1"
    val roomCompiler = "androidx.room:room-compiler:2.6.1"
    val securityCrypto = "androidx.security:security-crypto:1.1.0-alpha06"
    val biometric = "androidx.biometric:biometric:1.2.0-alpha04"

    implementation(composeBom)
    implementation(composeUi)
    implementation(composeMaterial3)
    implementation(composeRuntime)
    implementation(coroutines)
    implementation(lifecycle)
    implementation(okhttp)
    implementation(okhttpLogging)
    implementation(kotlinxSerialization)
    implementation(kotlinxSerializationCore)
    implementation(room)
    implementation(roomKtx)
    ksp(roomCompiler)
    implementation(securityCrypto)
    implementation(biometric)
}