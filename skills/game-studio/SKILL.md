---
name: game-studio
description: "游戏工作室总入口。用于用户想制作游戏、查看游戏开发团队、选择游戏工作流或调用 Game Studio 时。Routes game development requests to the installed studio skills and specialists."
---

Read @@CODEX_HOME@@/game-studio/GLOBAL.md for the global workflow. Run from the current game directory, never the shared installation. Resolve references/ beside this skill. No project setup is needed for reading, planning or a browser prototype. Before the first authorized settings write run `node @@CODEX_HOME@@/game-studio/studio.mjs init`. For engine setup append the engine id. Use local .studio/stack.md for engine settings. Leave the project's AGENTS.md intact.

Use the user’s language. Map the request to the most specific workflow below and read its SKILL.md from @@CODEX_HOME@@/skills/NAME/ before proceeding. Preserve the user's original idea and flags.

- Specific playable game, import or iteration → $prototype
- Choosing a game direction → $brainstorm
- Onboarding or no request yet → $start
- Progress or next action → $next-step
- Configure Godot, Unity, Unreal or Web → $setup-engine
- Review a game feature → $design-review or $code-review as appropriate
- Request for named specialists or a team → read @@CODEX_HOME@@/game-studio/CATALOG.md and run the chosen role or $team-* workflow under the current permissions.
- A request to list the studio → `node @@CODEX_HOME@@/game-studio/studio.mjs list` and summarize relevant options.

No need to initialize a project for discovery. Do not change settings when the user just asks a question.
