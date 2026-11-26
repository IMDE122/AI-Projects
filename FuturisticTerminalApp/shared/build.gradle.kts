plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.futuristicterminal.shared"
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
    val composeBom = platform("androidx.compose:compose-bom:2024.10.00")
    val coreKtx = "androidx.core:core-ktx:1.13.1"
    val coroutines = "org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1"
    val lifecycle = "androidx.lifecycle:lifecycle-runtime-ktx:2.8.4"
    val material3 = "androidx.compose.material3:material3:1.3.0"
    val materialIcons = "androidx.compose.material:material-icons-extended-android:1.7.0"

    implementation(composeBom)
    implementation(coreKtx)
    implementation(coroutines)
    implementation(lifecycle)
    implementation(material3)
    implementation(materialIcons)

    // Testing
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.jetbrains.kotlin:kotlin-test:2.0.0")
    testImplementation("org.mockito.kotlin:mockito-kotlin:5.1.0")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test.espresso:espresso-core:3.5.1")
    androidTestImplementation("androidx.compose.ui:ui-test-junit4:1.7.0")
    androidTestImplementation("androidx.compose.ui:ui-test-manifest:1.7.0")
}

