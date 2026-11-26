# Render Optimization
- Check free disk space and available memory.
- Sequentially load large models; do not run Kokoro, ASR and animation models concurrently on low-memory devices.
- Render scene chunks and proxies.
- Cache generated audio, subtitle timing, image assets and unchanged scene renders.
- Resume from last successful checkpoint.
- Never delete source media; temporary cleanup requires clear ownership and safe paths.
