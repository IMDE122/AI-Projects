# IMDE Codex Autonomous Agent Ecosystem

This directory hosts the **IMDE Codex Autonomous Agent Ecosystem** — a persistent, reusable AI agent organization inside the Codex environment for IMDE Automation Studio.

## Ecosystem Location

The full ecosystem lives at:
```
~/.codex/imde-ecosystem/
```

## Terminal Commands

Use the `imde` CLI (alias `im`) to manage the ecosystem:

| Command | Purpose |
|---------|---------|
| `imde status` | Show ecosystem status summary |
| `imde agents` | List registered agents |
| `imde skills` | List registered skills |
| `imde tools` | List registered tools |
| `imde plugins` | List registered plugins |
| `imde teams` | List registered teams |
| `imde skillsets` | List registered skillsets |
| `imde scan` | Scan for new/changed resources |
| `imde discover` | Discover resources from local directories |
| `imde install <resource>` | Install/register a resource |
| `imde verify` | Verify registries load correctly |
| `imde update` | Check for updates with backup |
| `imde memory` | Show persistent memory files |
| `imde history` | Show session history |
| `imde team <name>` | Show details of a team |
| `imde run <task>` | Run a delegated task |
| `imde doctor` | Run environment health check |

## Registry Files

All registry metadata is stored in `~/.codex/imde-ecosystem/registry/`:

- `agents.json` — 9 agents
- `skills.json` — 424 skills
- `tools.json` — 6 tools
- `plugins.json` — 1 plugin (ECC v2.2.3)
- `teams.json` — 6 teams
- `skillsets.json` — 6 skillsets
- `integrations.json` — 2 integrations

## Agents

| Agent | Role |
|-------|------|
| chief-architect | Chief Architect |
| lead-developer | Lead Developer |
| research-agent | Research Agent |
| qa-agent | QA Agent |
| security-agent | Security Agent |
| automation-engineer | Automation Engineer |
| documentation-agent | Documentation Agent |
| memory-manager | Memory Manager |
| integration-engineer | Integration Engineer |

## Teams

| Team | Members |
|------|---------|
| architecture-team | chief-architect, research-agent, security-agent |
| development-team | lead-developer, integration-engineer |
| research-team | research-agent, documentation-agent |
| quality-team | qa-agent, security-agent |
| automation-team | automation-engineer, memory-manager, lead-developer |
| full-project-team | all 9 agents |

## Skillsets

| Skillset | Skills |
|----------|--------|
| fullstack-development | architecture, frontend, backend, api-design, database, testing, debugging |
| autonomous-coding | repository-inspection, task-planning, implementation, test-execution, error-correction, code-review |
| research-and-analysis | github-discovery, documentation-research, dependency-evaluation, open-source-comparison |
| testing-and-debugging | unit-testing, integration-testing, regression-testing, error-reproduction, acceptance-verification |
| automation-engineering | workflow-creation, agent-orchestration, task-scheduling, recovery, monitoring |
| security-review | dependency-auditing, permission-reviews, secret-protection, vulnerability-detection, workspace-boundary-checks |

## Persistent Memory

Memory files live in `~/.codex/imde-ecosystem/memory/`:
- `PROJECT_CONTEXT.md` — project overview
- `SESSION_HISTORY.md` — session log
- `ARCHITECTURE_DECISIONS.md` — ADRs
- `COMPLETED_TASKS.md` / `PENDING_TASKS.md` — task tracking
- `USER_WORKFLOW.md` — command reference
- `TEAM_ASSIGNMENTS.md` — team rosters
- `KNOWN_ISSUES.md` — known issues
- `RESOURCE_DISCOVERY_LOG.md` — discovery log

## Safety Constraints

- Do not modify the existing Claude Code installation or launcher.
- Do not overwrite the FreeLLMAPI configuration.
- Never expose API keys, secrets, or credentials.
- Workspace-bounded operations only.
- Do not falsely report resources as installed/verified.

## Environment Facts

- Codex CLI: `codex-cli 0.171.0`
- Model provider: FreeLLMAPI at `http://127.0.0.1:3001/v1`
- Primary workspace: `/root/AI-Projects`
- ECC plugin: v2.2.3 at `/root/AI-Projects/ECC/.codex-plugin/plugin.json`
