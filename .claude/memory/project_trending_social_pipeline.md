---
name: trending-social-pipeline
description: Complete trending topics research → content generation → video creation → social media posting pipeline using internal skills only
metadata:
  type: project
---

# Trending Topics → Social Media Pipeline

**Fully automated daily pipeline** using only internal skills — no Composio needed.

## Pipeline Stages

1. **Trending Research** — `market-research` + `data-scraper-agent` skills
   - Sources: X/Twitter, Reddit, HackerNews, GitHub Trending, Product Hunt, TechCrunch
   - AI scoring with Gemini Flash (free tier)
   - Outputs top 3-5 topics/day

2. **Content Generation** — `brand-voice` + `content-engine` + `crosspost`
   - Voice profile from your best posts
   - Platform-native: X thread, LinkedIn, Threads, Bluesky, newsletter
   - Video scripts for short-form

3. **Video Generation** — `ai-video-gen` + `create-video` + `avatar-video`
   - Seedance 2.0 (via fal.ai) for cinematic + synced audio
   - HeyGen for avatar/talking head
   - Remotion/Manim for code-generated visuals
   - 9:16 vertical for Shorts/Reels/TikTok

4. **Distribution** — `social-publisher` (SocialClaw) + `short-video-distribution` + `x-api`
   - 13 platforms via single SocialClaw workspace key
   - Platform-specific metadata, privacy, disclosures
   - Explicit approval gate before publishing
   - Native X API for threads

## Quick Commands

```bash
# One-shot manual run
/trending-to-social "AI agents" --platforms x,linkedin,tiktok,youtube --video

# Daily automation via GitHub Actions (see pipeline doc)
# Set secrets: SC_API_KEY, HEYGEN_API_KEY, FAL_KEY, GEMINI_API_KEY, X_* keys
```

## Files

- **Full spec:** `/root/AI-Projects/trending-to-social-pipeline.md`
- **Skills used:** market-research, data-scraper-agent, brand-voice, content-engine, crosspost, ai-video-gen, create-video, avatar-video, social-publisher, short-video-distribution, x-api

## Cost

~$5-20/month for daily videos across 5 platforms (all free tiers available)