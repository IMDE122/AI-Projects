# Discover and Cache
1. Run only on first setup or explicit `/vidgen --refresh-tools`.
2. Enumerate installed skill directories, relevant executables and plugin metadata available to the agent.
3. Capture version/path/capabilities/requirements/limitations/test status.
4. Test only safe, non-destructive version/help commands.
5. Save registry JSON atomically; retain prior copy.
6. Do not scan TTS alternatives. Register Kokoro as default and record whether its installation is verified.
7. Later runs read registry and perform lightweight checks only.
