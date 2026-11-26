# Trending Topics → Content → Social Pipeline

**Complete automated pipeline** using only internal skills — zero external dependencies.

---

## Pipeline Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  TRENDING       │    │  CONTENT         │    │  MEDIA           │    │  DISTRIBUTION   │
│  RESEARCH       │───▶│  ENGINE          │───▶│  GENERATION      │───▶│  & POSTING      │
│                 │    │                  │    │                  │    │                 │
│ • market-research│   │ • content-engine │   │ • ai-video-gen   │   │ • social-publisher│
│ • data-scraper  │   │ • brand-voice    │   │ • create-video   │   │ • short-video-dist│
│ • web search    │   │ • crosspost      │   │ • remotion/manim │   │ • x-api           │
└─────────────────┘    └──────────────────┘    └──────────────────┘    └─────────────────┘
```

---

## Required API Keys (Set Once)

```bash
# Social Publishing
export SC_API_KEY="your-socialclaw-workspace-key"    # 13 platforms via SocialClaw
export HEYGEN_API_KEY="your-heygen-key"              # Video generation
export FAL_KEY="your-fal-key"                        # Seedance 2.0 / Kling / VEO
export GEMINI_API_KEY="your-gemini-key"              # AI enrichment

# X/Twitter (optional, for native X posting)
export X_CONSUMER_KEY="..."
export X_CONSUMER_SECRET="..."
export X_ACCESS_TOKEN="..."
export X_ACCESS_TOKEN_SECRET="..."
```

---

## Step 1: Trending Research

### Option A: Market Research Skill (Structured)

```bash
# Use the market-research skill to research trending topics
# Input: "Find trending AI/tech topics on Twitter/X, Reddit, HackerNews for the last 24h"
# Output: Structured research with sources
```

### Option B: Data Scraper Agent (Automated)

Create `trending-scraper/` using the data-scraper-agent skill:

```yaml
# config.yaml
filters:
  required_keywords: ["AI", "machine learning", "LLM", "agents", "automation", "tech"]
  blocked_keywords: ["crypto", "NFT", "memecoin"]

priorities:
  - "Breaking AI model releases"
  - "Major tech company announcements"
  - "Viral developer tools"
  - "Significant funding rounds"
  - "Open source project launches"

storage:
  provider: "sqlite"

ai:
  enabled: true
  model: "gemini-2.5-flash"
  batch_size: 5
  rate_limit_seconds: 7
  min_score: 60
```

**Sources to scrape:**
- Twitter/X search: `from:affaanmustafa OR from:simonw OR from:karpathy OR from:ylecun` (or your curated list)
- Reddit: r/MachineLearning, r/LocalLLaMA, r/artificial, r/Programming
- HackerNews: Front page + "Show HN" + "Ask HN"
- GitHub Trending: AI/ML repos
- Product Hunt: AI category
- TechCrunch / The Verge / Ars Technica RSS

---

## Step 2: Content Engine

### Voice Profile (Run Once)

```bash
# Use brand-voice skill with your best X posts, articles, talks
# Creates reusable VOICE PROFILE for consistent tone
```

### Generate Platform-Native Content

For each trending topic (top 3-5 per day):

```python
# Using content-engine skill workflow:

# 1. Primary: X/Twitter thread (sharp, compressed)
# 2. Adapted: LinkedIn (more context for broader audience)
# 3. Adapted: Threads/Bluesky (direct, no filler)
# 4. Video script: 60-90 sec vertical (hook → proof → payoff)
# 5. Newsletter: Long-form with sections
```

**Content Rules (from content-engine):**
- One real claim per post
- Specificity > adjectives
- No "in today's rapidly evolving landscape"
- No fake engagement bait
- Lead with strongest artifact/tension

---

## Step 3: Media Generation

### Text Content → Ready

### Video Content (Two Paths)

**Path A: AI Video (HeyGen/fal.ai) - Fastest**

```bash
# ai-video-gen skill with Seedance 2.0 (preferred for cinematic)
# Prompt: "60-second vertical video explaining [topic], 
# professional tech explainer style, synchronized audio, 
# multi-shot with camera movement, 9:16 aspect ratio"
```

**Path B: Code-Generated (Remotion/Manim) - Full Control**

```bash
# create-video or remotion-video-creation skills
# Write TypeScript/Python for exact visuals
# Better for: data viz, code demos, architectural diagrams
```

**Path C: Avatar Video (HeyGen) - Talking Head**

```bash
# avatar-video skill
# Specific avatar, exact script, transparent WebM for compositing
```

---

## Step 4: Distribution & Posting

### SocialClaw (13 Platforms, Single API)

```bash
# social-publisher skill workflow:

# 1. Connect accounts (one-time)
socialclaw accounts connect --provider x --open
socialclaw accounts connect --provider linkedin --open
socialclaw accounts connect --provider instagram_business --open
socialclaw accounts connect --provider tiktok --open
socialclaw accounts connect --provider youtube --open
# ... etc

# 2. Upload media
socialclaw assets upload --file ./video.mp4 --json
# → asset_id

# 3. Build schedule.json (per platform metadata from short-video-distribution)
{
  "posts": [
    {"provider": "x", "account_id": "...", "text": "...", "asset_id": "...", "scheduled_at": "2026-01-15T10:00:00Z"},
    {"provider": "linkedin", "account_id": "...", "text": "...", "asset_id": "...", "scheduled_at": "2026-01-15T10:05:00Z"},
    {"provider": "instagram_business", "account_id": "...", "text": "...", "asset_id": "...", "scheduled_at": "2026-01-15T10:10:00Z"},
    {"provider": "tiktok", "account_id": "...", "text": "...", "asset_id": "...", "scheduled_at": "2026-01-15T10:15:00Z"},
    {"provider": "youtube", "account_id": "...", "text": "...", "asset_id": "...", "scheduled_at": "2026-01-15T10:20:00Z"}
  ]
}

# 4. Validate
socialclaw validate -f schedule.json --json

# 5. Publish (after explicit approval)
socialclaw apply -f schedule.json --json

# 6. Monitor
socialclaw status --run-id <run-id> --json
```

### Short Video Distribution (Platform-Native)

```bash
# short-video-distribution skill ensures:
# - TikTok: Hook in first line, 3-5 specific hashtags
# - YouTube Shorts: Search-optimized title, description repeats promise
# - Reels: First line carries hook, context after fold
# - Privacy per platform (never default public)
# - AI-generated disclosure if applicable
# - Explicit approval gate before publishing
```

### X Native (For Threads)

```bash
# x-api skill for native X posting
# OAuth 1.0a for posting, OAuth 2.0 for search
# Thread support with reply chaining
# Media upload via v1.1 then attach to v2 tweet
```

---

## Complete Daily Automation

### GitHub Actions Workflow

```yaml
# .github/workflows/trending-to-social.yml
name: Trending → Social Pipeline

on:
  schedule:
    - cron: "0 8 * * *"  # Daily at 8 AM UTC
  workflow_dispatch:

jobs:
  trending-research:
    runs-on: ubuntu-latest
    outputs:
      topics: ${{ steps.research.outputs.topics }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.11" }
      - run: pip install -r trending-scraper/requirements.txt
      - name: Run trending research
        env:
          GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
        run: python trending-scraper/main.py
      - name: Output top topics
        id: research
        run: echo "topics=$(cat trending-scraper/output/top_topics.json)" >> $GITHUB_OUTPUT

  content-generation:
    needs: trending-research
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Generate content for each topic
        env:
          HEYGEN_API_KEY: ${{ secrets.HEYGEN_API_KEY }}
          FAL_KEY: ${{ secrets.FAL_KEY }}
          GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
          BRAND_VOICE_PROFILE: ${{ secrets.BRAND_VOICE_PROFILE }}
        run: |
          python content-engine/generate.py \
            --topics "${{ needs.trending-research.outputs.topics }}" \
            --output-dir ./daily-content/$(date +%F)

  video-generation:
    needs: content-generation
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Generate videos
        env:
          HEYGEN_API_KEY: ${{ secrets.HEYGEN_API_KEY }}
          FAL_KEY: ${{ secrets.FAL_KEY }}
        run: |
          python video-gen/generate.py \
            --content-dir ./daily-content/$(date +%F) \
            --output-dir ./daily-videos/$(date +%F)

  social-publishing:
    needs: [content-generation, video-generation]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build schedule.json
        run: |
          python social-publisher/build_schedule.py \
            --content-dir ./daily-content/$(date +%F) \
            --video-dir ./daily-videos/$(date +%F) \
            --output schedule.json
      - name: Validate schedule
        run: socialclaw validate -f schedule.json --json
        env:
          SC_API_KEY: ${{ secrets.SC_API_KEY }}
      - name: Request approval (manual)
        uses: peter-evans/slash-command-dispatch@v4
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
          issue-type: "auto-approval"
          permission: write
          reaction-token: "eyes"
      - name: Publish (after approval)
        if: github.event.comment.body == '/approve'
        run: socialclaw apply -f schedule.json --json
        env:
          SC_API_KEY: ${{ secrets.SC_API_KEY }}
```

---

## Manual One-Shot Command

```bash
# Single command to run full pipeline for today
/trending-to-social "AI agents" --platforms x,linkedin,tiktok,youtube --video --approve
```

---

## Directory Structure

```
trending-to-social/
├── trending-scraper/          # data-scraper-agent
│   ├── config.yaml
│   ├── profile/context.md
│   ├── scraper/sources/
│   ├── ai/pipeline.py
│   ├── storage/
│   └── main.py
├── content-engine/            # brand-voice + content-engine
│   ├── voice-profile.json
│   ├── generate.py
│   └── templates/
├── video-gen/                 # ai-video-gen + create-video
│   ├── generate.py
│   └── prompts/
├── social-publisher/          # social-publisher + short-video-distribution
│   ├── build_schedule.py
│   └── metadata-templates/
├── .github/workflows/
│   └── trending-to-social.yml
├── .env.example
└── requirements.txt
```

---

## Quick Start (5 Minutes)

```bash
# 1. Create project
mkdir -p trending-to-social && cd trending-to-social

# 2. Copy templates from skills
cp -r .claude/skills/data-scraper-agent/* trending-scraper/
cp -r .claude/skills/content-engine/* content-engine/
cp -r .claude/skills/ai-video-gen/* video-gen/
cp -r .claude/skills/social-publisher/* social-publisher/

# 3. Configure
cp .env.example .env
# Edit .env with your API keys

# 4. Set up voice profile (one-time)
/brand-voice --source "your_x_handle" --output content-engine/voice-profile.json

# 5. Test run
python trending-scraper/main.py
python content-engine/generate.py --topics trending-scraper/output/top_topics.json
python video-gen/generate.py --content-dir ./content
python social-publisher/build_schedule.py --content-dir ./content --video-dir ./videos

# 6. Validate & approve
socialclaw validate -f schedule.json
socialclaw apply -f schedule.json  # after manual approval
```

---

## Integration with Existing Projects

| Project | Use Case |
|---------|----------|
| **FuturisticTerminalApp** | Auto-post terminal features, cyberpunk UI demos |
| **artemis** | Share Android automation benchmarks, demo videos |
| **OpenMontage** | Showcase video generation capabilities |
| **claude-code-best-practice** | Publish workflow patterns, skill showcases |
| **Arcade-Hub** | Game dev updates, AI director demos |

---

## Cost Breakdown (All Optional/Free Tier)

| Service | Free Tier | Paid |
|---------|-----------|------|
| GitHub Actions | Unlimited (public) | - |
| Gemini Flash | 500 req/day, 1M tokens | $0.35/M tokens |
| HeyGen | Credits-based | ~$0.50-2/video |
| fal.ai (Seedance) | Credits-based | ~$0.10-0.50/video |
| SocialClaw | Workspace key | Subscription |
| Notion/Supabase | Generous free | - |

**Estimated: ~$5-20/month for daily videos across 5 platforms**

---

## Quality Gates (Automated)

- [ ] Trending topics scored ≥60 by AI
- [ ] Content passes content-engine quality gate
- [ ] Video passes short-video-distribution file check
- [ ] Platform metadata within character limits
- [ ] Privacy/disclosures set per platform
- [ ] Explicit approval before publish
- [ ] Post-publish verification with links

---

## Next Steps

1. **Set up SocialClaw workspace** → Get SC_API_KEY
2. **Configure HeyGen/fal.ai** → Get video generation keys
3. **Run brand-voice** → Create your voice profile
4. **Deploy GitHub Actions** → Add secrets, enable workflow
5. **Test manual run** → Verify end-to-end
6. **Schedule daily** → Let it run automatically

---

**This replaces Composio entirely** — all skills are internal, all APIs are direct, full control, zero vendor lock-in.