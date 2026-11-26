IMDE VIDGEN v2.3 — Multilingual upgrade installer

This updates the existing Claude Code and Codex vidgen skill folders.
Existing folders are backed up with a timestamp before replacement.

Ubuntu PRoot / Linux:
  unzip -o imde-vidgen-v2.3-multilingual-updater.zip
  cd imde-vidgen-v2.3-updater
  bash install.sh

Then restart Claude Code and Codex.

Claude Code invocation: /vidgen <topic>
Codex invocation: $vidgen <topic> or choose it from /skills.

This does not install AI models, TTS engines, fonts, FFmpeg, or cloud services.
