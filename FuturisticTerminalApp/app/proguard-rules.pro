# FuturisticTerminal ProGuard Rules

# Keep Hilt generated classes
-keep class dagger.hilt.** { *; }
-keep class * extends dagger.hilt.android.HiltAndroidApp { *; }
-keep class * extends dagger.hilt.android.HiltViewModel { *; }

# Keep Room entities and DAOs
-keep class com.futuristicterminal.**.*Entity { *; }
-keep class com.futuristicterminal.**.*Dao { *; }
-keep class com.futuristicterminal.**.*Database { *; }

# Keep serialization classes
-keep class kotlinx.serialization.** { *; }
-keep class * implements kotlinx.serialization.KSerializer { *; }

# Keep OkHttp and Retrofit
-keep class okhttp3.** { *; }
-keep class okio.** { *; }
-keep class com.squareup.okhttp3.** { *; }
-dontwarn okhttp3.**
-dontwarn okio.**

# Keep Gson/Kotlinx serialization
-keep class com.google.gson.** { *; }
-dontwarn com.google.gson.**

# Keep Coroutines
-keep class kotlinx.coroutines.** { *; }
-dontwarn kotlinx.coroutines.**

# Keep Compose
-keep class androidx.compose.** { *; }
-dontwarn androidx.compose.**

# Keep Material3
-keep class androidx.compose.material3.** { *; }
-dontwarn androidx.compose.material3.**

# Keep Lifecycle/ViewModel
-keep class androidx.lifecycle.** { *; }
-dontwarn androidx.lifecycle.**

# Keep Room
-keep class androidx.room.** { *; }
-dontwarn androidx.room.**

# Keep DataStore
-keep class androidx.datastore.** { *; }
-dontwarn androidx.datastore.**

# Keep Security Crypto
-keep class androidx.security.** { *; }
-dontwarn androidx.security.**

# Keep Biometric
-keep class androidx.biometric.** { *; }
-dontwarn androidx.biometric.**

# Keep WorkManager
-keep class androidx.work.** { *; }
-dontwarn androidx.work.**

# Keep Coil
-keep class coil.** { *; }
-dontwarn coil.**

# Keep our app classes
-keep class com.futuristicterminal.app.** { *; }
-keep class com.futuristicterminal.shared.** { *; }
-keep class com.futuristicterminal.terminal.** { *; }
-keep class com.futuristicterminal.ai.** { *; }
-keep class com.futuristicterminal.uieffects.** { *; }
-keep class com.futuristicterminal.workflow.** { *; }
-keep class com.futuristicterminal.plugin.** { *; }

# Keep enums
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

# Keep Parcelable
-keep class * implements android.os.Parcelable {
    public static final android.os.Parcelable$Creator *;
}

# Keep Serializable
-keepclassmembers class * implements java.io.Serializable {
    static final long serialVersionUID;
    private static final java.io.ObjectStreamField[] serialPersistentFields;
    !static !transient <fields>;
    !private <fields>;
    !private <methods>;
    private void writeObject(java.io.ObjectOutputStream);
    private void readObject(java.io.ObjectInputStream);
    java.lang.Object writeReplace();
    java.lang.Object readResolve();
}

# Keep annotations
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes InnerClasses
-keepattributes EnclosingMethod

# Remove logging in release
-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int i(...);
    public static int w(...);
    public static int d(...);
    public static int e(...);
}

# Optimize
-optimizationpasses 5
-allowaccessmodification
-mergeinterfacesaggressively

# Keep line numbers for debugging
-keepattributes SourceFile,LineNumberTable

# Don't warn about missing classes
-dontwarn java.nio.file.**
-dontwarn java.lang.module.**
-dontwarn org.codehaus.mojo.animal_sniffer.IgnoreJRERequirement