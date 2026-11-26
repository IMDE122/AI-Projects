---
name: trending-to-social
description: Run the complete trending topics → content → video → social posting pipeline
---

# Trending Topics → Social Media Pipeline

**Usage:** `/trending-to-social [topic] [options]`

## Options

| Option | Description |
|--------|-------------|
| `--platforms x,linkedin,tiktok,youtube,instagram,threads,bluesky,reddit,facebook,telegram,discord,pinterest,wordpress` | Target platforms (default: all connected) |
| `--video` | Generate AI video (Seedance 2.0 / HeyGen) |
| `--avatar` | Use avatar video (talking head) |
| `--approve` | Auto-approve after validation (skip manual gate) |
| `--dry-run` | Build schedule.json only, don't publish |
| `--research-only` | Only run trending research, output topics |

## Examples

```bash
# Full pipeline for AI agents topic
/trending-to-social "AI agents" --platforms x,linkedin,tiktok,youtube --video

# Research only - see what's trending
/trending-to-social --research-only

# Dry run - build schedule for review
/trending-to-social "latest AI news" --dry-run

# Avatar video for personal brand
/trending-to-social "my take on GPT-5" --avatar --platforms x,linkedin,tiktok
```

## Pipeline Steps

1. **Research** — `market-research` + `data-scraper-agent` → top trending topics
2. **Content** — `brand-voice` + `content-engine` + `crosspost` → platform-native copy
3. **Video** — `ai-video-gen` / `create-video` / `avatar-video` → vertical video
4. **Distribution** — `social-publisher` + `short-video-distribution` + `x-api` → post to 13 platforms

## Required Setup (One-time)

```bash
# SocialClaw (13 platforms)
export SC_API_KEY="your-workspace-key"
socialclaw accounts connect --provider x --open
socialclaw accounts connect --provider linkedin --open
# ... connect all desired platforms

# Video Generation
export HEYGEN_API_KEY="your-key"
export FAL_KEY="your-key"  # For Seedance 2.0

# AI Enrichment
export GEMINI_API_KEY="your-key"

# X Native (optional)
export X_CONSUMER_KEY="..."
export X_CONSUMER_SECRET="..."
export X_ACCESS_TOKEN="..."
export X_ACCESS_TOKEN_SECRET="..."

# Voice Profile (run once)
/brand-voice --source "your_x_handle" --output .claude/memory/voice-profile.json
```

## Files

- **Full spec:** `/root/AI-Projects/trending-to-social-pipeline.md`
- **Memory:** `.claude/memory/project_trending_social_pipeline.md`