#include <jni.h>
#include <string>
#include <android/log.h>
#include "inference_engine.h"

#define LOG_TAG "IMDEInferenceJNI"
#define LOGD(...) __android_log_print(ANDROID_LOG_DEBUG, LOG_TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, LOG_TAG, __VA_ARGS__)

static InferenceEngine* g_engine = nullptr;

extern "C" {

JNIEXPORT void JNICALL
Java_com_imde_ai_studio_inference_InferenceEngine_nativeInit(JNIEnv* env, jobject thiz) {
    if (g_engine == nullptr) {
        g_engine = new InferenceEngine();
    }
}

JNIEXPORT void JNICALL
Java_com_imde_ai_studio_inference_InferenceEngine_nativeDestroy(JNIEnv* env, jobject thiz) {
    if (g_engine != nullptr) {
        delete g_engine;
        g_engine = nullptr;
    }
}

JNIEXPORT jlong JNICALL
Java_com_imde_ai_studio_inference_InferenceEngine_nativeLoadModel(JNIEnv* env, jobject thiz, jstring modelPath, jstring format) {
    if (g_engine == nullptr) return 0;

    const char* path = env->GetStringUTFChars(modelPath, nullptr);
    const char* fmt = env->GetStringUTFChars(format, nullptr);

    jlong handle = g_engine->loadModel(path, fmt);

    env->ReleaseStringUTFChars(modelPath, path);
    env->ReleaseStringUTFChars(format, fmt);

    return handle;
}

JNIEXPORT void JNICALL
Java_com_imde_ai_studio_inference_InferenceEngine_nativeUnloadModel(JNIEnv* env, jobject thiz, jlong handle) {
    if (g_engine == nullptr) return;
    g_engine->unloadModel(handle);
}

JNIEXPORT jstring JNICALL
Java_com_imde_ai_studio_inference_InferenceEngine_nativeRunInference(JNIEnv* env, jobject thiz, jlong handle, jstring inputJson) {
    if (g_engine == nullptr) {
        return env->NewStringUTF("{\"success\":false,\"error\":\"Engine not initialized\"}");
    }

    const char* input = env->GetStringUTFChars(inputJson, nullptr);
    std::string result = g_engine->runInference(handle, input);
    env->ReleaseStringUTFChars(inputJson, input);

    return env->NewStringUTF(result.c_str());
}

} // extern "C"