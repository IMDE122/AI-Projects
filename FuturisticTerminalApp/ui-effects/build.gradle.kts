plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.futuristicterminal.uieffects"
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

    val composeBom = platform("androidx.compose:compose-bom:2024.10.00")
    val composeUi = "androidx.compose.ui:ui:1.7.0"
    val composeUiGraphics = "androidx.compose.ui:ui-graphics:1.7.0"
    val composeFoundation = "androidx.compose.foundation:foundation:1.7.0"
    val composeMaterial3 = "androidx.compose.material3:material3:1.3.0"
    val composeRuntime = "androidx.compose.runtime:runtime:1.7.0"
    val composeAnimation = "androidx.compose.animation:animation:1.7.0"
    val composeAnimationGraphics = "androidx.compose.animation:animation-graphics:1.7.0"
    val coroutines = "org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1"
    val lifecycle = "androidx.lifecycle:lifecycle-runtime-ktx:2.8.4"

    implementation(composeBom)
    implementation(composeUi)
    implementation(composeUiGraphics)
    implementation(composeFoundation)
    implementation(composeMaterial3)
    implementation(composeRuntime)
    implementation(composeAnimation)
    implementation(composeAnimationGraphics)
    implementation(coroutines)
    implementation(lifecycle)
}