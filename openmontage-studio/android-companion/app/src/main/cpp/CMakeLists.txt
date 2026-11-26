cmake_minimum_required(VERSION 3.22.1)
project("inference_engine" LANGUAGES C CXX)

# Set C++ standard
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Android configuration
if(ANDROID)
    set(CMAKE_ANDROID_NDK_TOOLCHAIN_VERSION clang)
    set(CMAKE_ANDROID_STL c++_shared)
endif()

# Build types
set(CMAKE_CXX_FLAGS_DEBUG "-O0 -g")
set(CMAKE_CXX_FLAGS_RELEASE "-O3 -DNDEBUG")

# Include directories
include_directories(
    ${CMAKE_CURRENT_SOURCE_DIR}/include
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp
    ${CMAKE_CURRENT_SOURCE_DIR}/onnxruntime/include
)

# llama.cpp library
add_library(llama STATIC
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/ggml.c
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/ggml-backend.c
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/ggml-alloc.c
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/ggml-quant.c
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/llama.cpp
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/common/common.cpp
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/common/console.cpp
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/common/sampling.cpp
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/common/grammar-parser.cpp
)

target_include_directories(llama PUBLIC
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/common
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/ggml/include
    ${CMAKE_CURRENT_SOURCE_DIR}/llama.cpp/ggml/src
)

# llama.cpp compile options
target_compile_options(llama PRIVATE
    -DGGML_USE_LLAMAFILE
    -DGGML_USE_ACCELERATE=OFF
    -DGGML_USE_BLAS=OFF
    -DGGML_USE_CUBLAS=OFF
    -DGGML_USE_CLBLAST=OFF
    -DGGML_USE_VULKAN=OFF
    -DGGML_USE_METAL=OFF
    -DGGML_USE_OPENCL=OFF
    -DGGML_USE_CANN=OFF
    -DGGML_USE_SYCL=OFF
    -DGGML_USE_KOMPUTE=OFF
    -DGGML_USE_RPC=OFF
)

# ONNX Runtime wrapper
add_library(onnx_wrapper STATIC
    ${CMAKE_CURRENT_SOURCE_DIR}/onnx_wrapper.cpp
)

target_include_directories(onnx_wrapper PUBLIC
    ${CMAKE_CURRENT_SOURCE_DIR}/onnxruntime/include
)

# Main inference engine library
add_library(inference_engine SHARED
    ${CMAKE_CURRENT_SOURCE_DIR}/inference_engine.cpp
    ${CMAKE_CURRENT_SOURCE_DIR}/jni_bridge.cpp
)

target_link_libraries(inference_engine PUBLIC
    llama
    onnx_wrapper
    ${CMAKE_DL_LIBS}
    ${CMAKE_THREAD_LIBS_INIT}
    ${log-lib}
    android
)

# Find log library
find_library(log-lib log)

# Installation
install(TARGETS inference_engine
    LIBRARY DESTINATION ${CMAKE_INSTALL_LIBDIR}
)