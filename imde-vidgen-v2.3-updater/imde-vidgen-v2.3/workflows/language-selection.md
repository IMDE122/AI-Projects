# IMDE VIDGEN — Language Selection

## When to ask
Ask only if the user has not already specified the language in `/vidgen <topic>` or the surrounding request.

## Suggested prompt
“Anong language ang gusto mo para sa video? Puwede kang pumili ng Filipino, English, Taglish, Spanish, Japanese, Korean, Chinese, Arabic, French, German, Portuguese, Indonesian, Thai, Vietnamese, o magbigay ng ibang language.”

Then ask separately only if needed:
- Narration/dialogue language
- Subtitle language
- On-screen text language

If the user says “same language,” use the narration/dialogue language for subtitles and on-screen text. Avoid asking questions already answered.

## Language fields
```yaml
video_language: "<selected>"
narration_dialogue_language: "<selected>"
subtitle_language: "<selected or same>"
on_screen_text_language: "<selected or same>"
voice_language_accent: "<verified local voice or unavailable>"
```

## Technical checks
- Verify local TTS support for the exact language/accent before promising generated speech.
- Verify font glyph coverage and subtitle rendering for the selected script.
- For right-to-left scripts, verify shaping and directionality in the actual render pipeline.
- Never silently fall back to Filipino or English when a selected language is unsupported. Explain the limitation and offer text subtitles, user-recorded narration, or another installed compatible local tool.
- Keep translations natural and culturally appropriate. Preserve factual meaning, names, dates, and quotations.
