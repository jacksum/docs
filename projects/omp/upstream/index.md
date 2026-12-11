# Overview

> Bring a real coding task to your terminal with an agent wired into your editor tools, shell, and models.

omp is a terminal coding agent that runs directly inside your repository. Describe an outcome in plain language and omp searches the codebase, edits files, runs shell commands, queries language servers, drives debuggers, and verifies its changes in a local, resumable session.

## Install in one command

On macOS or Linux:

```sh
curl -fsSL https://omp.sh/install | sh
```

On Windows (PowerShell):

```powershell
irm https://omp.sh/install.ps1 | iex
```

Run `omp` inside a project folder to sign in, pick a default model, and start your first session. See [Install & update](https://omp.sh/docs/install) for Homebrew, Bun, Nix, mise, and updating, or follow the [Quickstart](https://omp.sh/docs/quickstart) for a guided first task.

## Find what you need

| You want to | Start with |
|---|---|
| Install, update, or learn how omp fits together | [Install & update](https://omp.sh/docs/install), [Quickstart](https://omp.sh/docs/quickstart), [How omp works](https://omp.sh/docs/how-it-works), [Coming from other agents](https://omp.sh/docs/coming-from), [Best practices](https://omp.sh/docs/best-practices) |
| Steer turns, plan changes, run autonomous loops, use Tern, or talk by voice | [Using omp](https://omp.sh/docs/using), [Plan mode](https://omp.sh/docs/plan), [Goals & loops](https://omp.sh/docs/goal), [Tern](https://omp.sh/docs/tern), [Voice](https://omp.sh/docs/voice) |
| Resume, branch, fork, compact, or keep memory across sessions | [Sessions](https://omp.sh/docs/sessions), [Session tree](https://omp.sh/docs/session-tree), [Context & compaction](https://omp.sh/docs/context), [Memory](https://omp.sh/docs/memory) |
| Connect accounts, assign model roles, tune speed, or run local models | [Providers](https://omp.sh/docs/providers), [Models & roles](https://omp.sh/docs/roles), [Speed, usage & cost](https://omp.sh/docs/usage), [Custom & local models](https://omp.sh/docs/custom-models), [Prewalk](https://omp.sh/docs/prewalk) |
| Read, edit, debug, browse, review code, commit, or work with GitHub and GitLab | [Files & shell](https://omp.sh/docs/files), [Editing code](https://omp.sh/docs/editing), [Code intelligence & debugging](https://omp.sh/docs/code-intelligence), [Web & browser](https://omp.sh/docs/web), [Desktop control](https://omp.sh/docs/computer), [Code review](https://omp.sh/docs/review), [Commits & git](https://omp.sh/docs/commit), [GitHub & GitLab](https://omp.sh/docs/github) |
| Delegate to parallel subagents, add a reviewer model, or share a live session | [Subagents](https://omp.sh/docs/subagents), [Advisor](https://omp.sh/docs/advisor), [Vibe mode](https://omp.sh/docs/vibe), [Collab & streaming](https://omp.sh/docs/collab) |
| Control approvals, secrets redaction, data flow, and security scans | [Tool approvals](https://omp.sh/docs/approvals), [What leaves your machine](https://omp.sh/docs/privacy), [Credentials & secrets](https://omp.sh/docs/secrets), [Security scans](https://omp.sh/docs/security) |
| Configure settings, project instructions, skills, templates, stream rules, MCP, plugins, or themes | [Settings](https://omp.sh/docs/settings), [Ways to extend omp](https://omp.sh/docs/extend), [Context files](https://omp.sh/docs/context-files), [Skills](https://omp.sh/docs/skills), [Prompt templates & keywords](https://omp.sh/docs/prompt-templates), [Stream rules](https://omp.sh/docs/ttsr), [MCP servers](https://omp.sh/docs/mcp), [Plugins & marketplaces](https://omp.sh/docs/plugins), [Themes & status line](https://omp.sh/docs/themes) |
| Write extensions, custom subagents, MCP servers, CI scripts, SDK apps, or editor integrations | [Authoring extensions](https://omp.sh/docs/extension-authoring), [Authoring subagents](https://omp.sh/docs/subagent-authoring), [Authoring MCP servers](https://omp.sh/docs/mcp-authoring), [Headless & CI](https://omp.sh/docs/headless), [SDK](https://omp.sh/docs/sdk), [RPC](https://omp.sh/docs/rpc), [Editors (ACP)](https://omp.sh/docs/acp) |
| Look up flags, slash commands, shortcuts, env vars, tools, session files, or fixes | [CLI reference](https://omp.sh/docs/cli), [Slash commands](https://omp.sh/docs/slash), [Keybindings](https://omp.sh/docs/keybindings), [Environment variables](https://omp.sh/docs/env), [Built-in tools](https://omp.sh/docs/tools), [Session format](https://omp.sh/docs/session-format), [Troubleshooting](https://omp.sh/docs/troubleshooting) |

## What sets omp apart

- **IDE capabilities built in:** Alongside file reading, search, editing, and shell execution, omp queries language servers over LSP, attaches debuggers over DAP (`lldb-dap`, `dlv`, `debugpy`, and more), runs persistent Python and JavaScript `eval` cells that can call agent tools directly, and controls browsers or desktop apps.
- **Provider freedom and model roles:** Connect subscription sign-ins, API keys, gateways, or local models, then assign separate models to roles such as default, fast (`smol`), deep reasoning (`slow`), planning (`plan`), subagents (`task`), commits (`commit`), and live review (`advisor`).
- **Tree-structured, resumable sessions:** Every turn is saved locally. Resume across projects, rewind or branch with `/tree`, fork into a new terminal pane or isolated worktree (`/wt`), compact long histories, or hand off cleanly to a fresh session.
- **Parallel subagents and live oversight:** Split independent work across in-process subagents, monitor and steer them in Agent Hub (`Alt+A`), attach a second reviewer model with [Advisor](https://omp.sh/docs/advisor), or share a live session with teammates using `/collab`.
- **Git-aware review and selective commits:** Inspect diffs and stage hunks in `/git`, review local changes or GitHub PRs and GitLab MRs with `/review`, and commit only the edits omp and its subagents made with `/commit`.
- **On-demand rules and deep extensibility:** Dormant [stream rules](https://omp.sh/docs/ttsr) interrupt and correct the model mid-stream only when it drifts. Extend omp with project context files, skills, Jinja prompt templates, MCP servers, plugins, TypeScript extensions, and native surface integration in [Tern](https://omp.sh/docs/tern).

## Related

- [Install & update](https://omp.sh/docs/install): all install methods, auto-update settings, and terminal requirements.
- [Quickstart](https://omp.sh/docs/quickstart): install omp, sign in, and finish a first coding task.
- [How omp works](https://omp.sh/docs/how-it-works): the full mental model in one page.
- [Coming from other agents](https://omp.sh/docs/coming-from): what omp reads from Claude Code, Codex, OpenCode, and pi.
