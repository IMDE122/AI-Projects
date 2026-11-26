plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
    id("com.google.dagger.hilt.android") version "2.48.1" apply false
}

android {
    namespace = "com.futuristicterminal.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.futuristicterminal.app"
        minSdk = 29
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
    }

    signingConfigs {
        create("release") {
            val keystorePath = System.getenv("KEYSTORE_PATH") ?: ""
            val keystorePassword = System.getenv("KEYSTORE_PASSWORD") ?: ""
            val keyAliasEnv = System.getenv("KEY_ALIAS") ?: ""
            val keyPasswordEnv = System.getenv("KEY_PASSWORD") ?: ""

            if (keystorePath.isNotBlank() && keystorePassword.isNotBlank() && keyAliasEnv.isNotBlank() && keyPasswordEnv.isNotBlank()) {
                storeFile = file(keystorePath)
                storePassword = keystorePassword
                keyAlias = keyAliasEnv
                keyPassword = keyPasswordEnv
            } else {
                // Disable signing for debug builds
                storeFile = file("dummy.keystore")
                storePassword = "dummy"
                keyAlias = "dummy"
                keyPassword = "dummy"
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.getByName("release")
        }
        debug {
            isMinifyEnabled = false
            isDebuggable = true
            applicationIdSuffix = ".debug"
            versionNameSuffix = "-debug"
        }
    }

    buildFeatures {
        compose = true
        viewBinding = true
    }

    composeOptions {
        kotlinCompilerExtensionVersion = "1.5.3"
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1,LICENSE,NOTICE}"
        }
    }

    kotlin {
        jvmToolchain(17)
    }
}

dependencies {
    implementation(project(":shared"))
    implementation(project(":terminal-core"))
    implementation(project(":ai-agents"))
    implementation(project(":ui-effects"))
    implementation(project(":workflow-engine"))
    implementation(project(":plugin-system"))

    // Core Android
    val coreKtx = "androidx.core:core-ktx:1.13.1"
    val activityCompose = "androidx.activity:activity-compose:1.9.0"
    val lifecycleViewModel = "androidx.lifecycle:lifecycle-viewmodel-compose:2.8.4"
    val lifecycleRuntime = "androidx.lifecycle:lifecycle-runtime-ktx:2.8.4"
    val savedState = "androidx.lifecycle:lifecycle-viewmodel-savedstate:2.8.4"

    // Compose
    val composeBom = platform("androidx.compose:compose-bom:2024.10.00")
    val composeUi = "androidx.compose.ui:ui:1.7.0"
    val composeUiGraphics = "androidx.compose.ui:ui-graphics:1.7.0"
    val composeFoundation = "androidx.compose.foundation:foundation:1.7.0"
    val composeMaterial3 = "androidx.compose.material3:material3:1.3.0"
    val composeMaterialIcons = "androidx.compose.material:material-icons-extended-android:1.7.0"
    val composeRuntime = "androidx.compose.runtime:runtime:1.7.0"
    val composeAnimation = "androidx.compose.animation:animation:1.7.0"
    val composeAnimationGraphics = "androidx.compose.animation:animation-graphics:1.7.0"
    val composeWindow = "androidx.compose.material3:material3-window-size-class:1.3.0"

    // Navigation
    val navigationCompose = "androidx.navigation:navigation-compose:2.8.4"

    // Hilt DI
    val hilt = "com.google.dagger:hilt-android:2.48.1"
    val hiltCompiler = "com.google.dagger:hilt-compiler:2.48.1"

    // Coroutines
    val coroutines = "org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1"

    // Coil Image Loading
    val coil = "io.coil-kt:coil-compose:2.6.0"

    // Room
    val room = "androidx.room:room-runtime:2.6.1"
    val roomKtx = "androidx.room:room-ktx:2.6.1"
    val roomCompiler = "androidx.room:room-compiler:2.6.1"

    // DataStore
    val datastore = "androidx.datastore:datastore-preferences:1.1.1"

    // Security
    val securityCrypto = "androidx.security:security-crypto:1.1.0-alpha06"
    val biometric = "androidx.biometric:biometric:1.2.0-alpha04"

    // Serialization
    val kotlinxSerialization = "org.jetbrains.kotlinx:kotlinx-serialization-json:1.6.3"

    // OkHttp
    val okhttp = "com.squareup.okhttp3:okhttp:4.12.0"

    // WorkManager
    val workManager = "androidx.work:work-runtime-ktx:2.9.0"

    implementation(composeBom)
    implementation(coreKtx)
    implementation(activityCompose)
    implementation(lifecycleViewModel)
    implementation(lifecycleRuntime)
    implementation(savedState)
    implementation(composeUi)
    implementation(composeUiGraphics)
    implementation(composeFoundation)
    implementation(composeMaterial3)
    implementation(composeMaterialIcons)
    implementation(composeRuntime)
    implementation(composeAnimation)
    implementation(composeAnimationGraphics)
    implementation(composeWindow)
    implementation(navigationCompose)
    implementation(hilt)
    ksp(hiltCompiler)
    implementation(coroutines)
    implementation(coil)
    implementation(room)
    implementation(roomKtx)
    ksp(roomCompiler)
    implementation(datastore)
    implementation(securityCrypto)
    implementation(biometric)
    implementation(kotlinxSerialization)
    implementation(okhttp)
    implementation(workManager)

    // Testing
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.jetbrains.kotlin:kotlin-test:2.0.0")
    testImplementation("org.mockito.kotlin:mockito-kotlin:5.1.0")
    testImplementation("com.google.dagger:hilt-android-testing:2.48.1")
    kspTest("com.google.dagger:hilt-compiler:2.48.1")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test.espresso:espresso-core:3.5.1")
    androidTestImplementation("androidx.compose.ui:ui-test-junit4:1.7.0")
    androidTestImplementation("androidx.compose.ui:ui-test-manifest:1.7.0")
    androidTestImplementation("com.google.dagger:hilt-android-testing:2.48.1")
    kspAndroidTest("com.google.dagger:hilt-compiler:2.48.1")
}

ksp {
    arg("room.schemaLocation", "$projectDir/schemas")
}

kotlin {
    jvmToolchain(17)
}