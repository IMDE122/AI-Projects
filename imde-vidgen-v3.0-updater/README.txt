IMDE VIDGEN v3.0
=================

This package upgrades the skill definition and workflows. It does NOT install Kokoro,
Whisper, FFmpeg, fonts, animation applications, model weights, or plugins.

INSTALL (Ubuntu PRoot)
----------------------
1. Copy the ZIP to Android Download.
2. In Ubuntu PRoot:

   cd /root/AI-Projects
   unzip -o /storage/emulated/0/Download/imde-vidgen-v3.0-updater.zip
   cd imde-vidgen-v3.0-updater
   bash install.sh

The installer:
- backs up existing Claude and Codex skill folders OUTSIDE discovery paths;
- installs the v3.0 skill in ~/.claude/skills/vidgen and ~/.agents/skills/vidgen;
- does not delete unrelated skills, commands, tools or plugins;
- does not install models or dependencies.

After installation, restart Claude Code. Claude command: /vidgen <topic>.
Codex skill invocation depends on the installed Codex version (for example $vidgen).

Kokoro:
- fixed default TTS in the skill specification;
- actual installation, voice/language availability and inference are not verified by this package;
- Filipino support must not be assumed.

Local models/tools:
- Whisper.cpp, FFmpeg, Synfig, Krita, Blender and font tools are candidates only;
- inspect compatibility and ask before large downloads/installs.
