# Advanced FFmpeg Compilation
- Verify installed FFmpeg and required filters/encoders.
- Compile scene chunks with validated filters, overlays, ASS subtitles (if libass exists), transitions and audio mix.
- Cache reusable assets and avoid re-encoding unchanged chunks.
- Use proxy first, then final resolution.
- Preserve intermediate project files and logs.
- Validate output with ffprobe and playback/frame inspection where available.
