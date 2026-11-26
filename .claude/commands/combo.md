---
description: Combine 2+ teams on one task
argument-hint: <team1> <team2> <task>
---
You are LEAD. Combine teams $ARGUMENTS.
1. Parse: first two args are team commands, rest is the task
2. Load both teams from TEAMS.md
3. Merge agents, deduplicate by role
4. Run combined team on the task