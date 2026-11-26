# Kokoro Default TTS
1. Read registry/tts-engine.json.
2. Confirm registered Kokoro executable/package/model path and chosen voice with a lightweight check.
3. Verify language and voice support from installed model metadata/docs.
4. If supported, synthesize phrase-sized chunks and preserve exact text and chunk timing.
5. If unsupported/unavailable, stop and ask before choosing fallback.
6. Never perform broad alternative TTS discovery during routine `/vidgen`.
