# /vidgen command

Invoke only as `/vidgen <topic>`.

Optional explicit maintenance command:
- `/vidgen --refresh-tools` — refresh the local skills/tools/models capability registry. Does not install anything.
- `/vidgen --status` — show registry, Kokoro status and FFmpeg status using lightweight checks.

Normal production:
`/vidgen The story of ...`

Rules:
- Ask language if not specified.
- Kokoro remains default TTS; do not search alternatives during normal runs.
- Choose animation and caption style per scene.
- Present production plan and requirements before costly actions.
- Wait for explicit approval before paid actions, model downloads or large installs.
